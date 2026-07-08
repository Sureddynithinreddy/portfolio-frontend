/**
 * solanaEscrow.js  (client app — src/utils/solanaEscrow.js)
 * ─────────────────────────────────────────────────────────────────────────────
 * Anchor-level helpers for the freelance_escrow program:
 *   2rzeKzTS3d4X4YcvM4rSJcG2eZAux3vzqbyf7Smzsmc6
 *
 * KEY FIXES (do not revert):
 *
 *   1. Anchor 0.30 constructor — 2 args, not 3:
 *        new Program(IDL, provider)   ← CORRECT
 *        new Program(IDL, PROGRAM_ID, provider)  ← crashes ("Cannot read .size")
 *
 *   2. findProgramAddressSync (sync) instead of deprecated async variant.
 *
 *   3. clientApproveMilestoneOnChain now runs a preflight check against the
 *      on-chain PDA before sending the transaction.  This surfaces the exact
 *      reason for common failures (6006 InvalidProjectStatus, 6008
 *      MilestoneNotCurrent, etc.) with a human-readable error instead of a
 *      raw program error code.
 *
 * ON-CHAIN STATUS MODEL (do not confuse with DB statuses):
 *   create_project  → PDA.status = Active
 *   accept_project  → PDA.status = Accepted   ← required before any approve
 *   approve_milestone (both parties) → milestone.status = Completed
 *   release_milestone_payment → SOL sent; PDA.status = Completed when done
 *
 * DB "In Progress" maps to on-chain Accepted — there is NO InProgress variant
 * in the Rust enum.  The admin MUST call accept_project on-chain (not just in
 * the DB) before the client can approve milestones.
 */

import { Program, AnchorProvider, BN } from "@coral-xyz/anchor";
import { PublicKey, SystemProgram }     from "@solana/web3.js";
import IDL                              from "../idl/freelance_escrow.json";

// ── Program ID ────────────────────────────────────────────────────────────────
export const PROGRAM_ID = new PublicKey(IDL.address);

// ── PDA helper ────────────────────────────────────────────────────────────────
/**
 * Derives the project PDA.
 * Seeds must exactly match the Rust program:
 *   seeds = [b"project", client.key().as_ref(), project_id.as_bytes()]
 *
 * @param {string | PublicKey} clientPubkey
 * @param {string}             projectId    — same string passed to create_project
 * @returns {PublicKey}
 */
export function findProjectPDA(clientPubkey, projectId) {
  const [pda] = PublicKey.findProgramAddressSync(
    [
      Buffer.from("project"),
      new PublicKey(clientPubkey).toBuffer(),
      Buffer.from(projectId),
    ],
    PROGRAM_ID
  );
  return pda;
}

// ── Provider / Program builders ───────────────────────────────────────────────
export function getProvider(wallet, connection) {
  if (!wallet?.publicKey) throw new Error("Wallet not connected");
  return new AnchorProvider(connection, wallet, {
    commitment:          "confirmed",
    preflightCommitment: "confirmed",
  });
}

/**
 * Returns an Anchor Program instance.
 * 2-argument constructor required for Anchor 0.30+ IDL format.
 */
export function getProgram(wallet, connection) {
  return new Program(IDL, getProvider(wallet, connection)); // ← 2 args, not 3
}

// ── On-chain state reader ─────────────────────────────────────────────────────
/**
 * Fetches and returns the raw on-chain Project account.
 * Useful for debugging and for preflight checks before signing.
 *
 * Logs the full PDA state to console so you can see exactly what the
 * chain holds vs what the DB says.
 *
 * @param {object} connection
 * @param {string} clientPubkey   — project.escrow.clientWallet
 * @param {string} projectId      — project.escrow.projectId
 * @param {object} [wallet]       — optional; a read-only provider is used if omitted
 * @returns {Promise<object>}     — deserialized Project account
 */
export async function fetchProjectPDAState(connection, clientPubkey, projectId, wallet = null) {
  // Use a no-op wallet for read-only fetches so wallet.publicKey isn't required.
  const readWallet = wallet ?? {
    publicKey:            PublicKey.default,
    signTransaction:      async tx => tx,
    signAllTransactions:  async txs => txs,
  };

  const program    = new Program(IDL, new AnchorProvider(connection, readWallet, { commitment: "confirmed" }));
  const projectPDA = findProjectPDA(clientPubkey, projectId);
  const account    = await program.account.project.fetch(projectPDA);

  console.group("[solanaEscrow] PDA state");
  console.log("PDA address      :", projectPDA.toString());
  console.log("status           :", JSON.stringify(account.status));
  console.log("currentMilestone :", account.currentMilestone);
  console.log("milestones       :");
  account.milestones.forEach((m, i) =>
    console.log(
      `  [${i}] status=${JSON.stringify(m.status)}`,
      `clientApproved=${m.clientApproved}`,
      `adminApproved=${m.adminApproved}`,
      `amount=${m.amount.toString()}`,
    )
  );
  console.groupEnd();

  return account;
}

// ── Preflight validator ───────────────────────────────────────────────────────
/**
 * Checks on-chain state BEFORE sending approve_milestone.
 * Throws a descriptive Error (not a raw program error) on any violation
 * so the UI can surface a clear message to the user.
 *
 * Checks performed (in the same order the Rust program does):
 *   1. project.status == Accepted
 *   2. milestoneIndex < milestones.len()
 *   3. milestoneIndex == current_milestone
 *   4. milestone.status is Pending or PartiallyApproved
 *   5. client has not already approved (for client-side calls)
 *
 * @param {object} connection
 * @param {string} clientPubkey
 * @param {string} projectId
 * @param {number} milestoneIndex
 * @param {"client"|"admin"} signerRole
 * @returns {Promise<object>}  — the fetched account (for reuse)
 */
async function preflightApproveMilestone(
  connection, clientPubkey, projectId, milestoneIndex, signerRole = "client"
) {
  let account;
  try {
    account = await fetchProjectPDAState(connection, clientPubkey, projectId);
  } catch (err) {
    throw new Error(
      `PDA not found — has create_project been called on-chain? (${err.message})`
    );
  }

  // 1. Project must be Accepted on-chain
  if (!account.status.accepted) {
    const onChainStatus = Object.keys(account.status)[0];
    throw new Error(
      `On-chain project is "${onChainStatus}", not "Accepted". ` +
      (onChainStatus === "active"
        ? "The admin must call accept_project on-chain first."
        : `Current on-chain status: ${onChainStatus}.`)
    );
  }

  // 2. Index in range
  if (milestoneIndex >= account.milestones.length) {
    throw new Error(
      `milestoneIndex ${milestoneIndex} is out of range ` +
      `(on-chain has ${account.milestones.length} milestones).`
    );
  }

  // 3. Must be the current active milestone
  if (milestoneIndex !== account.currentMilestone) {
    throw new Error(
      `Milestone ${milestoneIndex} is not the current active milestone. ` +
      `Chain expects milestone ${account.currentMilestone} next. ` +
      `Earlier milestones must be released before this one can be approved.`
    );
  }

  // 4. Milestone status must be Pending or PartiallyApproved
  const ms            = account.milestones[milestoneIndex];
  const msStatusKey   = Object.keys(ms.status)[0]; // "pending" | "partiallyApproved" | "completed"
  const approvable    = ms.status.pending || ms.status.partiallyApproved;
  if (!approvable) {
    throw new Error(
      `Milestone ${milestoneIndex} is already "${msStatusKey}" on-chain — ` +
      `it cannot be approved again.`
    );
  }

  // 5. Check if this signer already approved
  if (signerRole === "client" && ms.clientApproved) {
    throw new Error(
      `You have already approved milestone ${milestoneIndex} on-chain ` +
      `(AlreadyApproved / error 6010). ` +
      `Wait for the admin to approve; payment will release automatically.`
    );
  }
  if (signerRole === "admin" && ms.adminApproved) {
    throw new Error(
      `Admin has already approved milestone ${milestoneIndex} on-chain.`
    );
  }

  return account;
}

// ── CLIENT instructions ───────────────────────────────────────────────────────

/**
 * create_project — client deposits total SOL and creates the PDA.
 *
 * @param {object}   wallet
 * @param {object}   connection
 * @param {string}   projectId        — MongoDB _id (max 64 chars)
 * @param {BN[]}     milestoneAmounts — lamport amounts as BN[]
 * @param {string[]} milestoneDescs   — description per milestone
 * @param {string}   adminWallet      — VITE_ADMIN_WALLET env var
 * @returns {Promise<string>}          — tx signature
 */
export async function createProjectOnChain(
  wallet, connection, projectId, milestoneAmounts, milestoneDescs, adminWallet
) {
  const program          = getProgram(wallet, connection);
  const onChainProjectId = projectId.toString().slice(0, 64);
  const projectPDA       = findProjectPDA(wallet.publicKey.toString(), onChainProjectId);

  return program.methods
    .createProject(onChainProjectId, milestoneAmounts, milestoneDescs)
    .accounts({
      project:       projectPDA,
      client:        wallet.publicKey,
      admin:         new PublicKey(adminWallet),
      systemProgram: SystemProgram.programId,
    })
    .rpc();
}

/**
 * approve_milestone — CLIENT side.
 *
 * Runs a preflight check against the on-chain PDA before signing so that
 * common failures (wrong status, wrong index, already approved) throw a
 * human-readable error instead of a raw program error code.
 *
 * Error 6006 (InvalidProjectStatus) is almost always caused by the admin not
 * yet calling accept_project on-chain — the preflight will say so explicitly.
 *
 * @param {object} wallet
 * @param {object} connection
 * @param {string} clientPubkey   — project.escrow.clientWallet (PDA seed)
 * @param {string} projectId      — project.escrow.projectId    (PDA seed)
 * @param {number} milestoneIndex — numeric index; must equal current_milestone
 * @returns {Promise<string>}      — tx signature
 */
export async function clientApproveMilestoneOnChain(
  wallet, connection, clientPubkey, projectId, milestoneIndex
) {
  if (!wallet?.publicKey) throw new Error("Wallet not connected.");

  // ── Preflight: validate on-chain state before sending tx ─────────────────
  await preflightApproveMilestone(
    connection, clientPubkey, projectId, milestoneIndex, "client"
  );

  // ── Send the transaction ──────────────────────────────────────────────────
  const program    = getProgram(wallet, connection);
  const projectPDA = findProjectPDA(clientPubkey, projectId);

  return program.methods
    .approveMilestone(milestoneIndex)
    .accounts({
      project: projectPDA,
      signer:  wallet.publicKey,
    })
    .rpc();
}

/**
 * cancel_project — client cancels and receives full refund.
 * Only works if current_milestone == 0 (no milestones released yet).
 */
export async function cancelProjectOnChain(wallet, connection, projectId) {
  const program    = getProgram(wallet, connection);
  const projectPDA = findProjectPDA(wallet.publicKey.toString(), projectId);

  return program.methods
    .cancelProject()
    .accounts({
      project: projectPDA,
      client:  wallet.publicKey,
    })
    .rpc();
}

// ── ADMIN instructions ────────────────────────────────────────────────────────

/**
 * accept_project — admin transitions PDA from Active → Accepted.
 *
 * ⚠ MUST be called on-chain (not just in the DB) before any approve_milestone
 *   call will succeed.  The approve_milestone instruction requires
 *   project.status == Accepted — error 6006 is thrown otherwise.
 *
 * @param {object} wallet      — admin wallet adapter
 * @param {object} connection
 * @param {string} clientPubkey
 * @param {string} projectId
 * @returns {Promise<string>}   — tx signature
 */
export async function acceptProjectOnChain(wallet, connection, clientPubkey, projectId) {
  const program    = getProgram(wallet, connection);
  const projectPDA = findProjectPDA(clientPubkey, projectId);

  return program.methods
    .acceptProject()
    .accounts({
      project: projectPDA,
      signer:  wallet.publicKey,
    })
    .rpc();
}

/**
 * approve_milestone — ADMIN side.
 * Includes the same preflight check as the client version.
 */
export async function adminApproveMilestoneOnChain(
  wallet, connection, clientPubkey, projectId, milestoneIndex
) {
  if (!wallet?.publicKey) throw new Error("Wallet not connected.");

  await preflightApproveMilestone(
    connection, clientPubkey, projectId, milestoneIndex, "admin"
  );

  const program    = getProgram(wallet, connection);
  const projectPDA = findProjectPDA(clientPubkey, projectId);

  return program.methods
    .approveMilestone(milestoneIndex)
    .accounts({
      project: projectPDA,
      signer:  wallet.publicKey,
    })
    .rpc();
}

/**
 * release_milestone_payment — sends SOL from PDA to admin.
 * Both client_approved AND admin_approved must be true on-chain first
 * (milestone.status == Completed).
 */
export async function releaseMilestonePaymentOnChain(
  wallet, connection, clientPubkey, projectId, adminPubkey, milestoneIndex
) {
  const program    = getProgram(wallet, connection);
  const projectPDA = findProjectPDA(clientPubkey, projectId);

  return program.methods
    .releaseMilestonePayment(milestoneIndex)
    .accounts({
      project: projectPDA,
      admin:   new PublicKey(adminPubkey),
      signer:  wallet.publicKey,
    })
    .rpc();
}

/**
 * raise_dispute — client raises a dispute on the current milestone.
 * Transitions PDA status to Disputed.
 */
export async function raiseDisputeOnChain(
  wallet, connection, clientPubkey, projectId, milestoneIndex, reason
) {
  const program    = getProgram(wallet, connection);
  const projectPDA = findProjectPDA(clientPubkey, projectId);

  return program.methods
    .raiseDispute(milestoneIndex, reason)
    .accounts({
      project: projectPDA,
      signer:  wallet.publicKey,
    })
    .rpc();
}

/**
 * resolve_dispute — admin resolves a dispute.
 * @param {boolean} releaseToAdmin — true: SOL → admin;  false: refund → client
 */
export async function resolveDisputeOnChain(
  wallet, connection, clientPubkey, projectId, adminPubkey, releaseToAdmin
) {
  const program    = getProgram(wallet, connection);
  const projectPDA = findProjectPDA(clientPubkey, projectId);

  return program.methods
    .resolveDispute(releaseToAdmin)
    .accounts({
      project: projectPDA,
      admin:   new PublicKey(adminPubkey),
      client:  new PublicKey(clientPubkey),
      signer:  wallet.publicKey,
    })
    .rpc();
}

// ── Legacy alias (keep for any admin-panel imports that used the old name) ────
export { adminApproveMilestoneOnChain as approveMilestoneOnChain };
export const contact = {
  email: "nithinsureddy2005@gmail.com",
  github: "https://github.com/Sureddynithinreddy",
  linkedin: "https://www.linkedin.com/in/nithin-sureddy-486070312/"
};

export const featuredProjects = [
  {
    title: "Solana Freelance Escrow",
    category: "Blockchain",
    subtitle: "On-chain payments",
    art: "escrow",
    description: "A milestone-based payment workflow for freelance projects. Clients fund an escrow, both parties approve the work, and the program releases SOL for each completed milestone.",
    stack: [
      "Solana",
      "Rust",
      "Anchor",
      "React"
    ]
  },
  {
    title: "SOUL-SIGHT",
    category: "Blockchain",
    subtitle: "Cricket prediction market",
    art: "market",
    description: "A prediction market for international cricket with on-chain staking and settlement. An oracle pipeline brings live match results into the settlement workflow.",
    stack: [
      "Rust",
      "Anchor",
      "React",
      "Node.js"
    ]
  },
  {
    title: "SOS Emergency Response",
    category: "Full-stack",
    subtitle: "Civic technology",
    art: "signal",
    description: "A community emergency-response platform that uses live location and socket notifications to connect residents with nearby volunteers and medical staff.",
    stack: [
      "React",
      "Node.js",
      "Socket.io",
      "MongoDB"
    ]
  }
];

export const moreProjects = [
  {
    title: "Full-stack deployment on AWS",
    category: "DevOps",
    description: "I deployed a Dockerized web app to EC2 behind Nginx and automated image builds and deployments with GitHub Actions. I set up Prometheus metrics, Grafana dashboards, Loki logs, and Alertmanager alerts.",
    stack: ["AWS EC2", "Docker Compose", "Nginx", "GitHub Actions", "Prometheus", "Grafana", "Loki", "Alertmanager"]
  },
  {
    title: "Jenkins pipeline for a task management API",
    category: "DevOps",
    description: "I built a Jenkins pipeline to test and deploy a Node.js API with PostgreSQL. SonarQube quality gates and Trivy scans run before publishing images. After deployment to EC2, health checks verify the API and database connection.",
    stack: ["Jenkins", "SonarQube", "Trivy", "Docker", "AWS EC2", "Node.js", "PostgreSQL"]
  },
  {
    title: "AWS networking with Terraform",
    category: "DevOps",
    description: "I used Terraform to provision a VPC, subnets, route tables, and security groups on AWS. I validated the configuration, reviewed the plan, applied it, and tore down the infrastructure with Terraform.",
    stack: ["Terraform", "AWS VPC", "Git", "Linux"]
  },
  {
    title: "Lending & Borrowing Protocol",
    category: "Blockchain",
    description: "Solana lending with collateral vaults, interest accrual, and liquidation logic.",
    stack: [
      "Solana",
      "Rust",
      "Anchor",
      "React"
    ]
  },
  {
    title: "Decentralized NFT Marketplace",
    category: "Blockchain",
    description: "An NFT marketplace with minting, listings, live auction bids, and Solidity settlement.",
    stack: [
      "Solidity",
      "React",
      "Node.js",
      "Polygon"
    ]
  },
  {
    title: "Decentralized Crowdfunding",
    category: "Blockchain",
    description: "Ethereum crowdfunding with smart contracts that manage escrow and milestone releases.",
    stack: [
      "Solidity",
      "React",
      "Ethers.js",
      "Hardhat"
    ]
  },
  {
    title: "Solana Token Launchpad",
    category: "Blockchain",
    description: "A token launch dashboard for SPL creation, whitelisting, allocations, and vesting.",
    stack: [
      "Rust",
      "Anchor",
      "React",
      "Web3.js"
    ]
  },
  {
    title: "Ethereum Wallet",
    category: "Blockchain",
    description: "A non-custodial wallet with HD key derivation, ERC-20 management, and transaction history.",
    stack: [
      "Ethers.js",
      "React",
      "BIP-39",
      "TypeScript"
    ]
  },
  {
    title: "BonkBot",
    category: "Blockchain",
    description: "A Solana trading bot with Raydium and Jupiter swaps, price monitoring, and Telegram alerts.",
    stack: [
      "Rust",
      "Solana",
      "Jupiter",
      "Raydium"
    ]
  },
  {
    title: "Crypto Arbitrage Monitor",
    category: "Blockchain",
    description: "A real-time monitor that compares prices across decentralized exchanges and accounts for gas costs.",
    stack: [
      "Node.js",
      "Ethers.js",
      "WebSockets",
      "MongoDB"
    ]
  },
  {
    title: "Decentralized Exchange",
    category: "Blockchain",
    description: "An automated market maker with liquidity pools, swap routing, and LP token staking.",
    stack: [
      "Solidity",
      "React",
      "Uniswap V2",
      "Hardhat"
    ]
  },
  {
    title: "Token Vesting",
    category: "Blockchain",
    description: "A Solana vesting program with cliff periods, linear unlock schedules, and allocation tracking.",
    stack: [
      "Rust",
      "Anchor",
      "SPL Token",
      "React"
    ]
  },
  {
    title: "Decentralized Voting System",
    category: "Blockchain",
    description: "A governance system with token-based voting, quorum enforcement, and time-locked execution.",
    stack: [
      "Solidity",
      "React",
      "OpenZeppelin",
      "Ethers.js"
    ]
  },
  {
    title: "Shopify Village Grocery",
    category: "Full-stack",
    description: "A hyperlocal grocery platform for village residents to order produce for same-day pickup.",
    stack: [
      "React",
      "Node.js",
      "MongoDB",
      "Razorpay"
    ]
  },
  {
    title: "Doctor Booking",
    category: "Full-stack",
    description: "An appointment platform that connects village residents with local doctors and supports an offline booking fallback.",
    stack: [
      "React",
      "Express",
      "PostgreSQL",
      "SMS API"
    ]
  },
  {
    title: "MyPanchayat",
    category: "Full-stack",
    description: "A civic portal for raising grievances, tracking public schemes, and accessing land records.",
    stack: [
      "Next.js",
      "Node.js",
      "PostgreSQL",
      "i18n"
    ]
  },
  {
    title: "VilSev",
    category: "Full-stack",
    description: "A mobile hub connecting residents to grocery, health, civic, and utility services.",
    stack: [
      "React Native",
      "Node.js",
      "MongoDB",
      "Firebase"
    ]
  }
];

export const experience = [
  {
    company: "Nivix Pay",
    role: "Lead Full-Stack Web3 Developer",
    period: "Jun 2026 – Present",
    highlights: [
      "Designed an Anchor program that records patient Merkle roots and doctor access delegations while keeping medical files off-chain.",
      "Integrated Solana wallet authentication and connected an Express backend to Convex for real-time data sync.",
      "Maintain Node.js services and REST APIs, troubleshoot transaction failures, and support deployments to Solana Devnet."
    ],
    stack: [
      "Solana",
      "Rust",
      "Anchor",
      "Node.js",
      "Convex"
    ]
  },
  {
    company: "ManoRekha Tech Innovations",
    role: "Blockchain Developer Intern",
    period: "Feb 2026 – May 2026",
    highlights: [
      "Developed and tested smart contracts and contributed to decentralized applications.",
      "Worked with wallets and tokens and contributed to code reviews and technical documentation."
    ],
    stack: [
      "Solidity",
      "Hardhat",
      "React",
      "Web3.js"
    ]
  }
];

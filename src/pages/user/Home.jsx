import { useEffect, useRef, useState } from "react";
import profilePortrait from "../../assets/profile-portrait.jpg";
import SpaceCanvas from "../../components/SpaceCanvas";
import { contact, experience, featuredProjects, moreProjects } from "./portfolioContent";
import "./portfolio.css";

const navigation = [
  { label: "Work", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "About", href: "#about" },
];

const filters = ["All", "DevOps", "Blockchain", "Full-stack"];
const resumes = [
  { label: "DevOps Engineer", file: "resume-devops.pdf" },
  { label: "Full-Stack Developer (Web2)", file: "resume-web2.pdf" },
  { label: "Blockchain Engineer (Web3)", file: "resume.pdf" },
];
const emailUrl = `mailto:${contact.email}`;

function NavigationLinks() {
  return navigation.map(({ label, href }) => <a key={href} href={href}>{label}</a>);
}

function PortfolioHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeOnEscape(event) {
    if (event.key === "Escape" && menuOpen) {
      setMenuOpen(false);
      event.currentTarget.querySelector("button").focus();
    }
  }

  return (
    <header className="portfolio-header">
      <div className="portfolio-shell portfolio-header__inner">
        <a className="portfolio-brand" href="#top" onClick={() => setMenuOpen(false)}>
          <span className="portfolio-brand__mark" aria-hidden="true">NS</span>
          <span>Nithin Sureddy</span>
        </a>
        <nav className="portfolio-nav" aria-label="Main navigation">
          <NavigationLinks />
        </nav>
        <a className="portfolio-button portfolio-button--outline portfolio-header__contact" href="#contact">
          Let’s talk <span aria-hidden="true">↗</span>
        </a>
        <div className="portfolio-mobile-nav" onKeyDown={closeOnEscape}>
          <button
            className="portfolio-button portfolio-button--outline"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="portfolio-mobile-links"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? "Close" : "Menu"}
          </button>
          <nav
            id="portfolio-mobile-links"
            aria-label="Mobile navigation"
            hidden={!menuOpen}
            onClick={event => {
              if (event.target.closest("a")) setMenuOpen(false);
            }}
          >
            <NavigationLinks />
            <a href="#contact">Contact</a>
          </nav>
        </div>
      </div>
    </header>
  );
}

function ResumeDialog({ dialogRef }) {
  return (
    <dialog ref={dialogRef} className="portfolio-resumes" aria-labelledby="resumes-heading" closedby="any">
      <div className="portfolio-resumes__header">
        <h2 id="resumes-heading">Choose a résumé</h2>
        <button type="button" aria-label="Close résumé selector" onClick={() => dialogRef.current.close()}>×</button>
      </div>
      <ul>
        {resumes.map(({ label, file }) => (
          <li key={file}>
            <a
              href={import.meta.env.BASE_URL + file}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => dialogRef.current.close()}
            >
              {label} <span aria-hidden="true">↗</span>
              <span className="sr-only"> (PDF, opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </dialog>
  );
}

function Hero({ showResumes }) {
  return (
    <section className="portfolio-hero" aria-labelledby="portfolio-name">
      <div className="portfolio-hero__sky" aria-hidden="true"><SpaceCanvas /></div>
      <div className="portfolio-shell portfolio-hero__grid">
        <div className="portfolio-hero__intro">
          <p className="portfolio-availability"><span />Available for work</p>
          <h1 id="portfolio-name">Nithin <span>Sureddy<span className="portfolio-hero__period">.</span></span></h1>
          <p className="portfolio-hero__role">Full-stack, blockchain &amp; DevOps</p>
          <p className="portfolio-hero__description">
            I build web apps and smart contracts, automate deployments to AWS, and monitor applications with Prometheus and Grafana.
          </p>
          <div className="portfolio-actions">
            <a className="portfolio-button portfolio-button--primary" href="#projects">
              Explore my work <span aria-hidden="true">↓</span>
            </a>
            <button type="button" className="portfolio-button portfolio-button--outline" aria-haspopup="dialog" onClick={showResumes}>
              View résumés <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
        <div className="portfolio-portrait-stage">
          <div className="portfolio-orbit" aria-hidden="true" />
          <figure className="portfolio-portrait">
            <div className="portfolio-portrait__image">
              <img src={profilePortrait} alt="Portrait of Nithin Sureddy" width="1200" height="1600" fetchPriority="high" />
            </div>
            <figcaption><span />India · Open to remote work</figcaption>
          </figure>
        </div>
      </div>
      <div className="portfolio-shell portfolio-stack">
        <p className="portfolio-eyebrow">Core stack</p>
        <ul aria-label="Core technologies">
          {["React", "Node.js", "Solana", "Rust", "Solidity", "AWS", "Docker", "Terraform", "Kubernetes"].map(tech => <li key={tech}>{tech}</li>)}
        </ul>
      </div>
    </section>
  );
}

function TechList({ stack }) {
  return <ul className="portfolio-tags" aria-label="Technologies">{stack.map(tech => <li key={tech}>{tech}</li>)}</ul>;
}

function ProjectArt({ kind }) {
  return (
    <div className={`portfolio-project-art portfolio-project-art--${kind}`} aria-hidden="true">
      {kind === "escrow" && (
        <div className="portfolio-escrow-flow">
          <span>Fund</span><span>Approve</span><span>Release</span>
        </div>
      )}
      {kind === "market" && <div className="portfolio-market-chart" />}
      {kind === "signal" && <div className="portfolio-signal-radar"><i /><i /><i /></div>}
    </div>
  );
}

function Projects() {
  const archive = useRef(null);
  const [filter, setFilter] = useState(() => window.location.hash === "#devops" ? "DevOps" : "All");

  function showDevOps() {
    archive.current.open = true;
    setFilter("DevOps");
  }

  useEffect(() => {
    function followDevOpsLink() {
      if (window.location.hash === "#devops") showDevOps();
    }

    window.addEventListener("hashchange", followDevOpsLink);
    return () => window.removeEventListener("hashchange", followDevOpsLink);
  }, []);

  const visibleProjects = filter === "All" ? moreProjects : moreProjects.filter(project => project.category === filter);

  return (
    <section className="portfolio-shell portfolio-section" id="projects" tabIndex={-1} aria-labelledby="work-heading">
      <div className="portfolio-section-heading">
        <div>
          <p className="portfolio-eyebrow">Portfolio</p>
          <h2 id="work-heading">Selected work<span>.</span></h2>
        </div>
        <a className="portfolio-text-link" href="#devops" onClick={showDevOps}>
          View DevOps projects <span aria-hidden="true">↓</span>
        </a>
      </div>
      <div className="portfolio-project-grid">
        {featuredProjects.map(project => (
          <article className="portfolio-project" key={project.title}>
            <ProjectArt kind={project.art} />
            <div className="portfolio-project__body">
              <p className="portfolio-eyebrow">{project.subtitle}</p>
              <h3>{project.title}</h3>
              <p className="portfolio-project__description">{project.description}</p>
              <TechList stack={project.stack} />
            </div>
          </article>
        ))}
      </div>
      <details className="portfolio-archive" id="devops" ref={archive} open={window.location.hash === "#devops"}>
        <summary>More projects <span>{moreProjects.length}</span></summary>
        <div className="portfolio-archive__content">
          <div className="portfolio-filters" role="group" aria-label="Filter more projects">
            {filters.map(category => (
              <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>
                {category}
              </button>
            ))}
          </div>
          <p className="sr-only" role="status">{visibleProjects.length} projects shown</p>
          <div className="portfolio-archive__grid">
            {visibleProjects.map(project => (
              <article key={project.title}>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <TechList stack={project.stack} />
              </article>
            ))}
          </div>
        </div>
      </details>
    </section>
  );
}

function Experience({ showResumes }) {
  return (
    <section className="portfolio-section portfolio-section--band" id="experience" tabIndex={-1} aria-labelledby="experience-heading">
      <div className="portfolio-shell portfolio-split">
        <div className="portfolio-section-heading">
          <div>
            <p className="portfolio-eyebrow">Career</p>
            <h2 id="experience-heading">Experience<span>.</span></h2>
          </div>
          <button type="button" className="portfolio-text-link" aria-haspopup="dialog" onClick={showResumes}>
            View résumés <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div className="portfolio-timeline">
          {experience.map(job => (
            <article className="portfolio-job" key={job.company}>
              <div className="portfolio-job__meta">
                <p>{job.company}</p>
                <p>{job.period}</p>
              </div>
              <h3>{job.role}</h3>
              <ul className="portfolio-job__highlights">
                {job.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}
              </ul>
              <TechList stack={job.stack} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="portfolio-shell portfolio-section portfolio-split" id="about" tabIndex={-1} aria-labelledby="about-heading">
      <div className="portfolio-section-heading">
        <div>
          <p className="portfolio-eyebrow">Background</p>
          <h2 id="about-heading">About me<span>.</span></h2>
        </div>
      </div>
      <div className="portfolio-about">
        <p>I’m a developer based in India studying computer science with a blockchain specialization at Bennett University. I use Terraform to provision AWS networks and build CI/CD pipelines with Jenkins and GitHub Actions. My DevOps training covers Kubernetes, Helm, Ansible, and GitLab CI/CD.</p>
        <dl className="portfolio-about__grid">
          <div><dt>Blockchain</dt><dd>Smart contracts, DeFi, wallet integration</dd></div>
          <div><dt>Full-stack</dt><dd>Web applications, APIs, real-time systems</dd></div>
          <div>
            <dt>DevOps</dt>
            <dd>Linux, AWS, Docker, Terraform, Jenkins, GitHub Actions, Prometheus, Grafana, and Loki</dd>
          </div>
          <div><dt>Education</dt><dd>B.Tech in Computer Science Engineering<br />Bennett University · 2023–2027</dd></div>
        </dl>
        <p className="portfolio-training">
          AWS Academy Cloud Foundations badge and Udemy DevOps training in AWS, GCP, Kubernetes, and GitOps.
        </p>
      </div>
    </section>
  );
}

function Contact() {
  const [copyStatus, setCopyStatus] = useState("");

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopyStatus("Email address copied.");
    } catch {
      setCopyStatus("Select the email address to copy it manually.");
    }
  }

  return (
    <section className="portfolio-shell portfolio-section portfolio-contact" id="contact" tabIndex={-1} aria-labelledby="contact-heading">
      <div className="portfolio-contact__panel">
        <div>
          <p className="portfolio-eyebrow">Contact</p>
          <h2 id="contact-heading">Let’s build<br />something<span>.</span></h2>
          <p>Get in touch about a project, a role, or a collaboration.</p>
        </div>
        <div className="portfolio-contact__links">
          <a className="portfolio-contact__email" href={emailUrl}>{contact.email}</a>
          <div className="portfolio-actions">
            <a className="portfolio-button portfolio-button--primary" href={emailUrl}>Email me <span aria-hidden="true">↗</span></a>
            <button className="portfolio-button portfolio-button--outline" type="button" onClick={copyEmail}>Copy email</button>
          </div>
          <p className="portfolio-copy-status" role="status">{copyStatus}</p>
          <div className="portfolio-contact__socials">
            <a className="portfolio-text-link" href={contact.github}>GitHub <span aria-hidden="true">↗</span></a>
            <a className="portfolio-text-link" href={contact.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const resumeDialog = useRef(null);
  const showResumes = () => resumeDialog.current.showModal();

  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView({ behavior: "instant" });
  }, []);

  return (
    <div className="portfolio" id="top">
      <a className="portfolio-skip" href="#main-content">Skip to content</a>
      <PortfolioHeader />
      <main id="main-content" tabIndex={-1}>
        <Hero showResumes={showResumes} />
        <Projects />
        <Experience showResumes={showResumes} />
        <About />
        <Contact />
      </main>
      <ResumeDialog dialogRef={resumeDialog} />
      <footer className="portfolio-shell portfolio-footer">
        <p>© {new Date().getFullYear()} Nithin Sureddy</p>
        <a className="portfolio-text-link" href="#top">Back to top <span aria-hidden="true">↑</span></a>
      </footer>
    </div>
  );
}

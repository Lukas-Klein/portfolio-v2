import { useEffect, useMemo, useState } from "react";

type GithubRepo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
};

type RepoCard = {
  name: string;
  url: string;
  description: string;
  stars: number;
  forks: number;
};

type Theme = "dark" | "light";
type TechItem = {
  name: string;
  icon?: string;
};

const techStack: TechItem[] = [
  { name: "Python", icon: "/tech-icons/python.svg" },
  { name: "Bicep", icon: "/tech-icons/bicep.svg" },
  { name: "GitLab", icon: "/tech-icons/gitlab.svg" },
  { name: "Go", icon: "/tech-icons/go.svg" },
  { name: "TypeScript", icon: "/tech-icons/typescript.svg" },
  { name: "Azure", icon: "/tech-icons/azure.svg" }
];

const timeline = [
  { date: "11/2025-now", title: "Telekom Talent Program" },
  { date: "2024-now", title: "DevOps Engineer in Azure Landingzone team" },
  {
    date: "09/2024",
    title: "Dual study completed (Bachelor thesis grade 1.0)",
  },
  { date: "10/2021", title: "Started dual CS study at Deutsche Telekom" },
  { date: "07/2021", title: "Finished training + high school diploma" },
  { date: "09/2018", title: "Started mechatronics training (Bosch)" },
  { date: "07/2018", title: "Middle school graduation" },
];

const fallbackProjects: RepoCard[] = [
  {
    name: "Lukas-Klein",
    url: "https://github.com/Lukas-Klein",
    description: "GitHub profile with public repositories and experiments.",
    stars: 0,
    forks: 0,
  },
];

function App() {
  const age = useMemo(() => {
    const birthday = new Date("2002-04-16");
    const years =
      (Date.now() - birthday.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    return Math.floor(years);
  }, []);

  const [projects, setProjects] = useState<RepoCard[]>(fallbackProjects);
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === "undefined") {
      return "dark";
    }

    const savedTheme = window.localStorage.getItem("portfolio-theme");
    return savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("portfolio-theme", theme);
  }, [theme]);

  useEffect(() => {
    const loadRepos = async () => {
      try {
        const response = await fetch(
          "https://api.github.com/users/Lukas-Klein/repos?per_page=100&sort=updated",
          { headers: { Accept: "application/vnd.github+json" } },
        );

        if (!response.ok) {
          return;
        }

        const repos = (await response.json()) as GithubRepo[];
        const mapped = repos
          .filter((repo) => !repo.fork)
          .slice(0, 6)
          .map((repo) => ({
            name: repo.name,
            url: repo.html_url,
            description: repo.description ?? "No description provided.",
            stars: repo.stargazers_count,
            forks: repo.forks_count,
          }));

        if (mapped.length > 0) {
          setProjects(mapped);
        }
      } catch {
        return;
      }
    };

    void loadRepos();
  }, []);

  return (
    <>
      <div className="ambient ambient-a" aria-hidden="true" />
      <div className="ambient ambient-b" aria-hidden="true" />
      <main className="page">
        <header className="topbar reveal">
          <p className="terminal-line">lukas@portfolio:~$ cat profile.md</p>
          <nav>
            <a href="#about">about</a>
            <a href="#projects">projects</a>
            <a href="#career">career</a>
            <a href="#contact">contact</a>
            <button
              type="button"
              className="theme-toggle"
              onClick={() =>
                setTheme((current) => (current === "dark" ? "light" : "dark"))
              }
              aria-label="Toggle color theme"
              title={
                theme === "dark"
                  ? "Switch to light mode"
                  : "Switch to dark mode"
              }
            >
              theme: {theme}
            </button>
          </nav>
        </header>

        <section className="hero reveal">
          <p className="eyebrow"># Lukas Klein</p>
          <h1>Minimal portfolio, cloud-native mindset.</h1>
          <p className="lead">
            I am {age}, a DevOps Engineer at Deutsche Telekom IT, focused on
            Azure landing zones, platform engineering, and practical AI tooling.
          </p>
          <div className="quick-tags">
            <span>DevOps Engineer</span>
            <span>Azure</span>
            <span>Platform</span>
            <span>RAG</span>
          </div>
        </section>

        <section id="about" className="block reveal">
          <h2>## about.md</h2>
          <div className="about-grid">
            <img src="/lukas.jpg" alt="Lukas Klein portrait" />
            <div>
              <p>
                Hey, I am Lukas. I work in the Azure Landingzone Team at
                Deutsche Telekom IT and spend most of my time building cloud
                foundations that other teams can move fast on.
              </p>
              <p>
                After finishing my dual study in computer science in September
                2024, I kept deepening in platform topics and became part of the
                Telekom Talent Program in November 2025.
              </p>
              <p>
                I also built an internal AI RAG chatbot in Python and enjoy
                mixing infrastructure engineering with applied AI.
              </p>
            </div>
          </div>
        </section>

        <section className="block reveal">
          <h2>## techstack.ts</h2>
          <ul className="pill-list">
            {techStack.map((item) => (
              <li key={item.name}>
                {item.icon ? <img src={item.icon} alt="" aria-hidden="true" /> : null}
                {item.name}
              </li>
            ))}
          </ul>
        </section>

        <section id="projects" className="block reveal">
          <h2>## projects.md</h2>
          <p className="hint">Top repositories from GitHub:</p>
          <div className="repo-list">
            {projects.map((project) => (
              <a
                key={project.name}
                href={project.url}
                target="_blank"
                rel="noreferrer"
              >
                <article>
                  <p className="repo-title">### {project.name}</p>
                  <p>{project.description}</p>
                  <div className="repo-meta">
                    <span>stars: {project.stars}</span>
                    <span>forks: {project.forks}</span>
                  </div>
                </article>
              </a>
            ))}
          </div>
        </section>

        <section id="career" className="block reveal">
          <h2>## career.log</h2>
          <ol className="timeline">
            {timeline.map((item) => (
              <li key={`${item.date}-${item.title}`}>
                <span className="date">{item.date}</span>
                <span className="entry">{item.title}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" className="block reveal contact">
          <h2>## contact.sh</h2>
          <p>
            <span>$</span> reach --via github linkedin email
          </p>
          <div>
            <a
              href="https://github.com/Lukas-Klein"
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/lukas-klein-a45b10196/"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
            <a href="mailto:lukasklein1604@outlook.de">Email</a>
          </div>
        </section>
      </main>
    </>
  );
}

export default App;

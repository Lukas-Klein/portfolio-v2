import { useEffect, useMemo, useState } from "react";

type GithubRepo = {
  id: number;
  name: string;
  html_url: string;
  languages_url: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
};

type RepoCard = {
  name: string;
  url: string;
  description: string;
  languages: string[];
  stars: number;
  forks: number;
  isProfileLink?: boolean;
};

type Theme = "dark" | "light";
type IntroPhase = "typing" | "moving" | "done";
type TechItem = {
  name: string;
  icon?: string;
};

const terminalCommand = "lukas@portfolio:~$ cat profile.md";
const terminalPrompt = "lukas@portfolio:~$ ";
const terminalAction = "cat profile.md";
const githubProfileUrl = "https://github.com/Lukas-Klein";
const inactiveTabTitles = [
  "Please come back 🥺",
  "Hey, I miss you 👀",
  "Still here when you are ✨",
  "One more click? 🙌",
];

const techStack: TechItem[] = [
  { name: "Python", icon: "/tech-icons/python.svg" },
  { name: "Bicep", icon: "/tech-icons/bicep.svg" },
  { name: "GitLab", icon: "/tech-icons/gitlab.svg" },
  { name: "Go", icon: "/tech-icons/go.svg" },
  { name: "TypeScript", icon: "/tech-icons/typescript.svg" },
  { name: "Azure", icon: "/tech-icons/azure.svg" },
];

const timeline = [
  { date: "11/2025-now", title: "Telekom Talent Program" },
  {
    date: "2024-now",
    title: "DevOps/Cloud Engineer in Azure Landingzone team",
  },
  {
    date: "09/2024",
    title: "Dual study completed",
  },
  { date: "10/2021", title: "Started dual CS study at Deutsche Telekom" },
  { date: "07/2021", title: "Finished training + high school diploma" },
  { date: "09/2018", title: "Started mechatronics training (Bosch)" },
  { date: "07/2018", title: "Middle school graduation" },
];

const fallbackProjects: RepoCard[] = [
  {
    name: "more-projects",
    url: githubProfileUrl,
    description: "Click to open my GitHub profile with all other repositories.",
    languages: [],
    stars: 0,
    forks: 0,
    isProfileLink: true,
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
  const [introPhase, setIntroPhase] = useState<IntroPhase>("typing");
  const [typedTerminalAction, setTypedTerminalAction] = useState("");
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
    const isIntroActive = introPhase !== "done";
    document.body.classList.toggle("no-scroll", isIntroActive);

    return () => {
      document.body.classList.remove("no-scroll");
    };
  }, [introPhase]);

  useEffect(() => {
    const defaultTitle = document.title;
    let titleIndex = 0;

    const setNextInactiveTitle = () => {
      document.title = inactiveTabTitles[titleIndex % inactiveTabTitles.length];
      titleIndex += 1;
    };

    const updateTitleFromVisibility = () => {
      if (document.hidden) {
        setNextInactiveTitle();
        return;
      }

      document.title = defaultTitle;
    };

    updateTitleFromVisibility();
    document.addEventListener("visibilitychange", updateTitleFromVisibility);

    return () => {
      document.removeEventListener(
        "visibilitychange",
        updateTitleFromVisibility,
      );
      document.title = defaultTitle;
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      setTypedTerminalAction(terminalAction);
      setIntroPhase("done");
      return;
    }

    let index = 0;

    const typingTimer = window.setInterval(() => {
      index += 1;
      setTypedTerminalAction(terminalAction.slice(0, index));

      if (index >= terminalAction.length) {
        window.clearInterval(typingTimer);
        window.setTimeout(() => {
          setIntroPhase("moving");
        }, 260);
      }
    }, 34);

    return () => window.clearInterval(typingTimer);
  }, []);

  useEffect(() => {
    if (introPhase !== "moving") {
      return;
    }

    const finishTimer = window.setTimeout(() => {
      setIntroPhase("done");
    }, 220);

    return () => window.clearTimeout(finishTimer);
  }, [introPhase]);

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
        const repoCards = await Promise.all(
          repos
            .filter((repo) => !repo.fork)
            .slice(0, 5)
            .map(async (repo) => {
              let languages: RepoCard["languages"] = [];

              try {
                const languagesResponse = await fetch(repo.languages_url, {
                  headers: { Accept: "application/vnd.github+json" },
                });

                if (languagesResponse.ok) {
                  const languagesData =
                    (await languagesResponse.json()) as Record<string, number>;

                  languages = Object.entries(languagesData)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 3)
                    .map(([language]) => language);
                }
              } catch {
                languages = [];
              }

              return {
                name: repo.name,
                url: repo.html_url,
                description: repo.description ?? "No description provided.",
                languages,
                stars: repo.stargazers_count,
                forks: repo.forks_count,
              };
            }),
        );

        const mapped: RepoCard[] = [
          ...repoCards,
          {
            name: "more-projects",
            url: githubProfileUrl,
            description:
              "Click to open my GitHub profile with all other repositories.",
            languages: [],
            stars: 0,
            forks: 0,
            isProfileLink: true,
          },
        ];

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
      {introPhase !== "done" ? (
        <div className={`intro-overlay intro-${introPhase}`} aria-hidden="true">
          <div className="intro-anchor">
            <p className="intro-terminal">
              {terminalPrompt}
              {typedTerminalAction}
              <span className="intro-cursor" />
            </p>
          </div>
        </div>
      ) : null}
      <main className={`page ${introPhase !== "done" ? "intro-active" : ""}`}>
        <header className="topbar reveal">
          <p className="terminal-line">{terminalCommand}</p>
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
          <h1>DevOps engineer building reliable cloud platforms.</h1>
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
                {item.icon ? (
                  <img src={item.icon} alt="" aria-hidden="true" />
                ) : null}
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
                <article
                  className={project.isProfileLink ? "profile-link" : undefined}
                >
                  <p className="repo-title">
                    ###{" "}
                    {project.isProfileLink ? "more-projects.md" : project.name}
                  </p>
                  <p>{project.description}</p>
                  {project.isProfileLink ? (
                    <div className="repo-meta">
                      <span>not a project -&gt; github.com/Lukas-Klein</span>
                    </div>
                  ) : (
                    <>
                      <div className="language-list">
                        {project.languages.length > 0 ? (
                          project.languages.map((language) => (
                            <span key={language} className="language-item">
                              {language}
                            </span>
                          ))
                        ) : (
                          <span className="language-item">n/a</span>
                        )}
                      </div>
                      <div className="repo-meta">
                        <span>stars: {project.stars}</span>
                        <span>forks: {project.forks}</span>
                      </div>
                    </>
                  )}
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
            <a href="mailto:lukasklein1604@protonmail.com">Email</a>
          </div>
        </section>
      </main>
    </>
  );
}

export default App;

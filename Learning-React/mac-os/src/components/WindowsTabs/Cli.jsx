import MacWindow from "./MacWindow";
import TerminalPackage from "react-console-emulator";
import "./cli.scss";
const Terminal = TerminalPackage.default || TerminalPackage;

const Cli = ({ windowName, setWindowState }) => {
  return (
    <MacWindow windowName={windowName} setWindowState={setWindowState}>
      <div className="cli-window">
        <Terminal
          commands={{
            help: {
              description: "List all available commands.",
              usage: "help",
              fn: () =>
                "Available commands:\n• about\n• projects\n• skills\n• experience\n• contact\n• resume\n• github\n• blog\n• clear\n• echo",
            },
            about: {
              description: "Learn more about the developer.",
              usage: "about",
              fn: () =>
                "Hi, I'm Sanket Roy. I build clean, interactive web experiences with React, JavaScript, and modern UI design.",
            },
            projects: {
              description: "Show featured portfolio projects.",
              usage: "projects",
              fn: () =>
                "Featured projects:\n1. Mac OS Portfolio UI\n2. Instagram Clone\n3. Random Web Experiments\n4. DOM Project Showcase",
            },
            skills: {
              description: "Display technical skills and tools.",
              usage: "skills",
              fn: () =>
                "Skills: React, JavaScript, HTML, CSS, SCSS, Node.js, Express, Git, Figma, UI/UX, Responsive Design",
            },
            experience: {
              description: "Show career experience summary.",
              usage: "experience",
              fn: () =>
                "Experience: Frontend developer focused on building modern interfaces, prototypes, and portfolio websites for real-world products.",
            },
            contact: {
              description: "Show contact information.",
              usage: "contact",
              fn: () =>
                "Email: nexus.sanket@gmail.com\nLinkedIn: https://linkedin.com/in/sanket-roy-xd \nGitHub: https://github.com/DustuSanket",
            },
            resume: {
              description: "Open the resume summary.",
              usage: "resume",
              fn: () =>
                "Resume: Full-stack and frontend developer with a strong focus on product UI, usability, and performant interfaces.",
            },
            github: {
              description: "View GitHub profile link.",
              usage: "github",
              fn: () => "GitHub: https://github.com/DustuSanket",
            },
            blog: {
              description: "Read the latest portfolio notes.",
              usage: "blog",
              fn: () =>
                "Latest posts:\n• Building UI systems with React\n• CSS tricks for elegant interfaces\n• Learning full-stack workflows",
            },
            echo: {
              description: "Echo a passed string.",
              usage: "echo <string>",
              fn: (...args) => args.join(" "),
            },
            clear: {
              description: "Clear the terminal screen.",
              usage: "clear",
              fn: () => "\u001b[2J\u001b[H",
            },
          }}
          noDefaults={true}
          welcomeMessage={
            "╔══════════════════════════════════════════════════════╗\n║            Welcome to Sanket Roy's Portfolio       ║\n║                                                  ║\n║  Type 'help' to see the full command list.        ║\n║  Available: about | projects | skills | experience║\n║  contact | resume | github | blog | echo | clear  ║\n╚══════════════════════════════════════════════════════╝"
          }
          promptLabel={"sanketroy:~$"}
          promptLabelStyle={{ color: "#FF6EC7" }}
        />
      </div>
    </MacWindow>
  );
};

export default Cli;

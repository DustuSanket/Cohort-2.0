import MacWindow from "./MacWindow";
import "./resume.scss";
const resume = () => {
  return (
    <MacWindow>
      <div className="resume-window">
        <embed src="/resume.pdf" type="" />
      </div>
    </MacWindow>
  );
};

export default resume;

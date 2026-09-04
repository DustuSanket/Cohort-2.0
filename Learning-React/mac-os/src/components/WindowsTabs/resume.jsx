import MacWindow from "./MacWindow";
import "./resume.scss";
const resume = ({ windowName, setWindowState }) => {
  return (
    <MacWindow windowName={windowName} setWindowState={setWindowState}>
      <div className="resume-window">
        <embed src="/resume.pdf" type="" />
      </div>
    </MacWindow>
  );
};

export default resume;

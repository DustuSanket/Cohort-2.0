import MacWindow from "./MacWindow";
import "./music.scss";

const Music = ({ windowName, setWindowState }) => {
  return (
    <MacWindow
      windowName={windowName}
      setWindowState={setWindowState}
      width="17vw"
    >
      <div className="music-window">
        <iframe
          data-testid="embed-iframe"
          src="https://open.spotify.com/embed/playlist/65S14SeZmpCxSZrzcwY1u0?utm_source=generator&theme=0"
          width="100%"
          height="352"
          frameBorder="0"
          allowfullscreen=""
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
        ></iframe>
      </div>
    </MacWindow>
  );
};

export default Music;

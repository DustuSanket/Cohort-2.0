import "./app.scss";
import Dock from "./components/Dock";
import Navbar from "./components/Navbar";

import Github from "./components/WindowsTabs/Github";
import Music from "./components/WindowsTabs/Music";
import Note from "./components/WindowsTabs/Note";
import Resume from "./components/WindowsTabs/Resume";

const App = () => {
  return (
    <main>
      <Navbar />
      <Dock />
      <Github />
      <Note />
      <Resume />
      <Music />
    </main>
  );
};

export default App;

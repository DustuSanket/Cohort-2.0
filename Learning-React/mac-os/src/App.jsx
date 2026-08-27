import "./app.scss";
import Dock from "./components/Dock";
import Navbar from "./components/Navbar";

import Github from "./components/WindowsTabs/Github";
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
    </main>
  );
};

export default App;

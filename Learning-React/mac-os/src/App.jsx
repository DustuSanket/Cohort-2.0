import { useState } from "react";
import React from "react";
import "./app.scss";
import Dock from "./components/Dock";
import Navbar from "./components/Navbar";
import MacWindow from "./components/WindowsTabs/MacWindow";
import Github from "./components/WindowsTabs/Github";

const App = () => {
  return (
    <main>
      <Navbar />
      <Dock />
      <Github />
    </main>
  );
};

export default App;

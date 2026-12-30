import { useState } from "react";
import BackgroundFX from "./components/BackgroundFX.jsx";
import CursorFX from "./components/CursorFX.jsx";
import TabFX from "./components/TabFX.jsx";
import Intro from "./components/Intro.jsx";
import Navbar from "./components/Navbar.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Experience from "./components/Experience.jsx";
import Tech from "./components/Tech.jsx";
import WorkDeck from "./components/WorkDeck.jsx";
import Certs from "./components/Certs.jsx";
import Contact from "./components/Contact.jsx";

export default function App() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <>
      <a className="skip" href="#about">
        Skip to content
      </a>

      <BackgroundFX />
      <CursorFX />
      <TabFX />
      <Intro onFinish={() => setIntroDone(true)} />
      <Navbar />

      <main>
        <Hero playIntro={introDone} />
        <About />
        <Experience />
        <Tech />
        <WorkDeck />
        <Certs />
        <Contact />
      </main>
    </>
  );
}

import { useState } from 'react';
import { Contact } from './components/Contact';
import { Experience } from './components/Experience';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { Tools } from './components/Tools';
import { profile, toolUses } from './content/profile';

export default function App() {
  const [toolUse, setToolUse] = useState(toolUses[0]);

  return (
    <>
      <a href="#conteudo" className="button fixed -top-20 left-3 z-10 bg-ink text-white focus:top-3">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo">
        <Hero />
        <Projects />
        <Tools selected={toolUse} onSelect={setToolUse} />
        <Experience />
        <Contact />
      </main>
      <footer className="page-width mt-20 flex flex-wrap justify-between gap-x-6 gap-y-1.5 border-t border-line pt-5 pb-8 text-note text-support">
        <span>{profile.fullName}, {profile.city}</span>
        <span>Feito com React, TypeScript e Tailwind CSS</span>
      </footer>
    </>
  );
}

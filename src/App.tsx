import { useMemo, useState } from 'react';
import { Contact } from './components/Contact';
import { Experience } from './components/Experience';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { Scene } from './components/Scene';
import { Tools } from './components/Tools';
import { profile, toolGroups, toolUses } from './content/profile';

export default function App() {
  const [toolUse, setToolUse] = useState(toolUses[0]);
  const [contactPort, setContactPort] = useState<number | null>(null);
  const [messagesSent, setMessagesSent] = useState(0);

  // Uma posição por porta do painel: true quando a ferramenta foi usada no projeto escolhido.
  const usedPorts = useMemo(
    () => toolGroups.flatMap((group) => group.tools.map((tool) => toolUse.tools.includes(tool))),
    [toolUse],
  );

  return (
    <>
      <a href="#conteudo" className="button fixed -top-20 left-3 z-10 bg-ink text-white focus:top-3">
        Pular para o conteúdo
      </a>
      <Scene usedPorts={usedPorts} contactPort={contactPort} messagesSent={messagesSent} />
      <Header />
      <main id="conteudo">
        <Hero />
        <Projects />
        <Tools selected={toolUse} onSelect={setToolUse} />
        <Experience />
        <Contact port={contactPort} onPortChange={setContactPort} onSent={() => setMessagesSent((sent) => sent + 1)} />
      </main>
      <footer className="page-width mt-20 flex flex-wrap justify-between gap-x-6 gap-y-1.5 border-t border-line pt-5 pb-8 text-note text-support">
        <span>{profile.fullName}, {profile.city}</span>
        <span>Feito com React, TypeScript, Tailwind CSS e Three.js</span>
      </footer>
    </>
  );
}

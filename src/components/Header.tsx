import { profile } from '../content/profile';

const links = [
  { href: '#projetos', label: 'Projetos' },
  { href: '#ferramentas', label: 'Ferramentas' },
  { href: '#experiencia', label: 'Experiência' },
  { href: '#contato', label: 'Contato' },
];

export function Header() {
  return (
    <header className="page-width flex h-19 items-center justify-between wide:h-24">
      {/* O cabo desce no espaço entre o nome e o menu. */}
      <a href="#inicio" data-scene="name" className="text-[20px] font-bold whitespace-nowrap font-stretch-[120%] max-[349px]:text-[17px]">
        {profile.name}
      </a>
      <nav data-scene="menu" className="flex items-center gap-[clamp(18px,2.23vw,32px)] text-[17px] font-medium" aria-label="Principal">
        {links.map((link) => (
          <a key={link.href} href={link.href} className="hidden py-2.5 hover:underline wide:block">{link.label}</a>
        ))}
        <a
          href={profile.resume}
          download
          className="button min-h-11 border-[1.5px] border-ink px-[18px] font-semibold whitespace-nowrap hover:underline max-[389px]:px-3 max-[389px]:text-[15px] max-[349px]:px-2.5 max-[349px]:text-[14px]"
        >
          Baixar currículo
        </a>
      </nav>
    </header>
  );
}

import { useState } from 'react';
import { profile } from '../content/profile';
import { ContactForm } from './ContactForm';
import type { ContactFormProps } from './ContactForm';

export function Contact(form: ContactFormProps) {
  const [copyStatus, setCopyStatus] = useState('');

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus('Copiado');
    } catch {
      setCopyStatus('Não deu para copiar');
    }
    setTimeout(() => setCopyStatus(''), 4000);
  }

  return (
    <section
      id="contato"
      className="page-width grid gap-x-[clamp(36px,4.2vw,60px)] pt-[190px] wide:grid-cols-2 wide:grid-rows-[auto_1fr] wide:pt-[clamp(200px,17vw,250px)]"
      aria-labelledby="contact-title"
    >
      <div>
        <h2 id="contact-title" className="-ml-[.03em] text-closing tracking-[-.035em]">A outra ponta<br />é sua.</h2>
        <p className="mt-6 max-w-[calc(100%-44px)] text-lead wide:max-w-[430px]">Escolha uma porta e me conte o que precisa. Respondo por e-mail.</p>
      </div>

      {/* No celular o cabo corre neste espaço, que cresce junto com a grossura dele. */}
      <div className="mt-[clamp(136px,36vw,212px)] wide:col-start-2 wide:row-span-2 wide:row-start-1 wide:mt-[110px]">
        <ContactForm {...form} />
      </div>

      <div className="mt-14 wide:mt-16">
        <h3 className="text-[21px]">Se preferir, fale direto</h3>
        <ul className="mt-4 max-w-[430px] font-semibold">
          <li className="flex flex-wrap items-center justify-between gap-x-4 border-t-[1.5px] border-ink">
            <a href={`mailto:${profile.email}`} className="text-link">{profile.email}</a>
            <button type="button" className="text-link" onClick={() => void copyEmail()}>{copyStatus || 'Copiar'}</button>
          </li>
          <li className="border-t border-line"><a href={profile.whatsapp.url} target="_blank" rel="noreferrer" className="text-link">WhatsApp {profile.whatsapp.label}</a></li>
          <li className="border-t border-line"><a href={profile.linkedin} target="_blank" rel="noreferrer" className="text-link">LinkedIn</a></li>
          <li className="border-t border-line"><a href={profile.github} target="_blank" rel="noreferrer" className="text-link">GitHub</a></li>
        </ul>
        <p className="sr-only" role="status">{copyStatus}</p>
      </div>
    </section>
  );
}

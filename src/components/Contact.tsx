import { useState } from 'react';
import { profile } from '../content/profile';

const channelClass = 'inline-flex min-h-[54px] items-center border-t border-line hover:underline wide:min-h-11 wide:border-0 wide:underline';

export function Contact() {
  const [copyStatus, setCopyStatus] = useState('');

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopyStatus('E-mail copiado');
    } catch {
      setCopyStatus('Não deu para copiar. Selecione o e-mail acima.');
    }
    setTimeout(() => setCopyStatus(''), 4000);
  }

  return (
    <section id="contato" className="page-width pt-[190px] wide:pt-[clamp(200px,17vw,250px)]" aria-labelledby="contact-title">
      <h2 id="contact-title" className="-ml-[.03em] text-closing tracking-[-.035em]">A outra ponta<br />é sua.</h2>

      <a
        data-scene="contact"
        href={`mailto:${profile.email}`}
        className="mt-16 flex min-h-[132px] flex-col items-start justify-center gap-x-6 gap-y-1.5 rounded-xl bg-gear px-5 py-6 text-white wide:mt-14 wide:min-h-[168px] wide:flex-row wide:flex-wrap wide:items-center wide:justify-between wide:px-12 wide:py-7 scene:bg-transparent"
      >
        <span className="text-[clamp(21px,3.6vw,52px)] font-[650] tracking-[-.025em] wrap-anywhere font-stretch-[118%]">{profile.email}</span>
        <span className="font-semibold underline">Escrever e-mail</span>
      </a>

      <div className="mt-[34px] flex flex-col text-[19px] font-semibold wide:flex-row wide:flex-wrap wide:gap-x-10 wide:gap-y-1">
        <a className={channelClass} href={profile.whatsapp.url} target="_blank" rel="noreferrer">WhatsApp {profile.whatsapp.label}</a>
        <a className={channelClass} href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        <a className={channelClass} href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
        <button type="button" className={channelClass} onClick={() => void copyEmail()}>{copyStatus || 'Copiar e-mail'}</button>
      </div>
      <p className="sr-only" role="status">{copyStatus}</p>
    </section>
  );
}

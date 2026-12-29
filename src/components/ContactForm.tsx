import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { contactTopics, profile } from '../content/profile';

export interface ContactFormProps {
  /** Porta escolhida, ou null enquanto a ponta do cabo está solta. */
  port: number | null;
  onPortChange: (port: number) => void;
  onSent: () => void;
}

type Status =
  | { step: 'writing' | 'sending' }
  | { step: 'sent'; email: string }
  | { step: 'failed'; mailto: string };

const labelClass = 'mb-1.5 block text-note font-semibold';
const fieldClass = 'block w-full rounded-md border-[1.5px] border-ink bg-label px-3.5 py-2.5 text-[17px] leading-[1.5]';

/** Quem escreve sem escolher uma porta fica na última, "Outro assunto". */
const defaultPort = contactTopics.length - 1;

export function ContactForm({ port, onPortChange, onSent }: ContactFormProps) {
  const [status, setStatus] = useState<Status>({ step: 'writing' });
  const sentTitle = useRef<HTMLHeadingElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);
  const isSending = status.step === 'sending';
  const isSent = status.step === 'sent';

  useEffect(() => {
    if (isSent) sentTitle.current?.focus();
  }, [isSent]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSending) return;

    const fields = Object.fromEntries(new FormData(event.currentTarget)) as Record<'email' | 'message', string>;
    const topic = contactTopics[port ?? defaultPort]!.name;
    onPortChange(port ?? defaultPort);
    setStatus({ step: 'sending' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...fields, topic }),
      });
      if (!response.ok) throw new Error(`O envio respondeu ${response.status}`);
      setStatus({ step: 'sent', email: fields.email });
      onSent();
    } catch (error) {
      console.error(error);
      const draft = `subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(fields.message)}`;
      setStatus({ step: 'failed', mailto: `mailto:${profile.email}?${draft}` });
    }
  }

  function writeAnother() {
    setStatus({ step: 'writing' });
    message.current!.value = '';
    requestAnimationFrame(() => message.current?.focus());
  }

  return (
    <form onSubmit={(event) => void send(event)}>
      <fieldset
        data-scene="contact"
        disabled={isSending || isSent}
        className="grid grid-cols-3 gap-2 rounded-xl bg-gear p-3 text-white [--color-focus:#a9c0ff] scene:bg-transparent"
      >
        <legend className="sr-only">Assunto</legend>
        {contactTopics.map((topic, index) => (
          <label
            key={topic.name}
            data-port
            className="plug-port relative grid min-h-16 cursor-pointer place-items-center rounded-md border-[1.5px] border-[#5a625e] bg-gear px-1 text-center text-[15px] leading-[1.25] font-semibold hover:bg-[#292e2b] has-checked:border-label has-checked:bg-label has-checked:text-ink has-disabled:cursor-default has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
          >
            <input
              type="radio"
              name="port"
              checked={port === index}
              onChange={() => onPortChange(index)}
              className="absolute inset-0 cursor-[inherit] opacity-0"
            />
            {topic.name}
          </label>
        ))}
      </fieldset>

      {/* A confirmação ocupa o mesmo espaço dos campos, para a página não mudar de altura. */}
      <div className="mt-9 grid *:col-start-1 *:row-start-1">
        <div className={isSent ? 'invisible' : undefined}>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,230px),1fr))] gap-5">
            <div>
              <label htmlFor="contact-name" className={labelClass}>Seu nome</label>
              <input id="contact-name" name="name" required maxLength={100} autoComplete="name" className={fieldClass} />
            </div>
            <div>
              <label htmlFor="contact-email" className={labelClass}>Seu e-mail</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                maxLength={254}
                pattern="[^\s@]+@[^\s@]+\.[^\s@]+"
                title="Um e-mail completo, como nome@empresa.com"
                autoComplete="email"
                spellCheck={false}
                className={fieldClass}
              />
            </div>
          </div>

          <label htmlFor="contact-message" className={`mt-5 ${labelClass}`}>Mensagem</label>
          <textarea
            ref={message}
            id="contact-message"
            name="message"
            required
            maxLength={5000}
            rows={5}
            placeholder={contactTopics[port ?? defaultPort]!.hint}
            className={`${fieldClass} resize-none placeholder:text-[#5b645f] placeholder:opacity-100`}
          />
          {/* Fica escondido: só robô preenche. */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />

          <div className="mt-6 flex flex-col gap-3 wide:flex-row wide:items-center wide:gap-6">
            <button
              type="submit"
              aria-disabled={isSending}
              className="button min-h-[54px] min-w-[210px] shrink-0 justify-center self-start bg-cable text-white hover:bg-[#b5170f] aria-disabled:bg-[#8f1810]"
            >
              {isSending ? 'Enviando…' : 'Enviar mensagem'}
            </button>
            <p className="min-h-12 text-note text-support wide:min-h-0" aria-live="polite">
              {status.step === 'failed'
                ? <strong className="text-ink">Não deu para enviar agora. Tente de novo ou <a href={status.mailto} className="underline">mande pelo seu e-mail</a>.</strong>
                : 'Uso seus dados só para responder.'}
            </p>
          </div>
        </div>

        {isSent && (
          <div className="border-t-[1.5px] border-ink pt-6">
            <h3 ref={sentTitle} tabIndex={-1} className="text-project outline-none">Mensagem enviada</h3>
            <p className="mt-3">Respondo em <strong className="wrap-anywhere">{status.email}</strong>.</p>
            <button type="button" className="text-link mt-4" onClick={writeAnother}>Enviar outra</button>
          </div>
        )}
      </div>
    </form>
  );
}

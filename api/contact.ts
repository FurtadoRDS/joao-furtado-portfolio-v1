declare const process: { env: Record<string, string | undefined> };

// Sem um domínio verificado, o Resend só envia por este endereço e só para o e-mail dono da conta.
const FROM = 'Portfólio <onboarding@resend.dev>';
const TO = process.env.CONTACT_EMAIL ?? 'joaogpfurtado@gmail.com';

/** Recebe o formulário de contato e manda por e-mail. A resposta ao e-mail vai direto para quem escreveu. */
export async function POST(request: Request): Promise<Response> {
  // Exigir JSON impede que outro site envie este formulário pelo navegador de alguém.
  if (!request.headers.get('content-type')?.startsWith('application/json')) return answer(415);

  const data = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  // Campo que fica escondido na página: só robô preenche. Ele recebe um "ok" e nada é enviado.
  if (data?.website) return answer(200);

  const topic = oneLine(data?.topic, 60) || 'Contato';
  const name = oneLine(data?.name, 100);
  const email = oneLine(data?.email, 254);
  const message = clean(data?.message, 5000);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return answer(400);

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('Falta a variável RESEND_API_KEY no projeto da Vercel');
    return answer(500);
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: TO,
        reply_to: email,
        subject: `${topic}: ${name}`,
        text: `Nome: ${name}\nE-mail: ${email}\nAssunto: ${topic}\n\n${message}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (response.ok) return answer(200);
    console.error('O Resend recusou o envio:', response.status, await response.text());
  } catch (error) {
    console.error('O Resend não respondeu:', error);
  }
  return answer(502);
}

const answer = (status: number) => new Response(null, { status });

const clean = (value: unknown, limit: number) => (typeof value === 'string' ? value.trim().slice(0, limit) : '');

/** Sem quebras de linha, para caber no assunto e nos campos do e-mail. */
const oneLine = (value: unknown, limit: number) => clean(value, limit).replace(/\s+/g, ' ');

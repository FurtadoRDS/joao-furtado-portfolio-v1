import { contactTopics } from '../src/content/profile.js';

export interface ContactMessage {
  topic: string;
  name: string;
  email: string;
  message: string;
}

/**
 * E-mail que chega quando alguém escreve pelo site: o mesmo bloco de portas da página, com o cabo no
 * assunto escolhido. O Gmail remove sombra, posição livre e SVG, então o desenho é feito com tabela e
 * degradê. Embaixo de cada degradê fica uma cor lisa, para onde ele não funcionar.
 */
export function contactEmail({ topic, name, email, message }: ContactMessage) {
  const address = encodeURIComponent(email).replace('%40', '@');
  const [firstName = name] = name.split(' ');

  return {
    subject: `${topic}: ${name}`,
    text: `${name}\n${email}\n${topic}\n\n${message}`,
    html: `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light only">
</head>
<body style="margin:0;background-color:#ced3d0">
<div style="display:none">${escape(message.slice(0, 140))}${'&#847;&nbsp;'.repeat(90)}</div>
<table ${table} style="${fill('#ced3d0', 'linear-gradient(170deg,#dee3e0,#ced3d0 45%,#b9c0bc)')};font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#0b0d0c">
<tr><td align="center" style="padding:0 20px 44px">
<table ${table} style="max-width:600px;text-align:left">
${line('', portBlock(topic))}
${line('padding-top:26px;font-size:38px;line-height:1.1;font-weight:bold;letter-spacing:-1.2px', escape(name))}
${line('padding-top:8px;font-size:17px;line-height:1.5', `<a href="mailto:${address}" style="color:#0b0d0c">${escape(email)}</a>`)}
${line('padding-top:26px', `<table ${table}>${line('padding:22px 24px;background-color:#edf0ee;border:1.5px solid #0b0d0c;border-radius:8px;font-size:17px;line-height:1.6', escape(message).replace(/\n/g, '<br>'))}</table>`)}
${line('padding-top:22px;font-size:15px;line-height:1.5;color:#353c38', `É só responder este e-mail: a resposta vai direto para ${escape(firstName)}.`)}
</table>
</td></tr>
</table>
</body>
</html>`,
  };
}

const table = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';

const line = (style: string, content: string) => `<tr><td style="word-break:break-word;${style}">${content}</td></tr>`;

/** Cor lisa e, por cima, o degradê. Em `background-image`, o Gmail do Android não mostra o degradê. */
const fill = (color: string, gradient: string) => `background-color:${color};background:${gradient}`;

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

function portBlock(topic: string) {
  const row = (cell: (name: string, used: boolean) => string) => {
    const cells = contactTopics.map(({ name }) => cell(name, name === topic));
    return `<table ${table} style="table-layout:fixed;text-align:center"><tr>${cells.join('')}</tr></table>`;
  };

  return `<div style="padding:0 5px">${row((_, used) => `<td valign="bottom">${used ? plug : ''}${socket(used)}</td>`)}</div>
<div style="padding:12px 5px;border-radius:12px;${fill('#121513', 'linear-gradient(180deg,#343a37,#1a1e1c 7%,#121513 55%,#090b0a)')}">${row(label)}</div>
${piece('96%', 22, fill('transparent', 'radial-gradient(50% 100% at 50% 0,rgba(20,28,24,.46),rgba(20,28,24,.3) 55%,rgba(20,28,24,0))'))}`;
}

function label(name: string, used: boolean) {
  const colors = used
    ? 'border:1.5px solid #edf0ee;background-color:#edf0ee;color:#0b0d0c'
    : 'border:1.5px solid #4d5551;background-color:#121513;color:#c9cfcb';
  return `<td style="padding:0 5px"><table ${table}><tr><td height="58" style="height:58px;padding:0 6px;border-radius:6px;font-size:15px;line-height:1.25;font-weight:bold;${colors}">${name}</td></tr></table></td>`;
}

/** Peça do desenho, centralizada. Elas ficam empilhadas, uma embaixo da outra. */
const piece = (width: string, height: number, style: string, content = '') =>
  `<div style="width:${width};height:${height}px;margin:0 auto;font-size:0;line-height:0;${style}">${content}</div>`;

const red = 'linear-gradient(90deg,#7d0f09,#e4392e 32%,#cf2118 58%,#6f0c07)';
const wires = ['#f0b27a', '#e8741c', '#9bd3a8', '#2b5fc7', '#a9c1ee', '#1f8a45', '#cdaa8e', '#7a4a26'];
const wireStops = wires.map((color, index) => `${color} ${4 + index * 3}px ${7 + index * 3}px`);

/** Cabo que desce do alto, com a sombra à direita, capa em degraus e o corpo transparente com os oito fios. */
const plug = [
  piece('30px', 76, fill('transparent', 'linear-gradient(90deg,rgba(20,28,24,0) 21px,rgba(20,28,24,.4) 21px,rgba(20,28,24,0))'), piece('12px', 76, fill('#cf2118', red))),
  piece('18px', 7, `border-radius:3px;${fill('#b81a12', red)}`),
  ...Array.from({ length: 4 }, () => piece('30px', 5, `border-radius:2px;${fill('#b81a12', red)}`) + piece('25px', 2, 'background-color:#5f0a06')),
  piece('32px', 13, fill('#e9efec', `linear-gradient(90deg,#aab4b0 2px,#e9efec 2px 4px,${wireStops.join(',')},#e9efec 28px 30px,#aab4b0 30px)`)),
].join('');

/** Entrada da porta, com a luz ao lado: verde quando o cabo está nela. */
const socket = (used: boolean) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto"><tr>
<td width="16"></td><td width="46" height="9" style="background-color:#121513;border-radius:3px 3px 0 0;font-size:0;line-height:0">&nbsp;</td>
<td width="8"></td><td width="8" valign="middle">${piece('8px', 8, `border-radius:4px;background-color:${used ? '#35d07f' : '#7c8580'}`)}</td>
</tr></table>`;

# João Furtado — Portfólio

Meu portfólio pessoal: quem eu sou, onde trabalho, as ferramentas que uso e o que estou construindo.

**No ar:** [joao-furtado-portfolio-v1.vercel.app](https://joao-furtado-portfolio-v1.vercel.app/) · **LinkedIn:** [joao-guilherme-pereira-furtado](https://www.linkedin.com/in/joao-guilherme-pereira-furtado)

![Topo do site: o título "Do cabo ao código" em letras 3D, com um cabo de rede vermelho passando por dentro delas](public/og-image.jpg)

## A ideia

"Do cabo ao código" é o meu caminho: cuido de rede, racks e câmeras e desenvolvo sistemas para a web. Um cabo de rede em 3D sai do título, liga a tela de cada projeto, mostra em um painel de portas as ferramentas que usei, vira a linha do tempo e termina no contato.

## O site

- Feito com React, TypeScript, Tailwind CSS e Three.js, usando Vite.
- Seções: Projetos, Ferramentas, Experiência e formação e Contato.
- O cabo cresce com a rolagem, e a perspectiva muda com o mouse.
- O 3D é baixado depois da página e só entra em aparelho com placa de vídeo. Sem ele, o site continua completo.
- Acessibilidade: link para pular ao conteúdo, navegação por teclado, suporte a leitores de tela e respeito à preferência de reduzir movimento.
- Formulário de contato: a pessoa escolhe o assunto em uma porta, a ponta do cabo encaixa nela e a mensagem chega por e-mail, com o Resend.
- Currículo em PDF para baixar e e-mail com botão de copiar.
- Prévia com foto quando o link é compartilhado no WhatsApp ou no LinkedIn.

## Como rodar

Requisitos: Node.js 22.12 ou mais recente.

```sh
npm ci
npm run dev
```

Para gerar e testar a versão de produção:

```sh
npm run build
npm run preview
```

O `build` já roda a checagem de tipos do TypeScript antes de gerar os arquivos em `dist/`.

## Formulário de contato

A página envia os campos para `api/contact.ts`, uma função da Vercel. Ela confere os dados, descarta robôs e chama a API do Resend, para a chave nunca chegar ao navegador. Responder ao e-mail recebido vai direto para quem escreveu.

O visual do e-mail fica em `api/_contactEmail.ts`: o mesmo bloco de portas do site, com o cabo no assunto escolhido, feito só com o que o Gmail aceita.

Variáveis de ambiente, no projeto da Vercel:

- `RESEND_API_KEY`: chave do Resend com permissão só de envio.
- `CONTACT_EMAIL` (opcional): quem recebe as mensagens. Sem um domínio verificado, o Resend só entrega no e-mail dono da conta.

O `npm run dev` não roda a função, então o envio só funciona na prévia ou no site publicado.

## Onde fica o conteúdo

Os textos do site estão em `src/content/profile.ts`:

- **Projetos:** cada item do array `projects` vira uma tela. A ordem do array é a ordem da página, e o cabo encontra a tela nova sozinho. As capturas ficam em `public/images/projects/`, em 16:9, e usam sempre dados fictícios.
- **Ferramentas:** cada item de `toolGroups` é uma porta do painel, e `toolUses` diz quais foram usadas em cada projeto.
- **Experiência e formação:** cada item de `timeline` ganha uma presilha no cabo.
- **Contato:** cada item de `contactTopics` é uma porta do formulário.

O título fica em `src/components/Hero.tsx`. As letras dele em 3D vêm de `src/scene/letters.json`, que guarda só o contorno das letras usadas. Se o título mudar, é preciso incluir as novas. Enquanto faltar alguma, o site abre sem o 3D.

## Como funciona a cena 3D

A página é HTML comum. A cena procura os elementos marcados com `data-scene`, mede onde eles estão e desenha por cima só o que tem volume. Quando a página muda de tamanho, ela mede tudo de novo. Se nada se mexe, nada é desenhado.

Para abrir rápido, a cena aparece assim que o topo da página fica pronto, e o resto termina enquanto o cabo entra. Até lá, o título já aparece em relevo, feito só com CSS. As peças também usam todas o mesmo tipo de material, porque a placa de vídeo demora para preparar cada um.

O reflexo que brilha no cabo e nas letras já vem calculado, em `src/scene/studio.json`. Para mudar as luzes, edite `scripts/studio.mjs` e rode `npm run studio`.

## Estrutura

```text
api/
  contact.ts            recebe o formulário e envia o e-mail
  _contactEmail.ts      visual do e-mail
public/
  curriculo-joao-furtado.pdf
  og-image.jpg          imagem da prévia de link
  images/
scripts/studio.mjs      calcula o reflexo do estúdio de luz
src/
  components/           seções da página e Scene, que decide se o 3D entra
  content/profile.ts    textos e dados do site
  scene/                cena 3D
    index.ts            carrega, anima e desenha
    build.ts            monta as peças a partir da página
    routes.ts           por onde o cabo passa
    contactBlock.ts     portas do contato e a ponta do cabo
    stage.ts            câmera, luz e renderizador
    softShadows.ts      sombra que amolece com a distância
    studio.ts           reflexo do estúdio de luz
  App.tsx
  styles.css            cores, fonte e medidas
vercel.json             por quanto tempo o navegador guarda os arquivos
```

A fonte Mona Sans é servida localmente pelo pacote Fontsource.

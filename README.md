# Leonardo Schwedler · Portfólio

Portfólio em forma de Terminal do macOS, feito com Angular 22 e three.js.

## Rodar

```bash
npm install
```

```bash
npm start
```

Abra http://localhost:4200.

## Build de produção

```bash
npm run build
```

Os arquivos ficam em `dist/leonardo-portfolio/browser`, prontos para qualquer hospedagem estática
(Vercel, Netlify, GitHub Pages, S3 + CloudFront).

## Editar o conteúdo

Tudo o que aparece no terminal está em `src/app/core/profile.data.ts`.

## leo-agent

O comando `leo-ia` responde com respostas prontas, escolhidas por palavras-chave. Para ajustar ou criar respostas,
edite `ANSWERS` em `src/app/core/profile.data.ts`.

# valajs — landing page

A short, bilingual (EN/FR) landing page for the [valajs](https://www.npmjs.com/package/valajs)
npm package, built on [NukeJS](https://nukejs.com) + Tailwind v4 + shadcn/ui.

- White background, signal-green accent, animated bar-waveform hero
- A scripted "listen → think → speak → interrupt" chat/voice demo
  (`app/components/ChatDemo.tsx`) that stands in for the real STT/LLM/TTS
  pipeline without shipping a Whisper/WebLLM/Kokoro download on the landing
  page itself
- English at `/`, French at `/fr` (see `app/locales/`)

## Getting started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Project structure

```
app/
├── pages/
│   ├── layout.tsx          # fonts, favicon, global stylesheet
│   ├── index.tsx           # default locale (en) → "/"
│   └── [locale]/index.tsx  # other locales → "/fr"
├── components/
│   ├── Landing.tsx          # page composition: nav, hero, demo, features, install
│   ├── Waveform.tsx         # seeded, SSR-safe animated bar waveform
│   ├── ChatDemo.tsx         # scripted listen/think/speak/interrupt demo
│   ├── InstallCommand.tsx   # copy-to-clipboard "npm i valajs"
│   ├── LangSwitcher.tsx     # EN/FR toggle
│   └── ui/button.tsx        # shadcn Button
├── lib/
│   ├── utils.ts              # shadcn cn() helper
│   └── useI18n.ts            # locale-aware translations hook
├── locales/
│   ├── en.json                # source of truth — edit hero/demo/feature copy here
│   └── fr.json                # must match en.json's shape exactly (TS enforces this)
└── public/
    ├── favicon.ico, robots.txt, llms.txt
```

`middleware.ts` handles locale canonicalization (redirects `/en` → `/`) and
404s for unknown routes — see comments in that file for details.

## Editing copy

All page copy lives in `app/locales/en.json` / `fr.json`. The chat demo's
scripted question/reply is under `demo.script`. TypeScript will fail the
build if `fr.json` doesn't match `en.json`'s shape exactly.

## Deploying

```bash
npm run build              # plain Node — outputs dist/, run with `npm start`
npm run build:vercel       # Vercel build (.vercel/output + vercel.json)
npm run build:cloudflare   # Cloudflare build (.cloudflare/output + wrangler.toml)
```

## License

MIT

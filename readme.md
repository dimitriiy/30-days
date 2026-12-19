This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Закрытая страница курса речи

Страница: `/speech`. Вход использует тот же `FREE_PASSWORD`, что и страница Telegram-прокси (`/free`). Сессия подписывается через существующий `AUTH_SECRET` (не менее 32 символов) и запоминается на 30 дней. Эти переменные задаются в серверном окружении или локальном `.env.local`, не в Git. На продакшене используйте HTTPS.

Положите сжатые файлы в `.private/speech/` от корня запущенного приложения:

- `2026-12-03.mp4` — выступление про регби.
- `2026-12-15.mp4` — выступление про приём убеждения.

Если файлы хранятся вне каталога приложения, укажите абсолютный путь к папке в `SPEECH_COURSE_VIDEO_DIR`. У процесса сайта должны быть права на чтение. Не выкладывайте видео в `public/`: плееры получают записи через защищённые маршруты с поддержкой перемотки.

Проверка раздачи: `node --import tsx --test app/speech/video/route.test.ts`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# Changes

Added a working paste-and-generate timeline MVP for `brain-thread-recall`.

## What changed

- Added a Next.js App Router scaffold so the product can run locally.
- Added a paste input UI where users can paste an email or chat thread.
- Added local parsing logic that extracts likely sender, timestamp, and message content.
- Added a chronological timeline UI that sorts parsed messages by timestamp when possible.
- Updated the README with setup instructions, environment variables, and an architecture diagram.

## Main files

- `app/page.tsx` - main page and product shell.
- `components/thread-input.tsx` - client-side paste form and sample input helper.
- `components/timeline.tsx` - chronological message timeline renderer.
- `lib/parse-thread.ts` - parser for common email/chat transcript formats.

## How to run

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

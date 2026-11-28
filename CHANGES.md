# Changes

## Added copyable timeline export

- Added markdown and plain text export helpers in `lib/parse-thread.ts`.
- Updated `components/timeline.tsx` with **Copy Markdown** and **Copy Plain Text** buttons.
- Updated `app/page.tsx` to pass parsed timeline items into the timeline component.

## How to use

1. Run the app as usual:

   ```bash
   npm install
   npm run dev
   ```

2. Paste a thread and click **Generate timeline**.
3. Use **Copy Markdown** for notes/docs or **Copy Plain Text** for emails and lightweight sharing.

The export is generated locally in the browser and uses the already-parsed timeline data; no API or external service is required.

# brain-thread-recall

A tiny writing assistant that turns a pasted email or chat thread into a clean, chronological timeline of who said what and when. It helps people quickly understand messy conversations without scrolling through walls of text.

## MVP feature

Paste an email or chat conversation into the web page and click **Generate timeline**. The app parses the text locally in your browser and displays a chronological timeline with:

- Sender
- Timestamp, when one can be detected
- Message content

No account, database, or external API is required for this first workflow.

## Architecture

```mermaid
flowchart TD
    U[User] -->|Pastes email or chat thread| P[Next.js page]
    P --> I[ThreadInput component]
    I -->|Raw thread text| Parser[lib/parse-thread.ts]
    Parser -->|Parsed timeline items| T[Timeline component]
    T -->|Chronological messages| U
```

## Tech stack

- Next.js App Router
- React
- TypeScript
- Local, deterministic parsing in the browser

## Run locally

Requirements:

- Node.js 18+
- npm

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment variables

This MVP does not require any environment variables.

Copy `.env.example` if you want a local env file for future settings:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_NAME` | No | Optional display name for the app. Defaults to `brain-thread-recall`. |

## Input formats supported

The parser supports common lightweight formats, including:

```text
From: Alex Rivera <alex@example.com>
Date: Mon, Jan 15, 2024 at 9:12 AM
Can we move the kickoff to Thursday?
```

```text
[2024-01-15 09:18] Priya: Thursday works for me.
```

```text
Jan 15, 2024, 9:24 AM - Morgan Lee: I'll update the invite.
```

If a timestamp is missing, the message is still shown and kept near its original pasted order.

"use client";

import { FormEvent, useState } from "react";

type ThreadInputProps = {
  onGenerate: (rawThread: string) => void;
  status: string;
};

const sampleThread = `From: Alex Rivera <alex@example.com>
Date: Mon, Jan 15, 2024 at 9:12 AM
Can we move the product kickoff to Thursday? I have a customer call during the current slot.

[2024-01-15 09:18] Priya Shah: Thursday works for me. Morning is better than afternoon.

Jan 15, 2024, 9:24 AM - Morgan Lee: I'll update the invite for Thursday at 10 AM and add the customer notes to the agenda.

From: Alex Rivera
Date: Mon, Jan 15, 2024 at 9:31 AM
Perfect, thanks. Please include the design review link too.`;

export function ThreadInput({ onGenerate, status }: ThreadInputProps) {
  const [rawThread, setRawThread] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onGenerate(rawThread);
  }

  function loadSample() {
    setRawThread(sampleThread);
    onGenerate(sampleThread);
  }

  return (
    <article className="card">
      <div className="card-header">
        <h2>Paste thread</h2>
        <p>Email headers, Slack-style lines, WhatsApp exports, and simple “Name: message” lines all work.</p>
      </div>

      <form className="input-form" onSubmit={handleSubmit}>
        <label htmlFor="thread-text" className="sr-only">
          Email or chat thread
        </label>
        <textarea
          id="thread-text"
          value={rawThread}
          onChange={(event) => setRawThread(event.target.value)}
          placeholder="Paste an email or chat thread here..."
        />

        <div className="actions">
          <button className="btn btn-primary" type="submit">
            Generate timeline
          </button>
          <button className="btn btn-secondary" type="button" onClick={loadSample}>
            Try sample
          </button>
          <span className="status" role="status" aria-live="polite">
            {status}
          </span>
        </div>
      </form>
    </article>
  );
}

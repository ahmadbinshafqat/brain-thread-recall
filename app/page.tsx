"use client";

import { useMemo, useState } from "react";
import { ThreadInput } from "@/components/thread-input";
import { Timeline } from "@/components/timeline";
import { TimelineItem, parseThread } from "@/lib/parse-thread";

const sampleThread = `From: Alex Rivera <alex@example.com>
Date: Mon, Jan 15, 2024 at 9:12 AM
Can we move the kickoff to Thursday?

[2024-01-15 09:18] Priya: Thursday works for me.

Jan 15, 2024, 9:24 AM - Morgan Lee: I'll update the invite.`;

export default function Home() {
  const [threadText, setThreadText] = useState(sampleThread);
  const [timelineItems, setTimelineItems] = useState<TimelineItem[]>([]);
  const [hasGenerated, setHasGenerated] = useState(false);

  const canGenerate = useMemo(() => threadText.trim().length > 0, [threadText]);

  function handleGenerateTimeline() {
    setTimelineItems(parseThread(threadText));
    setHasGenerated(true);
  }

  function handleClear() {
    setThreadText("");
    setTimelineItems([]);
    setHasGenerated(false);
  }

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">Local-first thread recall</p>
        <h1>Turn messy conversations into a copyable timeline.</h1>
        <p className="hero-copy">
          Paste an email or chat thread, generate a chronological view, then copy the result as clean markdown or plain text
          for notes, docs, and follow-up emails.
        </p>
      </section>

      <div className="workspace">
        <section className="input-card">
          <div className="section-heading">
            <h2>Thread input</h2>
            <p>Everything is parsed locally in your browser.</p>
          </div>

          <ThreadInput value={threadText} onChange={setThreadText} />

          <div className="button-row">
            <button className="primary-button" type="button" onClick={handleGenerateTimeline} disabled={!canGenerate}>
              Generate timeline
            </button>
            <button className="ghost-button" type="button" onClick={handleClear}>
              Clear
            </button>
          </div>

          {hasGenerated && timelineItems.length === 0 ? (
            <p className="helper-message" role="status">
              No messages were detected. Try adding sender names, timestamps, or email-style From/Date headers.
            </p>
          ) : null}
        </section>

        <Timeline items={timelineItems} />
      </div>
    </main>
  );
}

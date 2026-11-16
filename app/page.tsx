"use client";

import { useMemo, useState } from "react";
import { ThreadInput } from "@/components/thread-input";
import { Timeline } from "@/components/timeline";
import { parseThread, type TimelineItem } from "@/lib/parse-thread";

export default function Home() {
  const [items, setItems] = useState<TimelineItem[]>([]);
  const [lastParsedText, setLastParsedText] = useState("");

  const status = useMemo(() => {
    if (!lastParsedText.trim()) return "Paste a thread to begin.";
    if (items.length === 0) return "No messages detected yet. Try including sender names or timestamps.";
    return `${items.length} message${items.length === 1 ? "" : "s"} detected and ordered.`;
  }, [items.length, lastParsedText]);

  function handleGenerate(rawThread: string) {
    setLastParsedText(rawThread);
    setItems(parseThread(rawThread));
  }

  return (
    <main className="page">
      <section className="hero" aria-labelledby="page-title">
        <p className="eyebrow">brain-thread-recall</p>
        <h1 id="page-title">Turn messy threads into a clear timeline.</h1>
        <p>
          Paste an email chain or chat transcript and instantly see who said what, when. The first workflow runs locally in your browser, so you can try it without setup beyond opening the app.
        </p>
      </section>

      <section className="workspace" aria-label="Thread timeline generator">
        <ThreadInput onGenerate={handleGenerate} status={status} />
        <Timeline items={items} />
      </section>
    </main>
  );
}

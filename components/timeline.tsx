"use client";

import { useState } from "react";
import { TimelineItem, timelineToMarkdown, timelineToPlainText } from "@/lib/parse-thread";

type TimelineProps = {
  items: TimelineItem[];
};

type CopyStatus = "idle" | "copied" | "error";

async function copyTextToClipboard(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "true");
  textarea.style.position = "fixed";
  textarea.style.left = "-9999px";
  textarea.style.top = "-9999px";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  const copied = document.execCommand("copy");
  document.body.removeChild(textarea);

  if (!copied) {
    throw new Error("Copy command failed");
  }
}

export function Timeline({ items }: TimelineProps) {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const [copiedFormat, setCopiedFormat] = useState<"markdown" | "plain" | null>(null);

  const hasItems = items.length > 0;

  async function handleCopy(format: "markdown" | "plain") {
    const exportText = format === "markdown" ? timelineToMarkdown(items) : timelineToPlainText(items);

    try {
      await copyTextToClipboard(exportText);
      setCopiedFormat(format);
      setCopyStatus("copied");
      window.setTimeout(() => {
        setCopyStatus("idle");
        setCopiedFormat(null);
      }, 2200);
    } catch {
      setCopiedFormat(format);
      setCopyStatus("error");
    }
  }

  if (!hasItems) {
    return (
      <section className="timeline-card" aria-live="polite">
        <div className="timeline-empty">
          <h2>Timeline</h2>
          <p>Paste a thread and generate a timeline to see chronological messages here.</p>
        </div>
      </section>
    );
  }

  return (
    <section className="timeline-card" aria-live="polite">
      <div className="timeline-header">
        <div>
          <h2>Timeline</h2>
          <p>
            {items.length} {items.length === 1 ? "message" : "messages"} detected
          </p>
        </div>
        <div className="timeline-actions" aria-label="Timeline export actions">
          <button className="secondary-button" type="button" onClick={() => handleCopy("markdown")}>
            Copy Markdown
          </button>
          <button className="secondary-button" type="button" onClick={() => handleCopy("plain")}>
            Copy Plain Text
          </button>
        </div>
      </div>

      {copyStatus !== "idle" ? (
        <p className={copyStatus === "copied" ? "copy-status success" : "copy-status error"} role="status">
          {copyStatus === "copied"
            ? `Copied ${copiedFormat === "markdown" ? "markdown" : "plain text"} timeline to clipboard.`
            : "Could not copy automatically. Please check your browser clipboard permissions."}
        </p>
      ) : null}

      <ol className="timeline-list">
        {items.map((item) => (
          <li className="timeline-item" key={item.id}>
            <div className="timeline-marker" aria-hidden="true" />
            <article>
              <header>
                <h3>{item.sender}</h3>
                {item.timestamp ? <time>{item.timestamp}</time> : <span className="timestamp-missing">No timestamp detected</span>}
              </header>
              <p>{item.content}</p>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}

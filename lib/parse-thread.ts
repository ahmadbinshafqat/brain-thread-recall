export type TimelineItem = {
  id: string;
  sender: string;
  displayTimestamp: string;
  isoTimestamp: string | null;
  content: string;
  originalIndex: number;
};

type DraftItem = Omit<TimelineItem, "id">;

const monthNames = "Jan|January|Feb|February|Mar|March|Apr|April|May|June|Jun|Jul|July|Aug|August|Sep|Sept|September|Oct|October|Nov|November|Dec|December";

const chatPatterns: RegExp[] = [
  /^\[(?<timestamp>\d{4}-\d{1,2}-\d{1,2}[ T,]+\d{1,2}:\d{2}(?:\s?[AP]M)?)\]\s*(?<sender>[^:]{1,80}):\s*(?<content>.*)$/i,
  /^(?<timestamp>\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}(?:\s?[AP]M)?)\s+-\s+(?<sender>[^:]{1,80}):\s*(?<content>.*)$/i,
  new RegExp(`^(?<timestamp>(?:${monthNames})\\s+\\d{1,2},?\\s+\\d{4},?\\s+\\d{1,2}:\\d{2}(?:\\s?[AP]M)?)\\s+-\\s+(?<sender>[^:]{1,80}):\\s*(?<content>.*)$`, "i"),
  /^(?<timestamp>\d{4}-\d{1,2}-\d{1,2}\s+\d{1,2}:\d{2})\s+(?<sender>[^:]{1,80}):\s*(?<content>.*)$/i,
];

const timestampOnlyPatterns: RegExp[] = [
  /^Date:\s*(?<timestamp>.+)$/i,
  /^Sent:\s*(?<timestamp>.+)$/i,
  new RegExp(`^(?<timestamp>(?:${monthNames})\\s+\\d{1,2},?\\s+\\d{4}(?:,?\\s+at)?\\s+\\d{1,2}:\\d{2}(?:\\s?[AP]M)?)$`, "i"),
  /^(?<timestamp>\d{4}-\d{1,2}-\d{1,2}[ T,]+\d{1,2}:\d{2}(?:\s?[AP]M)?)$/i,
];

function normalizeSender(sender: string | undefined): string {
  if (!sender) return "Unknown sender";
  return sender
    .replace(/^From:\s*/i, "")
    .replace(/<[^>]+>/g, "")
    .replace(/^[-–—\s]+/, "")
    .trim() || "Unknown sender";
}

function parseTimestamp(value: string | undefined): { displayTimestamp: string; isoTimestamp: string | null; epoch: number | null } {
  const displayTimestamp = (value || "").replace(/\bat\b/i, "").replace(/\s+/g, " ").trim();
  if (!displayTimestamp) return { displayTimestamp: "", isoTimestamp: null, epoch: null };

  const normalized = displayTimestamp.replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun),?\s+/i, "");
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return { displayTimestamp, isoTimestamp: null, epoch: null };
  }

  return { displayTimestamp, isoTimestamp: parsed.toISOString(), epoch: parsed.getTime() };
}

function pushDraft(drafts: DraftItem[], draft: DraftItem | null) {
  if (!draft) return;
  const content = draft.content.trim();
  if (!content) return;
  drafts.push({ ...draft, content });
}

export function parseThread(rawThread: string): TimelineItem[] {
  const lines = rawThread.replace(/\r\n/g, "\n").split("\n");
  const drafts: DraftItem[] = [];
  let current: DraftItem | null = null;
  let pendingSender = "";
  let pendingTimestamp = "";
  let index = 0;

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      if (current) current.content += "\n";
      continue;
    }

    const fromMatch = line.match(/^From:\s*(?<sender>.+)$/i);
    if (fromMatch?.groups?.sender) {
      pushDraft(drafts, current);
      current = null;
      pendingSender = normalizeSender(fromMatch.groups.sender);
      pendingTimestamp = "";
      continue;
    }

    const timestampMatch = timestampOnlyPatterns.map((pattern) => line.match(pattern)).find(Boolean);
    if (timestampMatch?.groups?.timestamp) {
      if (current && !current.displayTimestamp) {
        const parsed = parseTimestamp(timestampMatch.groups.timestamp);
        current.displayTimestamp = parsed.displayTimestamp;
        current.isoTimestamp = parsed.isoTimestamp;
      } else {
        pendingTimestamp = timestampMatch.groups.timestamp;
      }
      continue;
    }

    const chatMatch = chatPatterns.map((pattern) => line.match(pattern)).find(Boolean);
    if (chatMatch?.groups) {
      pushDraft(drafts, current);
      const parsed = parseTimestamp(chatMatch.groups.timestamp);
      current = {
        sender: normalizeSender(chatMatch.groups.sender),
        displayTimestamp: parsed.displayTimestamp,
        isoTimestamp: parsed.isoTimestamp,
        content: chatMatch.groups.content || "",
        originalIndex: index++,
      };
      continue;
    }

    const simpleSpeakerMatch = line.match(/^(?<sender>[A-Z][\w .'-]{1,60}):\s*(?<content>.+)$/);
    if (simpleSpeakerMatch?.groups) {
      pushDraft(drafts, current);
      const parsed = parseTimestamp(pendingTimestamp);
      current = {
        sender: normalizeSender(simpleSpeakerMatch.groups.sender),
        displayTimestamp: parsed.displayTimestamp,
        isoTimestamp: parsed.isoTimestamp,
        content: simpleSpeakerMatch.groups.content,
        originalIndex: index++,
      };
      pendingSender = "";
      pendingTimestamp = "";
      continue;
    }

    if (!current) {
      const parsed = parseTimestamp(pendingTimestamp);
      current = {
        sender: pendingSender || "Unknown sender",
        displayTimestamp: parsed.displayTimestamp,
        isoTimestamp: parsed.isoTimestamp,
        content: line,
        originalIndex: index++,
      };
      pendingSender = "";
      pendingTimestamp = "";
    } else {
      current.content += `${current.content.endsWith("\n") ? "" : "\n"}${line}`;
    }
  }

  pushDraft(drafts, current);

  return drafts
    .map((draft, itemIndex) => ({ ...draft, id: `${draft.originalIndex}-${itemIndex}` }))
    .sort((a, b) => {
      const aTime = a.isoTimestamp ? new Date(a.isoTimestamp).getTime() : null;
      const bTime = b.isoTimestamp ? new Date(b.isoTimestamp).getTime() : null;

      if (aTime !== null && bTime !== null && aTime !== bTime) return aTime - bTime;
      if (aTime !== null && bTime === null) return -1;
      if (aTime === null && bTime !== null) return 1;
      return a.originalIndex - b.originalIndex;
    });
}

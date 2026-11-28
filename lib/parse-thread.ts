export type TimelineItem = {
  id: string;
  sender: string;
  timestamp?: string;
  content: string;
  order: number;
};

type DraftItem = Omit<TimelineItem, "id" | "order">;

const emailFromPattern = /^From:\s*(.+)$/i;
const emailDatePattern = /^Date:\s*(.+)$/i;
const bracketChatPattern = /^\[([^\]]+)\]\s*([^:]+):\s*(.*)$/;
const dashChatPattern = /^([A-Z][a-z]{2,9}\s+\d{1,2},\s+\d{4},?\s+\d{1,2}:\d{2}\s*(?:AM|PM)?)\s*-\s*([^:]+):\s*(.*)$/i;
const isoChatPattern = /^(\d{4}-\d{2}-\d{2}\s+\d{1,2}:\d{2})\s+([^:]+):\s*(.*)$/;
const simpleSpeakerPattern = /^([^:\n]{2,60}):\s*(.+)$/;

function normalizeSender(sender: string): string {
  return sender
    .replace(/<[^>]+>/g, "")
    .replace(/^['\"]|['\"]$/g, "")
    .trim();
}

function createItem(draft: DraftItem, order: number): TimelineItem {
  return {
    id: `timeline-${order}-${draft.sender.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    sender: draft.sender.trim() || "Unknown sender",
    timestamp: draft.timestamp?.trim() || undefined,
    content: draft.content.trim(),
    order,
  };
}

function looksLikeNewMessage(line: string): boolean {
  return (
    emailFromPattern.test(line) ||
    bracketChatPattern.test(line) ||
    dashChatPattern.test(line) ||
    isoChatPattern.test(line)
  );
}

function parseEmailStyleBlock(lines: string[], startIndex: number): { item: DraftItem; nextIndex: number } | null {
  const fromMatch = lines[startIndex].match(emailFromPattern);
  if (!fromMatch) return null;

  let sender = normalizeSender(fromMatch[1]);
  let timestamp: string | undefined;
  const contentLines: string[] = [];
  let index = startIndex + 1;

  while (index < lines.length) {
    const line = lines[index];
    const dateMatch = line.match(emailDatePattern);

    if (dateMatch && !timestamp && contentLines.length === 0) {
      timestamp = dateMatch[1].trim();
      index += 1;
      continue;
    }

    if (looksLikeNewMessage(line) && contentLines.some((contentLine) => contentLine.trim().length > 0)) {
      break;
    }

    contentLines.push(line);
    index += 1;
  }

  return {
    item: {
      sender,
      timestamp,
      content: contentLines.join("\n").trim() || "(No message content detected)",
    },
    nextIndex: index,
  };
}

export function parseThread(rawThread: string): TimelineItem[] {
  const lines = rawThread
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd());

  const items: TimelineItem[] = [];
  let fallbackBuffer: string[] = [];
  let order = 0;
  let index = 0;

  function flushFallbackBuffer() {
    const content = fallbackBuffer.join("\n").trim();
    if (content.length > 0) {
      items.push(
        createItem(
          {
            sender: "Unknown sender",
            content,
          },
          order,
        ),
      );
      order += 1;
    }
    fallbackBuffer = [];
  }

  while (index < lines.length) {
    const line = lines[index].trim();

    if (!line) {
      fallbackBuffer.push(lines[index]);
      index += 1;
      continue;
    }

    const emailBlock = parseEmailStyleBlock(lines, index);
    if (emailBlock) {
      flushFallbackBuffer();
      items.push(createItem(emailBlock.item, order));
      order += 1;
      index = emailBlock.nextIndex;
      continue;
    }

    const bracketMatch = line.match(bracketChatPattern);
    if (bracketMatch) {
      flushFallbackBuffer();
      items.push(
        createItem(
          {
            timestamp: bracketMatch[1],
            sender: normalizeSender(bracketMatch[2]),
            content: bracketMatch[3],
          },
          order,
        ),
      );
      order += 1;
      index += 1;
      continue;
    }

    const dashMatch = line.match(dashChatPattern);
    if (dashMatch) {
      flushFallbackBuffer();
      items.push(
        createItem(
          {
            timestamp: dashMatch[1],
            sender: normalizeSender(dashMatch[2]),
            content: dashMatch[3],
          },
          order,
        ),
      );
      order += 1;
      index += 1;
      continue;
    }

    const isoMatch = line.match(isoChatPattern);
    if (isoMatch) {
      flushFallbackBuffer();
      items.push(
        createItem(
          {
            timestamp: isoMatch[1],
            sender: normalizeSender(isoMatch[2]),
            content: isoMatch[3],
          },
          order,
        ),
      );
      order += 1;
      index += 1;
      continue;
    }

    const simpleSpeakerMatch = line.match(simpleSpeakerPattern);
    if (simpleSpeakerMatch) {
      flushFallbackBuffer();
      items.push(
        createItem(
          {
            sender: normalizeSender(simpleSpeakerMatch[1]),
            content: simpleSpeakerMatch[2],
          },
          order,
        ),
      );
      order += 1;
      index += 1;
      continue;
    }

    fallbackBuffer.push(lines[index]);
    index += 1;
  }

  flushFallbackBuffer();

  return items.sort((a, b) => {
    const aTime = a.timestamp ? Date.parse(a.timestamp) : Number.NaN;
    const bTime = b.timestamp ? Date.parse(b.timestamp) : Number.NaN;

    if (Number.isNaN(aTime) || Number.isNaN(bTime)) {
      return a.order - b.order;
    }

    return aTime - bTime;
  });
}

function cleanExportText(value: string): string {
  return value
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

function formatHeading(item: TimelineItem): string {
  return item.timestamp ? `${item.timestamp} — ${item.sender}` : item.sender;
}

export function timelineToMarkdown(items: TimelineItem[]): string {
  if (items.length === 0) {
    return "";
  }

  return items
    .map((item) => {
      const content = cleanExportText(item.content);
      return `## ${formatHeading(item)}\n\n${content}`;
    })
    .join("\n\n");
}

export function timelineToPlainText(items: TimelineItem[]): string {
  if (items.length === 0) {
    return "";
  }

  return items
    .map((item) => {
      const content = cleanExportText(item.content);
      return `${formatHeading(item)}\n${content}`;
    })
    .join("\n\n---\n\n");
}

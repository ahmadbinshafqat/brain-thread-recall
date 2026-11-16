import type { TimelineItem } from "@/lib/parse-thread";

type TimelineProps = {
  items: TimelineItem[];
};

export function Timeline({ items }: TimelineProps) {
  return (
    <article className="card">
      <div className="card-header">
        <h2>Timeline</h2>
        <p>Messages are sorted by detected timestamps. Undated messages stay in pasted order.</p>
      </div>

      <div className="timeline-wrap">
        {items.length === 0 ? (
          <div className="empty">
            <p>Your generated timeline will appear here.</p>
          </div>
        ) : (
          <ol className="timeline">
            {items.map((item) => (
              <li className="timeline-item" key={item.id}>
                <div className="item-meta">
                  <span className="sender">{item.sender}</span>
                  <time className="time" dateTime={item.isoTimestamp ?? undefined}>
                    {item.displayTimestamp || "No timestamp detected"}
                  </time>
                </div>
                <p className="content">{item.content}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </article>
  );
}

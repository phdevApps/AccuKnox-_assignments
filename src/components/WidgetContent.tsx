import type { Segment, Widget } from '../types';
import { NoDataIcon } from './Icons';
import styles from './WidgetContent.module.css';

export function WidgetContent({ widget }: { widget: Widget }) {
  switch (widget.type) {
    case 'donut':
      return (
        <div className={styles.donut}>
          <DonutChart segments={widget.segments} total={widget.total} />
          <Legend segments={widget.segments} />
        </div>
      );
    case 'bar':
      return (
        <div className={styles.bar}>
          <p>
            <strong>{widget.total}</strong> {widget.unit}
          </p>
          <div className={styles.track} aria-hidden="true">
            {widget.segments
              .filter((segment) => segment.value > 0)
              .map(({ label, value, color }) => (
                <span key={label} style={{ flexGrow: value, background: color }} />
              ))}
          </div>
          <Legend segments={widget.segments} />
        </div>
      );
    case 'text':
      return <p className={styles.text}>{widget.text}</p>;
    case 'empty':
      return (
        <div className={styles.empty}>
          <NoDataIcon />
          No Graph data available!
        </div>
      );
  }
}

/** A ring of circles. Each circle draws only its own part, starting where the one before it ended. */
function DonutChart({ segments, total }: { segments: Segment[]; total: number }) {
  const sum = segments.reduce((result, segment) => result + segment.value, 0);
  // Sizes in percent. Very small parts are drawn a little larger, so that they stay visible.
  const parts = segments
    .filter((segment) => segment.value > 0)
    .map((segment) => ({ ...segment, size: Math.max((segment.value / sum) * 100, 1.2) }));
  const whole = parts.reduce((result, part) => result + part.size, 0);
  const gap = parts.length > 1 ? 0.35 : 0;
  let start = 0;

  return (
    <svg className={styles.ring} viewBox="0 0 170 170" aria-hidden="true">
      {/* Turned and mirrored: the first part starts at the top and runs to the left. */}
      <g transform="translate(85 85) scale(-1 1) rotate(-90)" fill="none" strokeWidth="29">
        {parts.length === 0 && <circle r="70" stroke="#e5e7eb" />}
        {parts.map(({ label, size, color }) => {
          const offset = -start;
          start += size;
          return (
            <circle
              key={label}
              r="70"
              stroke={color}
              pathLength={whole}
              strokeDasharray={`${size - gap} ${whole}`}
              strokeDashoffset={offset}
            />
          );
        })}
      </g>
      <text x="85" y="83" className={styles.total}>
        {total}
      </text>
      <text x="85" y="96">
        Total
      </text>
    </svg>
  );
}

function Legend({ segments }: { segments: Segment[] }) {
  return (
    <ul className={styles.legend}>
      {segments.map(({ label, value, color }) => (
        <li key={label}>
          <span style={{ background: color }} />
          {label} ({value})
        </li>
      ))}
    </ul>
  );
}

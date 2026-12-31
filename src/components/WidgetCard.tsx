import type { WidgetView } from '../store/dashboardSlice';
import { CloseIcon, PlusIcon } from './Icons';
import styles from './WidgetCard.module.css';
import { WidgetContent } from './WidgetContent';

interface Props {
  widget: WidgetView;
  onVisibleChange: (visible: boolean) => void;
}

export function WidgetCard({ widget, onVisibleChange }: Props) {
  const titleId = `widget-${widget.id}`;

  // Only a search shows widgets that are not on the dashboard.
  if (!widget.visible) {
    return (
      <article className={`${styles.card} ${styles.off}`} aria-labelledby={titleId}>
        <h3 id={titleId}>{widget.name}</h3>
        <div className={styles.offer}>
          <p>Not on the dashboard</p>
          <button
            type="button"
            className="button"
            aria-label={`Add ${widget.name} to the dashboard`}
            onClick={() => onVisibleChange(true)}
          >
            <PlusIcon /> Add to dashboard
          </button>
        </div>
      </article>
    );
  }

  return (
    <article className={styles.card} aria-labelledby={titleId}>
      <h3 id={titleId}>{widget.name}</h3>
      <button
        type="button"
        className={styles.remove}
        aria-label={`Remove ${widget.name}`}
        title="Remove widget"
        onClick={() => onVisibleChange(false)}
      >
        <CloseIcon size={16} />
      </button>
      <WidgetContent widget={widget} />
    </article>
  );
}

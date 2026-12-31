import { useRef } from 'react';
import { useAppDispatch } from '../store';
import { visibilityChanged, type CategoryView } from '../store/dashboardSlice';
import styles from './CategorySection.module.css';
import { PlusIcon } from './Icons';
import { WidgetCard } from './WidgetCard';

interface Props {
  category: CategoryView;
  searching: boolean;
  onAddWidget: () => void;
}

export function CategorySection({ category, searching, onAddWidget }: Props) {
  const dispatch = useAppDispatch();
  const heading = useRef<HTMLHeadingElement>(null);
  const headingId = `category-${category.id}`;

  function setVisible(widgetId: string, visible: boolean) {
    dispatch(visibilityChanged({ [widgetId]: visible }));
    // The pressed button is gone now, so keyboard users continue from the heading.
    heading.current?.focus({ preventScroll: true });
  }

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h2 ref={heading} id={headingId} tabIndex={-1}>
        {category.name}
      </h2>
      <div className={styles.grid}>
        {category.widgets.map((widget) => (
          <WidgetCard key={widget.id} widget={widget} onVisibleChange={(visible) => setVisible(widget.id, visible)} />
        ))}
        {!searching && (
          <div className={styles.add}>
            <button
              type="button"
              className="button"
              aria-label={`Add Widget to ${category.name}`}
              onClick={onAddWidget}
            >
              <PlusIcon /> Add Widget
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

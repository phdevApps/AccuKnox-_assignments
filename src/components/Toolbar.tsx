import { useAppDispatch, useAppSelector } from '../store';
import { changesReset, selectCategories, visibilityChanged } from '../store/dashboardSlice';
import type { TimeRange } from '../types';
import { ChevronDownIcon, ClockIcon, MoreIcon, PlusIcon, RefreshIcon } from './Icons';
import styles from './Toolbar.module.css';

const RANGES: Record<TimeRange, string> = {
  '24h': 'Last 24 hours',
  '2d': 'Last 2 days',
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
};

interface Props {
  range: TimeRange;
  onRangeChange: (range: TimeRange) => void;
  onRefresh: () => void;
  onAddWidget: () => void;
}

export function Toolbar({ range, onRangeChange, onRefresh, onAddWidget }: Props) {
  const dispatch = useAppDispatch();
  const { title, status, changes } = useAppSelector((state) => state.dashboard);
  const categories = useAppSelector(selectCategories);

  function showAll() {
    const ids = categories.flatMap((category) => category.widgets.map((widget) => widget.id));
    dispatch(visibilityChanged(Object.fromEntries(ids.map((id) => [id, true]))));
  }

  function reset() {
    const hasOwnWidgets = Object.values(changes.added).some((widgets) => widgets.length > 0);
    if (hasOwnWidgets && !window.confirm('The widgets you created will be deleted. Reset the dashboard?')) return;
    dispatch(changesReset());
  }

  return (
    <div className={styles.toolbar}>
      <h1>{title}</h1>

      <button type="button" className="button" disabled={categories.length === 0} onClick={onAddWidget}>
        Add Widget <PlusIcon />
      </button>

      <button
        type="button"
        className={`button ${styles.icon}`}
        aria-label="Refresh"
        title="Refresh"
        aria-busy={status === 'loading'}
        onClick={onRefresh}
      >
        <RefreshIcon />
      </button>

      <button
        type="button"
        className={`button ${styles.icon} ${styles.more}`}
        aria-label="More options"
        title="More options"
        popoverTarget="more-options"
      >
        <MoreIcon />
      </button>
      <div id="more-options" popover="auto" className={styles.menu}>
        <button type="button" popoverTarget="more-options" popoverTargetAction="hide" onClick={showAll}>
          Show all widgets
        </button>
        <button type="button" popoverTarget="more-options" popoverTargetAction="hide" onClick={reset}>
          Reset to default
        </button>
      </div>

      <label className={styles.range}>
        <ClockIcon />
        <span className="visually-hidden">Time range</span>
        <select value={range} onChange={(event) => onRangeChange(event.target.value as TimeRange)}>
          {Object.entries(RANGES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <ChevronDownIcon />
      </label>
    </div>
  );
}

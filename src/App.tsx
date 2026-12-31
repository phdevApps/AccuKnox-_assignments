import { useEffect, useMemo, useState } from 'react';
import styles from './App.module.css';
import { AddWidgetPanel } from './components/AddWidgetPanel';
import { CategorySection } from './components/CategorySection';
import { Toolbar } from './components/Toolbar';
import { TopBar } from './components/TopBar';
import { useAppDispatch, useAppSelector } from './store';
import { filterCategories, loadDashboard, selectCategories } from './store/dashboardSlice';
import type { TimeRange } from './types';

export default function App() {
  const dispatch = useAppDispatch();
  const status = useAppSelector((state) => state.dashboard.status);
  const categories = useAppSelector(selectCategories);

  const [range, setRange] = useState<TimeRange>('2d');
  const [search, setSearch] = useState('');
  /** The category whose "Add Widget" panel is open. */
  const [panelCategoryId, setPanelCategoryId] = useState<string | null>(null);

  useEffect(() => {
    const request = dispatch(loadDashboard(range));
    return () => request.abort();
  }, [dispatch, range]);

  const shown = useMemo(() => filterCategories(categories, search), [categories, search]);
  const searching = search.trim() !== '';
  const matches = shown.reduce((sum, category) => sum + category.widgets.length, 0);

  return (
    <>
      <TopBar search={search} onSearchChange={setSearch} />

      <main className={styles.page}>
        <Toolbar
          range={range}
          onRangeChange={setRange}
          onRefresh={() => dispatch(loadDashboard(range))}
          onAddWidget={() => setPanelCategoryId(categories[0]?.id ?? null)}
        />

        {status === 'failed' && (
          <p role="alert" className={styles.message}>
            The dashboard could not be loaded. Check your connection and press Refresh.
          </p>
        )}
        {status === 'loading' && categories.length === 0 && <p className={styles.message}>Loading the dashboard…</p>}

        <p role="status" className={searching ? styles.message : 'visually-hidden'}>
          {searching && (matches === 0 ? 'No widget' : matches === 1 ? '1 widget' : `${matches} widgets`)}
          {searching && ` found for “${search.trim()}”`}
        </p>

        {shown.map((category) => (
          <CategorySection
            key={category.id}
            category={category}
            searching={searching}
            onAddWidget={() => setPanelCategoryId(category.id)}
          />
        ))}
      </main>

      {panelCategoryId && (
        <AddWidgetPanel
          categories={categories}
          startCategoryId={panelCategoryId}
          onClose={() => setPanelCategoryId(null)}
        />
      )}
    </>
  );
}

import { createAsyncThunk, createSelector, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import type { Category, DashboardData, TextWidget, TimeRange, Widget } from '../types';
import type { Changes } from './storage';

export interface DashboardState {
  status: 'loading' | 'ready' | 'failed';
  title: string;
  /** The categories exactly as they are in dashboard.json. */
  categories: Category[];
  changes: Changes;
}

export const initialState: DashboardState = {
  status: 'loading',
  title: 'Dashboard',
  categories: [],
  changes: { visibility: {}, added: {} },
};

/** Reads the dashboard. The time range is sent along, as it would be to a real API. */
export const loadDashboard = createAsyncThunk('dashboard/load', async (range: TimeRange, { signal }) => {
  const response = await fetch(`${import.meta.env.BASE_URL}dashboard.json?range=${range}`, { signal });
  if (!response.ok) throw new Error(`dashboard.json answered with ${response.status}`);
  return (await response.json()) as DashboardData;
});

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    widgetAdded: {
      prepare(categoryId: string, name: string, text: string) {
        const widget: TextWidget = { id: nanoid(), type: 'text', name, text };
        return { payload: { categoryId, widget } };
      },
      reducer(state, { payload }: PayloadAction<{ categoryId: string; widget: TextWidget }>) {
        (state.changes.added[payload.categoryId] ??= []).push(payload.widget);
      },
    },
    /** Puts widgets on the dashboard (true) or takes them off (false). */
    visibilityChanged(state, { payload }: PayloadAction<Record<string, boolean>>) {
      Object.assign(state.changes.visibility, payload);
    },
    changesReset(state) {
      state.changes = { visibility: {}, added: {} };
    },
  },
  extraReducers(builder) {
    builder
      .addCase(loadDashboard.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(loadDashboard.fulfilled, (state, { payload }) => {
        state.status = 'ready';
        state.title = payload.title;
        state.categories = payload.categories;
      })
      .addCase(loadDashboard.rejected, (state, { meta }) => {
        // An aborted request was only replaced by a newer one.
        if (!meta.aborted) state.status = 'failed';
      });
  },
});

export const { widgetAdded, visibilityChanged, changesReset } = dashboardSlice.actions;
export default dashboardSlice.reducer;

export type WidgetView = Widget & { visible: boolean };
export type CategoryView = Omit<Category, 'widgets'> & { widgets: WidgetView[] };

interface RootState {
  dashboard: DashboardState;
}

/** The categories from the JSON together with the user's changes. */
export const selectCategories = createSelector(
  [(state: RootState) => state.dashboard.categories, (state: RootState) => state.dashboard.changes],
  (categories, { visibility, added }): CategoryView[] =>
    categories.map((category) => ({
      ...category,
      widgets: [...category.widgets, ...(added[category.id] ?? [])].map((widget) => ({
        ...widget,
        visible: visibility[widget.id] ?? widget.visible ?? true,
      })),
    })),
);

/**
 * What the page shows: normally the widgets that are switched on.
 * A search looks through all widgets, also those that are not on the dashboard.
 */
export function filterCategories(categories: CategoryView[], search: string): CategoryView[] {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return categories.map((category) => ({
      ...category,
      widgets: category.widgets.filter((widget) => widget.visible),
    }));
  }
  return categories
    .map((category) => ({
      ...category,
      widgets: category.widgets.filter((widget) => {
        const content = `${category.name} ${widget.name} ${widget.type === 'text' ? widget.text : ''}`.toLowerCase();
        return words.every((word) => content.includes(word));
      }),
    }))
    .filter((category) => category.widgets.length > 0);
}

/** One part of a chart. */
export interface Segment {
  label: string;
  value: number;
  color: string;
}

interface WidgetBase {
  /** Has to be unique in the whole file. */
  id: string;
  name: string;
  /** false: offered in the "Add Widget" panel, but not on the dashboard at first. */
  visible?: boolean;
}

export interface TextWidget extends WidgetBase {
  type: 'text';
  text: string;
}

export interface DonutWidget extends WidgetBase {
  type: 'donut';
  total: number;
  segments: Segment[];
}

export interface BarWidget extends WidgetBase {
  type: 'bar';
  total: number;
  unit: string;
  segments: Segment[];
}

export interface EmptyWidget extends WidgetBase {
  type: 'empty';
}

export type Widget = TextWidget | DonutWidget | BarWidget | EmptyWidget;

export interface Category {
  id: string;
  name: string;
  /** Short name for the tab in the "Add Widget" panel. */
  tab: string;
  widgets: Widget[];
}

/** The content of public/dashboard.json. */
export interface DashboardData {
  title: string;
  categories: Category[];
}

export type TimeRange = '24h' | '2d' | '7d' | '30d';

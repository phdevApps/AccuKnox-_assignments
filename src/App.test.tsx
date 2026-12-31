import { readFileSync } from 'node:fs';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { expect, test, vi } from 'vitest';
import App from './App';
import { createStore } from './store';
import type { DashboardData } from './types';

const data = JSON.parse(readFileSync('public/dashboard.json', 'utf8')) as DashboardData;

function serve(content: DashboardData) {
  const fetch = vi.fn((_url: string) => Promise.resolve(new Response(JSON.stringify(content))));
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

/** Opens the page the way a visitor does: with a new store and whatever the browser has saved. */
async function openPage(content = data) {
  const fetch = serve(content);
  const page = render(
    <Provider store={createStore()}>
      <App />
    </Provider>,
  );
  await screen.findByRole('heading', { name: content.title, level: 1 });
  return { fetch, ...page };
}

const category = (name: string) => screen.getByRole('region', { name });
const widget = (name: string) => screen.queryByRole('article', { name });
const panel = () => screen.getByRole('dialog', { name: 'Add Widget' });

const addTo = (name: string) => userEvent.click(screen.getByRole('button', { name: `Add Widget to ${name}` }));
const press = (name: string) => userEvent.click(within(panel()).getByRole('button', { name }));

test('builds the categories and widgets from the JSON', async () => {
  await openPage({
    title: 'My Dashboard',
    categories: [
      { id: 'a', name: 'First', tab: 'A', widgets: [{ id: 'one', name: 'One', type: 'text', text: 'Hello' }] },
      { id: 'b', name: 'Second', tab: 'B', widgets: [] },
    ],
  });

  expect(within(category('First')).getByRole('article', { name: 'One' })).toHaveTextContent('Hello');
  expect(within(category('Second')).queryByRole('article')).not.toBeInTheDocument();
});

test('every id in dashboard.json is unique', () => {
  const ids = data.categories.flatMap((item) => [item.id, ...item.widgets.map((entry) => entry.id)]);
  expect(new Set(ids).size).toBe(ids.length);
});

test('adds a new widget with a name and a text to the chosen category', async () => {
  await openPage();
  await addTo('CWPP Dashboard');
  await userEvent.type(within(panel()).getByLabelText('Widget name'), '  My widget ');
  await userEvent.type(within(panel()).getByLabelText('Widget text'), 'Some random text');
  await press('Confirm');

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(within(category('CWPP Dashboard')).getByRole('article', { name: 'My widget' })).toHaveTextContent(
    'Some random text',
  );
});

test('a new widget goes to the category of the open tab', async () => {
  await openPage();
  await addTo('CSPM Executive Dashboard');
  await userEvent.type(within(panel()).getByLabelText('Widget name'), 'Moved');
  await userEvent.type(within(panel()).getByLabelText('Widget text'), 'Text');
  await userEvent.click(within(panel()).getByRole('tab', { name: 'Ticket' }));
  await press('Confirm');

  expect(within(category('Tickets')).getByRole('article', { name: 'Moved' })).toBeInTheDocument();
  expect(within(category('CSPM Executive Dashboard')).queryByRole('article', { name: 'Moved' })).toBeNull();
});

test('a new widget needs a name, a text, and a name that is not taken', async () => {
  await openPage();
  await addTo('CSPM Executive Dashboard');
  const name = within(panel()).getByLabelText('Widget name');
  const text = within(panel()).getByLabelText('Widget text');

  await userEvent.type(text, 'Only a text');
  await press('Confirm');
  expect(name).toHaveAccessibleDescription('Enter a name.');
  expect(name).toHaveFocus();

  await userEvent.type(name, 'cloud accounts');
  await press('Confirm');
  expect(name).toHaveAccessibleDescription(/already has a widget with this name/);

  await userEvent.clear(text);
  await userEvent.type(name, ' 2');
  await press('Confirm');
  expect(name).not.toHaveAccessibleDescription();
  expect(text).toHaveAccessibleDescription('Enter a text.');
  expect(widget('cloud accounts 2')).toBeNull();
});

test('the cross removes a widget, and the panel can bring it back', async () => {
  await openPage();
  await userEvent.click(screen.getByRole('button', { name: 'Remove Cloud Accounts' }));
  expect(widget('Cloud Accounts')).toBeNull();

  await addTo('CSPM Executive Dashboard');
  const box = within(panel()).getByRole('checkbox', { name: 'Cloud Accounts' });
  expect(box).not.toBeChecked();
  await userEvent.click(box);
  await press('Confirm');
  expect(widget('Cloud Accounts')).toBeInTheDocument();
});

test('unchecking a widget in the panel removes it only after Confirm', async () => {
  await openPage();
  await addTo('Registry Scan');
  await userEvent.click(within(panel()).getByRole('checkbox', { name: 'Image Risk Assessment' }));
  await press('Cancel');
  expect(widget('Image Risk Assessment')).toBeInTheDocument();

  await addTo('Registry Scan');
  await userEvent.click(within(panel()).getByRole('checkbox', { name: 'Image Risk Assessment' }));
  await press('Confirm');
  expect(widget('Image Risk Assessment')).toBeNull();
  expect(widget('Image Security Issues')).toBeInTheDocument();
});

test('the search looks through all widgets, also those that are not on the dashboard', async () => {
  await openPage();
  const search = screen.getByRole('searchbox', { name: 'Search all widgets' });

  await userEvent.type(search, 'RISK');
  expect(screen.getAllByRole('article')).toHaveLength(2);
  expect(screen.getByRole('status')).toHaveTextContent('2 widgets found for “RISK”');

  await userEvent.clear(search);
  await userEvent.type(search, 'compliance');
  expect(widget('Compliance by Framework')).toHaveTextContent('Not on the dashboard');
  await userEvent.click(screen.getByRole('button', { name: 'Add Compliance by Framework to the dashboard' }));

  await userEvent.clear(search);
  await userEvent.type(search, 'nothing like this');
  expect(screen.getByRole('status')).toHaveTextContent('No widget found');
  expect(screen.queryByRole('article')).toBeNull();

  await userEvent.clear(search);
  expect(widget('Compliance by Framework')).toHaveTextContent('PCI DSS');
});

test('remembers the changes when the page is opened again', async () => {
  const first = await openPage();
  await userEvent.click(screen.getByRole('button', { name: 'Remove Workload Alerts' }));
  await addTo('Tickets');
  await userEvent.type(within(panel()).getByLabelText('Widget name'), 'Kept');
  await userEvent.type(within(panel()).getByLabelText('Widget text'), 'Text');
  await press('Confirm');
  first.unmount();

  await openPage();
  expect(widget('Workload Alerts')).toBeNull();
  expect(within(category('Tickets')).getByRole('article', { name: 'Kept' })).toBeInTheDocument();
});

test('still opens when the saved changes are broken', async () => {
  localStorage.setItem('cnapp-dashboard', '{not json');
  await openPage();
  expect(widget('Cloud Accounts')).toBeInTheDocument();
});

test('Refresh reads the JSON again and keeps the changes', async () => {
  await openPage();
  await userEvent.click(screen.getByRole('button', { name: 'Remove Cloud Accounts' }));

  const renamed = structuredClone(data);
  renamed.categories[1]!.widgets[0]!.name = 'New name from the server';
  serve(renamed);
  await userEvent.click(screen.getByRole('button', { name: 'Refresh' }));

  expect(await screen.findByRole('article', { name: 'New name from the server' })).toBeInTheDocument();
  expect(widget('Cloud Accounts')).toBeNull();
});

test('sends the chosen time range with the request', async () => {
  const { fetch } = await openPage();
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Time range' }), 'Last 7 days');
  await waitFor(() => expect(fetch.mock.lastCall?.[0]).toContain('range=7d'));
});

test('Reset to default brings back the dashboard from the JSON', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
  await openPage();
  await userEvent.click(screen.getByRole('button', { name: 'Remove Cloud Accounts' }));
  await addTo('Tickets');
  await userEvent.type(within(panel()).getByLabelText('Widget name'), 'Mine');
  await userEvent.type(within(panel()).getByLabelText('Widget text'), 'Text');
  await press('Confirm');

  // The menu is a popover, which jsdom does not open.
  await userEvent.click(screen.getByText('Reset to default'));
  expect(confirm).toHaveBeenCalledOnce();
  expect(widget('Mine')).toBeNull();
  expect(widget('Cloud Accounts')).toBeInTheDocument();
});

test('shows a message when the JSON cannot be loaded', async () => {
  vi.stubGlobal('fetch', () => Promise.resolve(new Response('', { status: 500 })));
  render(
    <Provider store={createStore()}>
      <App />
    </Provider>,
  );
  expect(await screen.findByRole('alert')).toHaveTextContent('could not be loaded');
});

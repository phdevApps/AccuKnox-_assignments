import { useEffect, useRef, useState, type KeyboardEvent, type SubmitEvent } from 'react';
import { useAppDispatch } from '../store';
import { visibilityChanged, widgetAdded, type CategoryView } from '../store/dashboardSlice';
import styles from './AddWidgetPanel.module.css';
import { CloseIcon } from './Icons';

interface Props {
  categories: CategoryView[];
  startCategoryId: string;
  onClose: () => void;
}

/** Nothing changes on the dashboard until the user presses Confirm. */
export function AddWidgetPanel({ categories, startCategoryId, onClose }: Props) {
  const dispatch = useAppDispatch();
  const dialog = useRef<HTMLDialogElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const textField = useRef<HTMLTextAreaElement>(null);

  const [activeId, setActiveId] = useState(startCategoryId);
  /** Only the check boxes the user changed in this panel. */
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [errors, setErrors] = useState<{ name?: string; text?: string }>({});

  const active = categories.find((category) => category.id === activeId) ?? categories[0]!;

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  function moveTab(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    const index = (categories.indexOf(active) + step + categories.length) % categories.length;
    const next = categories[index]!;
    setActiveId(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  }

  function confirm(event: SubmitEvent) {
    event.preventDefault();
    const newName = name.trim();
    const newText = text.trim();

    // The new widget is optional, but it needs both its name and its text.
    if (newName || newText) {
      const nameTaken = active.widgets.some((widget) => widget.name.toLowerCase() === newName.toLowerCase());
      const found = {
        name: !newName
          ? 'Enter a name.'
          : nameTaken
            ? `${active.name} already has a widget with this name.`
            : undefined,
        text: !newText ? 'Enter a text.' : undefined,
      };
      setErrors(found);
      if (found.name) return nameField.current?.focus();
      if (found.text) return textField.current?.focus();
      dispatch(widgetAdded(active.id, newName, newText));
    }

    dispatch(visibilityChanged(checked));
    dialog.current?.close();
  }

  return (
    <dialog ref={dialog} className={styles.panel} aria-labelledby="panel-title" onClose={onClose}>
      <form onSubmit={confirm} noValidate>
        <header className={styles.header}>
          <h2 id="panel-title">Add Widget</h2>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
            <CloseIcon size={22} />
          </button>
        </header>

        <div className={styles.body}>
          <p>Personalise your dashboard by adding the following widget</p>

          <div role="tablist" aria-label="Categories" className={styles.tabs} onKeyDown={moveTab}>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`tab-${category.id}`}
                aria-selected={category === active}
                aria-controls="tab-panel"
                tabIndex={category === active ? 0 : -1}
                onClick={() => setActiveId(category.id)}
              >
                {category.tab}
              </button>
            ))}
          </div>

          <div role="tabpanel" id="tab-panel" aria-labelledby={`tab-${active.id}`} className={styles.content}>
            <ul className={styles.list}>
              {active.widgets.map((widget) => (
                <li key={widget.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked[widget.id] ?? widget.visible}
                      onChange={(event) => setChecked({ ...checked, [widget.id]: event.target.checked })}
                    />
                    {widget.name}
                  </label>
                </li>
              ))}
            </ul>

            <fieldset className={styles.create}>
              <legend>Create a new widget in {active.name}</legend>
              <label htmlFor="new-name">Widget name</label>
              <input
                ref={nameField}
                id="new-name"
                value={name}
                maxLength={80}
                autoComplete="off"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name && 'new-name-error'}
                onChange={(event) => setName(event.target.value)}
              />
              {errors.name && (
                <p id="new-name-error" className={styles.error}>
                  {errors.name}
                </p>
              )}
              <label htmlFor="new-text">Widget text</label>
              <textarea
                ref={textField}
                id="new-text"
                rows={4}
                value={text}
                maxLength={1000}
                aria-invalid={Boolean(errors.text)}
                aria-describedby={errors.text && 'new-text-error'}
                onChange={(event) => setText(event.target.value)}
              />
              {errors.text && (
                <p id="new-text-error" className={styles.error}>
                  {errors.text}
                </p>
              )}
            </fieldset>
          </div>
        </div>

        <footer className={styles.footer}>
          <button type="button" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button type="submit" className={styles.primary}>
            Confirm
          </button>
        </footer>
      </form>
    </dialog>
  );
}

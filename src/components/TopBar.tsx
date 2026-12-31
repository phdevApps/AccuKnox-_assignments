import { ChevronRightIcon, SearchIcon } from './Icons';
import styles from './TopBar.module.css';

interface Props {
  search: string;
  onSearchChange: (search: string) => void;
}

export function TopBar({ search, onSearchChange }: Props) {
  return (
    <header className={styles.bar}>
      <nav aria-label="Breadcrumb">
        <ol className={styles.breadcrumb}>
          <li>Home</li>
          <li aria-hidden="true">
            <ChevronRightIcon />
          </li>
          <li aria-current="page">Dashboard V2</li>
        </ol>
      </nav>

      <label className={styles.search}>
        <SearchIcon />
        <span className="visually-hidden">Search all widgets</span>
        <input
          type="search"
          placeholder="Search widgets..."
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>
    </header>
  );
}

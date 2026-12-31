import type { ReactNode } from 'react';

function Icon({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const PlusIcon = () => (
  <Icon>
    <path d="M12 4v16M4 12h16" />
  </Icon>
);

export const CloseIcon = ({ size }: { size?: number }) => (
  <Icon size={size}>
    <path d="M5 5l14 14M19 5L5 19" />
  </Icon>
);

export const SearchIcon = () => (
  <Icon>
    <circle cx="10" cy="10" r="6.5" />
    <path d="M15 15l6 6" />
  </Icon>
);

export const RefreshIcon = () => (
  <Icon>
    <path d="M20 12a8 8 0 0 1-13.7 5.6M4 12a8 8 0 0 1 13.7-5.6" />
    <path d="M18 2.5v4.2h-4.2M6 21.5v-4.2h4.2" />
  </Icon>
);

export const MoreIcon = () => (
  <Icon>
    <path d="M12 5h.01M12 12h.01M12 19h.01" strokeWidth="3.5" />
  </Icon>
);

export const ChevronDownIcon = () => (
  <Icon>
    <path d="M6 9l6 6 6-6" />
  </Icon>
);

export const ChevronRightIcon = () => (
  <Icon size={14}>
    <path d="M9 5l7 7-7 7" />
  </Icon>
);

export const ClockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="11.5" fill="currentColor" />
    <path d="M12 6v6.5l4 2.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const NoDataIcon = () => (
  <svg width="50" height="50" viewBox="0 0 50 50" fill="none" stroke="#c9ccd1" strokeWidth="1.5" aria-hidden="true">
    <path d="M1.5 35h6v13h-6zM11.5 29.5h6V48h-6zM21.5 23h6v25h-6zM31.5 28h6v20h-6zM41.5 14h6v34h-6z" />
    <path d="M5 24l10-4.5 9.5-8 10 5L45 3" />
  </svg>
);

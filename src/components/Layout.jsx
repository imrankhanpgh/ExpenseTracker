import { Outlet, useLocation } from 'react-router-dom';
import AppHeader from './AppHeader';
import BottomNav from './BottomNav';
import AddExpenseFab from './AddExpenseFab';

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4" />
      <path d="M3 5v14a2 2 0 0 0 2 2h16v-5" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4Z" />
    </svg>
  );
}

function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
      <path d="M22 12A10 10 0 0 0 12 2v10z" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
      <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
      <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true, icon: <HomeIcon /> },
  { to: '/expenses', label: 'Expenses', icon: <ListIcon /> },
  { to: '/reports', label: 'Reports', icon: <ChartIcon /> },
];

export default function Layout() {
  const { pathname } = useLocation();
  const isAddRoute =
    pathname === '/expenses/new' ||
    pathname === '/add' ||
    pathname.startsWith('/expenses/edit/');

  const avatarBadge = (
    <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-label-lg font-bold text-on-primary-fixed ring-2 ring-primary/25">
      I
      <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-primary ring-2 ring-surface" />
    </div>
  );

  const notificationButton = (
    <button
      type="button"
      aria-label="Notifications"
      className="relative flex h-10 w-10 items-center justify-center rounded-full border border-surface-container-high/60 text-on-surface-variant transition-colors hover:bg-surface-container-low"
    >
      <BellIcon />
      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-error ring-2 ring-surface" />
    </button>
  );

  return (
    <div className="min-h-screen overflow-x-clip bg-surface-container-low flex justify-center">
      <div className="relative flex min-h-screen w-full max-w-[430px] flex-col overflow-x-clip bg-background shadow-sm">
        {!isAddRoute ? (
          <AppHeader
            title="Expense Tracker"
            leftSlot={avatarBadge}
            rightSlot={notificationButton}
          />
        ) : null}

        <main className={isAddRoute ? 'flex-1 pb-12' : 'flex-1 px-md pt-lg pb-24'}>
          <Outlet />
        </main>

        {!isAddRoute ? (
          <>
            <AddExpenseFab to="/expenses/new" ariaLabel="Add Expense" />
            <BottomNav items={NAV_ITEMS} ariaLabel="Primary" />
          </>
        ) : null}
      </div>
    </div>
  );
}

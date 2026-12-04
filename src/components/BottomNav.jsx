import { NavLink } from 'react-router-dom';

/**
 * Fixed/sticky bottom navigation bar driven by a `items` prop array.
 */
export default function BottomNav({ items = [], ariaLabel, className = '' }) {
  return (
    <nav
      aria-label={ariaLabel}
      className={`sticky bottom-0 z-30 mx-auto w-full max-w-[430px] border-t border-surface-container-high/60 bg-surface-container-lowest/95 px-sm py-xs backdrop-blur-lg ${className}`}
    >
      <div className="grid grid-flow-col auto-cols-fr gap-xs">
        {items.map(({ to, label, end, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-xs rounded-xl py-sm text-center text-label-sm transition-colors ${
                isActive
                  ? 'bg-primary-fixed/40 font-semibold text-primary'
                  : 'text-secondary hover:bg-surface-container-low hover:text-on-surface'
              }`
            }
          >
            {icon ? <span className="flex items-center justify-center">{icon}</span> : null}
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

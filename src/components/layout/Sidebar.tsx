import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { clsx } from 'clsx';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { NAV_ITEMS } from './navConfig';

/**
 * Navigation rail / drawer for wide screens. Collapsed it is a slim rail of
 * icons; expanded it shows the full logo with the labels beside the icons.
 */
export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={clsx(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r border-r-border bg-surface-raised transition-[width] duration-500 ease-out md:flex',
        collapsed ? 'w-[96px]' : 'w-[280px] '
      )}
    >
      <div className={clsx('flex items-center px-5 pb-4 pt-6', collapsed && 'justify-center px-0')}>
        {collapsed ? <BrandLogo variant="mark" height={44} /> : <BrandLogo height={52} />}
      </div>

      <nav className={clsx('flex-1 space-y-1 px-3 pt-2', collapsed && 'flex flex-col items-center')}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            title={item.label}
            className={({ isActive }) =>
              clsx(
                ' relative flex items-center rounded-full text-sm font-semibold transition-colors duration-300',
                collapsed ? 'h-14 w-14 justify-center' : 'h-14 gap-3 px-5',
                isActive ? 'text-accent' : 'text-ink-muted hover:text-ink'
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span aria-hidden className="absolute inset-0 rounded-full bg-accent-soft" />
                )}
                <item.icon
                  size={22}
                  strokeWidth={isActive ? 2.3 : 1.9}
                  fill={isActive ? 'currentColor' : 'none'}
                  fillOpacity={isActive ? 0.2 : 0}
                  className="relative shrink-0"
                />
                {!collapsed && <span className={clsx('relative text-sm font-semibold leading-snug', isActive && 'font-bold')}>{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <button
        onClick={() => setCollapsed((c) => !c)}
        className={clsx(
          ' m-3 flex h-12 items-center justify-center gap-2 rounded-full text-ink-muted active:rounded-xl',
          collapsed ? 'w-12 self-center' : ''
        )}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        {!collapsed && <span className="text-sm font-semibold">Collapse</span>}
      </button>
    </aside>
  );
}

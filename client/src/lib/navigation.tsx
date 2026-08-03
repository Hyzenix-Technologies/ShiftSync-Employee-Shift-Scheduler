import { createContext, useContext, useEffect, useMemo, useState, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from 'react';

type NavigationState = {
  pathname: string;
  search: string;
  navigate: (to: string, options?: { replace?: boolean }) => void;
};

const NavigationContext = createContext<NavigationState | null>(null);

function currentLocation() {
  return { pathname: window.location.pathname, search: window.location.search };
}

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState(currentLocation);

  useEffect(() => {
    const handlePopState = () => setLocation(currentLocation());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const value = useMemo<NavigationState>(() => ({
    ...location,
    navigate: (to, options) => {
      if (options?.replace) window.history.replaceState({}, '', to);
      else window.history.pushState({}, '', to);
      setLocation(currentLocation());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  }), [location]);

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation() {
  const value = useContext(NavigationContext);
  if (!value) throw new Error('useNavigation must be used within NavigationProvider');
  return value;
}

export function Link({ to, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  const { navigate } = useNavigation();
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handleClick} {...props} />;
}

export function NavLink({ to, end = false, className, children, onClick, ...props }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className'> & {
  to: string;
  end?: boolean;
  className?: string | ((state: { isActive: boolean }) => string);
}) {
  const { pathname, navigate } = useNavigation();
  const isActive = end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
  const resolvedClassName = typeof className === 'function' ? className({ isActive }) : className;
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(to);
  };
  return <a href={to} className={resolvedClassName} aria-current={isActive ? 'page' : undefined} onClick={handleClick} {...props}>{children}</a>;
}

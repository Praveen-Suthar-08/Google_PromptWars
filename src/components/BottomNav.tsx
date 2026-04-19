import { NavLink } from 'react-router-dom';
import { Home, Map as MapIcon, DoorOpen, Bell, User } from 'lucide-react';
import { cn } from '../utils/cn';

export function BottomNav() {
  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/map', icon: MapIcon, label: 'Map' },
    { to: '/gates', icon: DoorOpen, label: 'Gates' },
    { to: '/alerts', icon: Bell, label: 'Alerts' },
    { to: '/profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-zinc-900 border-t border-zinc-800 pb-safe z-40 flex justify-center">
      <div className="flex justify-around items-center h-16 w-full max-w-md md:max-w-lg lg:max-w-xl">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            aria-label={label}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center justify-center w-full h-full gap-1 text-xs font-medium transition-colors",
                isActive ? "text-[#00C853]" : "text-zinc-400 hover:text-zinc-200"
              )
            }
          >
            <Icon size={24} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

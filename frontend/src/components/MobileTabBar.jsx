import { NavLink } from 'react-router-dom';

const TABS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Shop', to: '/category/earrings' },
  { label: 'Search', to: '/search' },
  { label: 'Saved', to: '/wishlist' },
  { label: 'Account', to: '/account' },
];

export default function MobileTabBar() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-bone border-t border-line flex justify-between px-[26px] pt-5 pb-[30px] z-30">
      {TABS.map((tab) => (
        <NavLink
          key={tab.label}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) =>
            `text-[10px] tracking-[0.12em] uppercase ${isActive ? 'text-ink font-semibold' : 'text-muted'}`
          }
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  );
}

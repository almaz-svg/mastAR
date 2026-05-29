import { useLang } from "../../context";
import { TRANSLATIONS } from "../../i18n";
import "./BottomNav.css";

const navItems = [
  {
    key: "home",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
        <polyline points="9 22 9 12 15 12 15 22"/>
      </svg>
    ),
  },
  {
    key: "masters",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
  },
  {
    key: "favorites",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
      </svg>
    ),
  },
  {
    key: "profile",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
  },
];

export default function BottomNav({ currentPage, onNavigate }) {
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang]?.nav || TRANSLATIONS.ru.nav;

  const labels = {
    home: tr.home,
    masters: tr.masters,
    favorites: tr.favorites,
    profile: tr.profile,
  };

  const isActive = (key) =>
    currentPage === key || (key === "masters" && currentPage === "masterProfile");

  return (
    <nav className="bottom-nav">
      {navItems.map(({ key, icon }) => (
        <button
          key={key}
          className={`bottom-nav__item ${isActive(key) ? "bottom-nav__item--active" : ""}`}
          onClick={() => onNavigate(key)}
        >
          <span className="bottom-nav__icon">{icon}</span>
          <span className="bottom-nav__label">{labels[key]}</span>
        </button>
      ))}
    </nav>
  );
}

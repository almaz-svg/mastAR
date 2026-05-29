import { useLang, useTheme } from "../../context";
import { TRANSLATIONS } from "../../i18n";
import "./Navbar.css";

const LANGS = ["kz", "ru", "en"];

export default function Navbar({ currentPage, user, onNavigate, onOpenAuth, onLogout }) {
  const { lang, setLang } = useLang();
  const { theme, setTheme } = useTheme();
  const tr = TRANSLATIONS[lang]?.nav || TRANSLATIONS.ru.nav;

  const links = [
    { page: "home",    label: tr.home },
    { page: "masters", label: tr.masters },
  ];

  const isActive = (page) =>
    currentPage === page || (currentPage === "masterProfile" && page === "masters");

  const nextLang = () => {
    const idx = LANGS.indexOf(lang);
    setLang(LANGS[(idx + 1) % LANGS.length]);
  };

  return (
    <header className="navbar">
      <div className="navbar__inner">

        {/* Logo */}
        <div className="navbar__logo" onClick={() => onNavigate("home")}>
          <svg className="navbar__logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
          </svg>
          <span className="navbar__logo-text">
            Mast<span>AR</span>
          </span>
        </div>

        {/* Nav links */}
        <nav className="navbar__links">
          {links.map((link) => (
            <span
              key={link.page}
              className={`navbar__link ${isActive(link.page) ? "navbar__link--active" : ""}`}
              onClick={() => onNavigate(link.page)}
            >
              {link.label}
            </span>
          ))}
        </nav>

        {/* Actions */}
        <div className="navbar__actions">

          {/* Language toggle */}
          <button className="navbar__icon-btn navbar__lang-btn" onClick={nextLang} title="Change language">
            {lang.toUpperCase()}
          </button>

          {/* Theme toggle */}
          <button
            className="navbar__icon-btn"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            title="Toggle theme"
          >
            {theme === "light" ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/>
                <line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            )}
          </button>

          {user ? (
            <>
              <div className="navbar__user" onClick={() => onNavigate("profile")}>
                <img
                  src={`https://i.pravatar.cc/30?u=${user.email}`}
                  alt={user.name}
                  onError={(e) => {
                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&size=30&background=EBF0FD&color=1A56DB`;
                  }}
                />
                <span className="navbar__user-name">{user.name}</span>
              </div>
              <button className="btn btn--outline btn--sm" onClick={onLogout}>
                {tr.logout}
              </button>
            </>
          ) : (
            <>
              <button className="btn btn--ghost btn--sm" onClick={onOpenAuth}>
                {tr.login}
              </button>
              <button className="btn btn--primary btn--sm" onClick={onOpenAuth}>
                {tr.register}
              </button>
            </>
          )}
        </div>

      </div>
    </header>
  );
}

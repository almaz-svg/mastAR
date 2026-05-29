import { useState } from "react";
import MasterCard from "../../components/MasterCard/MasterCard";
import CategoryIcon from "../../components/CategoryIcon/CategoryIcon";
import Icon from "../../components/Icon/Icon";
import { CATEGORIES, MASTERS } from "../../data";
import { useLang } from "../../context";
import { TRANSLATIONS } from "../../i18n";
import "./HomePage.css";
import MapSection from "../../components/MapSection/MapSection";

export default function HomePage({ onSearch, onCategoryClick, onViewMaster, onOrder }) {
  const [query, setQuery] = useState("");
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang] || TRANSLATIONS.ru;

  const STATS = [
    { number: "2 400+",  label: tr.stats.specialists },
    { number: "18 000+", label: tr.stats.orders },
    { number: "4.85",    label: tr.stats.rating },
    { number: "12",      label: tr.stats.cities },
  ];

  const HOW_IT_WORKS = [
    { step: "01", iconId: "search",    ...tr.howItWorks.step1 },
    { step: "02", iconId: "clipboard", ...tr.howItWorks.step2 },
    { step: "03", iconId: "check",     ...tr.howItWorks.step3 },
  ];

  return (
    <div>

      {/* ─── HERO ─── */}
      <section className="hero">
        <div className="container">
          <div className="hero__content anim-fade-up">

            <div className="hero__pill">
              <span className="hero__pill-dot" />
              <span>{tr.hero.pill}</span>
            </div>

            <h1 className="hero__title">
              {tr.hero.title1}<br />
              <span>{tr.hero.title2}</span>
            </h1>

            <p className="hero__subtitle">
              {tr.hero.subtitle.split("\n").map((line, i) => (
                <span key={i}>{line}{i === 0 && <br />}</span>
              ))}
            </p>

            {/* Search */}
            <div className="hero__search">
              <div className="hero__search-input-wrap">
                <span className="hero__search-icon">
                  <CategoryIcon id="search" size={18} color="rgba(255,255,255,0.6)" />
                </span>
                <input
                  className="hero__search-input"
                  placeholder={tr.hero.placeholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && onSearch(query)}
                />
              </div>
              <button className="hero__search-btn" onClick={() => onSearch(query)}>
                {tr.hero.btn}
              </button>
            </div>

            {/* Quick tags */}
            <div className="hero__tags">
              {tr.hero.tags.map((tag) => (
                <button
                  key={tag}
                  className="hero__tag"
                  onClick={() => { setQuery(tag); onSearch(tag); }}
                >
                  {tag}
                </button>
              ))}
            </div>

          </div>
        </div>
      </section>

      {/* ─── STATS ─── */}
      <div className="stats-strip">
        <div className="container">
          <div className="stats-strip__inner">
            {STATS.map((stat) => (
              <div key={stat.label} className="stat-item">
                <div className="stat-item__number">{stat.number}</div>
                <div className="stat-item__label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── CATEGORIES ─── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">{tr.categories.title}</h2>
            <p className="section-subtitle">{tr.categories.subtitle}</p>
          </div>
          <div className="categories-grid">
            {CATEGORIES.map((cat, i) => (
              <div
                key={cat.id}
                className="category-card anim-fade-up"
                style={{ background: cat.bgColor, animationDelay: `${i * 0.05}s` }}
                onClick={() => onCategoryClick(cat.id)}
              >
                <span className="category-card__icon">
                  <CategoryIcon id={cat.id} size={32} color={cat.textColor} />
                </span>
                <div className="category-card__name" style={{ color: cat.textColor }}>{cat.label}</div>
                <div className="category-card__hint" style={{ color: cat.textColor }}>{tr.categories.find}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── POPULAR MASTERS ─── */}
      <section className="section" style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
        <div className="container">
          <div className="section-header section-header--row">
            <div>
              <h2 className="section-title">{tr.popular.title}</h2>
              <p className="section-subtitle">{tr.popular.subtitle}</p>
            </div>
            <button className="btn btn--outline" onClick={() => onSearch("")}>
              {tr.popular.all}
            </button>
          </div>
          <div className="masters-grid">
            {MASTERS.slice(0, 3).map((master, i) => (
              <div key={master.id} style={{ animationDelay: `${i * 0.1}s` }}>
                <MasterCard master={master} onClick={() => onViewMaster(master)} onOrder={onOrder} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── MAP SECTION ─── */}
      <MapSection lang={lang} />

      {/* ─── HOW IT WORKS ─── */}
      <section className="section" style={{ background: "var(--surface)", borderTop: "1px solid var(--border)" }}>
        <div className="container">
          <div className="section-header" style={{ textAlign: "center" }}>
            <h2 className="section-title">{tr.howItWorks.title}</h2>
            <p className="section-subtitle">{tr.howItWorks.subtitle}</p>
          </div>
          <div className="how-grid">
            {HOW_IT_WORKS.map((item, i) => (
              <div key={item.step} className="how-card anim-fade-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="how-card__step">{item.step}</div>
                <div className="how-card__icon">
                  <CategoryIcon id={item.iconId} size={28} color="var(--accent)" />
                </div>
                <h3 className="how-card__title">{item.title}</h3>
                <p className="how-card__desc">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PAYMENT TRUST BANNER ─── */}
      <section className="payment-trust-section">
        <div className="container">
          <div className="payment-trust-banner anim-fade-up">
            <div className="payment-trust-banner__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="40" height="40">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
            </div>
            <div className="payment-trust-banner__content">
              <h3 className="payment-trust-banner__title">
                {lang === "kz" ? "Қауіпсіз онлайн төлем" : lang === "en" ? "Secure Online Payment" : "Безопасная онлайн-оплата"}
              </h3>
              <p className="payment-trust-banner__text">
                {lang === "kz"
                  ? "Барлық төлемдер тек қосымша арқылы жүзеге асырылады. Қолма-қол ақша қабылданбайды. Сіздің ақшаңыз қорғалған — жұмыс аяқталғанша мастерге аударылмайды."
                  : lang === "en"
                  ? "All payments are processed exclusively through the app. No cash accepted. Your money is protected — it is not transferred to the master until the work is completed."
                  : "Все платежи проводятся исключительно через приложение. Наличные не принимаются. Ваши деньги защищены — они не переводятся мастеру до завершения работы."}
              </p>
              <div className="payment-trust-banner__methods">
                <span className="payment-method-pill"><Icon name="visa" size={18} /> Visa</span>
                <span className="payment-method-pill"><Icon name="mastercard" size={18} /> MasterCard</span>
                <span className="payment-method-pill"><Icon name="kaspi" size={18} /> Kaspi QR</span>
                <span className="payment-method-pill"><Icon name="halyk" size={18} /> Halyk Bank</span>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

import { useState } from "react";
import StarRating from "../../components/StarRating/StarRating";
import { useLang, useFav } from "../../context";
import { TRANSLATIONS } from "../../i18n";
import "./MasterProfilePage.css";

// Mock portfolio images
const PORTFOLIO = [
  "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=400&q=80",
  "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&q=80",
  "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80",
  "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80",
  "https://images.unsplash.com/photo-1527689368864-3a821dbccc34?w=400&q=80",
  "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&q=80",
];

export default function MasterProfilePage({ master, onBack, onOrder, onChat }) {
  const { lang } = useLang();
  const { favs, toggleFav } = useFav();
  const tr = TRANSLATIONS[lang]?.masterProfile || TRANSLATIONS.ru.masterProfile;

  const [activeTab, setActiveTab] = useState("about");
  const [lightbox, setLightbox] = useState(null); // index of open photo

  const isFav = favs.includes(master.id);
  const totalReviews = Object.values(master.ratingBreakdown).reduce((s, n) => s + n, 0);

  const tabs = [
    { key: "about",     label: tr.tabAbout },
    { key: "reviews",   label: `${tr.tabReviews} (${master.reviewCount})` },
    { key: "portfolio", label: tr.tabPortfolio },
  ];

  return (
    <div className="profile-page">

      {/* Back bar */}
      <div className="profile-page__back-bar">
        <div className="container">
          <button className="btn btn--ghost btn--sm" onClick={onBack}>
            ← {tr.backToList}
          </button>
        </div>
      </div>

      <div className="container">
        <div className="profile-page__layout">

          {/* ── Left column ── */}
          <div>

            {/* Master card */}
            <div className="profile-card anim-fade-up">
              <div className="profile-card__header">

                <div className="profile-card__avatar-wrap">
                  <img
                    className="profile-card__avatar"
                    src={master.avatar}
                    alt={master.name}
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(master.name)}&size=80&background=EBF0FD&color=1A56DB`;
                    }}
                  />
                  {master.online && <span className="online-dot profile-card__online-dot" />}
                </div>

                <div className="profile-card__info">
                  <h1 className="profile-card__name">
                    {master.name}
                    {master.verified && <span className="badge badge--blue">{tr.verified}</span>}
                    {master.online   && <span className="badge badge--green">{tr.online}</span>}
                  </h1>

                  <div className="profile-card__rating">
                    <StarRating rating={master.rating} size={15} />
                    <strong>{master.rating}</strong>
                    <span className="profile-card__review-count">({master.reviewCount} {tr.reviews})</span>
                  </div>

                  <div className="profile-card__meta">
                    <span className="profile-card__meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                      </svg>
                      {master.location}
                    </span>
                    <span className="profile-card__meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
                        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                      </svg>
                      {tr.response} {master.responseTime}
                    </span>
                    <span className="profile-card__meta-item">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="13" height="13">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                      </svg>
                      {master.completedJobs} {tr.orders}
                    </span>
                  </div>

                  <div className="profile-card__skills">
                    {master.skills.map((skill) => (
                      <span key={skill} className="skill-tag">{skill}</span>
                    ))}
                  </div>
                </div>

                {/* Fav button */}
                <button
                  className={`profile-card__fav ${isFav ? "profile-card__fav--active" : ""}`}
                  onClick={() => toggleFav(master.id)}
                  title="Add to favorites"
                >
                  <svg viewBox="0 0 24 24" fill={isFav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                </button>

              </div>
            </div>

            {/* Tabs */}
            <div className="profile-tabs anim-fade-up">
              <div className="profile-tabs__bar">
                {tabs.map((tab) => (
                  <div
                    key={tab.key}
                    className={`profile-tabs__tab ${activeTab === tab.key ? "profile-tabs__tab--active" : ""}`}
                    onClick={() => setActiveTab(tab.key)}
                  >
                    {tab.label}
                  </div>
                ))}
              </div>

              <div className="profile-tabs__content">

                {/* About tab */}
                {activeTab === "about" && (
                  <div>
                    <h3 className="profile-tabs__section-title">{tr.aboutMaster}</h3>
                    <p className="profile-tabs__description">{master.description}</p>
                    <hr className="divider" />
                    <h3 className="profile-tabs__section-title">{tr.servicesAndPrices}</h3>
                    {master.skills.map((skill) => (
                      <div key={skill} className="service-row">
                        <span className="service-row__name">{skill}</span>
                        <span className="service-row__price">
                          {tr.from} {master.price.toLocaleString()}₸
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Reviews tab */}
                {activeTab === "reviews" && (
                  <div>
                    <div className="rating-summary">
                      <div className="rating-summary__left">
                        <div className="rating-summary__big">{master.rating}</div>
                        <StarRating rating={master.rating} size={16} />
                        <div className="rating-summary__count">{master.reviewCount} {tr.reviews}</div>
                      </div>
                      <div className="rating-summary__bars">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const count   = master.ratingBreakdown[star] || 0;
                          const percent = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                          return (
                            <div key={star} className="rating-bar-row">
                              <span className="rating-bar-row__star-num">{star}</span>
                              <span className="rating-bar-row__star-icon">★</span>
                              <div className="rating-bar-row__track">
                                <div className="rating-bar-row__fill" style={{ width: `${percent}%` }} />
                              </div>
                              <span className="rating-bar-row__count">{count}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <hr className="divider" />
                    {master.reviews.map((review) => (
                      <div key={review.id} className="review-item">
                        <img
                          className="review-item__avatar"
                          src={review.avatar}
                          alt={review.author}
                          onError={(e) => {
                            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(review.author)}&size=40&background=EBF0FD&color=1A56DB`;
                          }}
                        />
                        <div className="review-item__body">
                          <div className="review-item__header">
                            <span className="review-item__author">{review.author}</span>
                            <span className="review-item__date">{review.date}</span>
                          </div>
                          <StarRating rating={review.rating} size={13} />
                          <p className="review-item__text">{review.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Portfolio tab */}
                {activeTab === "portfolio" && (
                  <div>
                    {PORTFOLIO.length === 0 ? (
                      <p className="profile-tabs__description">{tr.noPortfolio}</p>
                    ) : (
                      <div className="portfolio-grid">
                        {PORTFOLIO.map((url, idx) => (
                          <div
                            key={idx}
                            className="portfolio-item"
                            onClick={() => setLightbox(idx)}
                          >
                            <img src={url} alt={`Portfolio ${idx + 1}`} />
                            <div className="portfolio-item__overlay">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="22" height="22">
                                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                              </svg>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

              </div>
            </div>

          </div>

          {/* ── Right column: Order panel ── */}
          <div>
            <div className="order-panel">
              <div className="order-panel__price">
                <div className="order-panel__price-value">{master.price.toLocaleString()}₸</div>
                <div className="order-panel__price-unit">
                  {lang === "kz" ? "үшін" : lang === "en" ? "per" : "за"} {master.priceUnit}
                </div>
              </div>

              <button className="btn btn--primary btn--lg btn--full" onClick={() => onOrder(master)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                  <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
                </svg>
                {tr.leaveRequest}
              </button>

              <button
                className="btn btn--outline btn--lg btn--full"
                style={{ marginTop: 10 }}
                onClick={() => onChat && onChat(master)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                {tr.chat}
              </button>

              <hr className="divider" />

              <ul className="order-panel__features">
                <li>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                  <span>{tr.safeDeal}</span>
                </li>
                <li>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                  <span>{tr.response} {master.responseTime}</span>
                </li>
                <li>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>
                  </svg>
                  <span>{master.completedJobs} {tr.completedOrders}</span>
                </li>
                <li>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="14" height="14">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
                  </svg>
                  <span>{master.location}</span>
                </li>
              </ul>
            </div>
          </div>

        </div>
      </div>

      {/* Lightbox */}
      {lightbox !== null && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <button className="lightbox__close" onClick={() => setLightbox(null)}>✕</button>
          <button
            className="lightbox__prev"
            onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + PORTFOLIO.length) % PORTFOLIO.length); }}
          >‹</button>
          <img
            className="lightbox__img"
            src={PORTFOLIO[lightbox]}
            alt="Portfolio"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            className="lightbox__next"
            onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % PORTFOLIO.length); }}
          >›</button>
        </div>
      )}

    </div>
  );
}

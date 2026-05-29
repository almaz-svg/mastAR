import { useFav, useLang } from "../../context";
import { TRANSLATIONS } from "../../i18n";
import StarRating from "../StarRating/StarRating";
import "./MasterCard.css";

export default function MasterCard({ master, onClick, onOrder }) {
  const { favs, toggleFav } = useFav();
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang] || TRANSLATIONS.ru;

  const isFav = favs.includes(master.id);

  const orderLabel = lang === "kz" ? "Тапсырыс" : lang === "en" ? "Order" : "Заказать";
  const chatLabel  = lang === "kz" ? "Жазу"     : lang === "en" ? "Chat"  : "Написать";
  const jobsLabel  = lang === "kz" ? "тапсырыс" : lang === "en" ? "orders" : "заказов";

  return (
    <div className="master-card anim-fade-up" onClick={onClick}>

      {/* Fav button */}
      <button
        className={`master-card__fav ${isFav ? "master-card__fav--active" : ""}`}
        onClick={(e) => { e.stopPropagation(); toggleFav(master.id); }}
        title={isFav ? "Remove from favorites" : "Add to favorites"}
      >
        <svg viewBox="0 0 24 24" fill={isFav ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      </button>

      {/* Header */}
      <div className="master-card__header">
        <div className="master-card__avatar-wrap">
          <img
            className="master-card__avatar"
            src={master.avatar}
            alt={master.name}
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(master.name)}&size=58&background=EBF0FD&color=1A56DB`;
            }}
          />
          {master.online && <span className="online-dot master-card__online-dot" />}
        </div>

        <div className="master-card__info">
          <div className="master-card__name">
            {master.name}
            {master.verified && (
              <span className="master-card__verified" title="Верифицирован">✓</span>
            )}
          </div>
          <div className="master-card__rating">
            <StarRating rating={master.rating} size={13} />
            <strong>{master.rating}</strong>
            <span className="master-card__review-count">({master.reviewCount})</span>
          </div>
          <div className="master-card__location">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="11" height="11" style={{flexShrink:0}}>
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            {master.location}
          </div>
        </div>

        <div className="master-card__price">
          <div className="master-card__price-value">{master.price.toLocaleString()}₸</div>
          <div className="master-card__price-unit">/{master.priceUnit}</div>
        </div>
      </div>

      {/* Description */}
      <p className="master-card__description">{master.description}</p>

      {/* Skills */}
      <div className="master-card__skills">
        {master.skills.slice(0, 3).map((skill) => (
          <span key={skill} className="skill-tag">{skill}</span>
        ))}
      </div>

      {/* Footer */}
      <div className="master-card__footer">
        <span className="master-card__jobs">✓ {master.completedJobs} {jobsLabel}</span>
        <button
          className="btn btn--outline btn--sm"
          onClick={(e) => { e.stopPropagation(); onOrder && onOrder(master); }}
        >
          {chatLabel}
        </button>
        <button
          className="btn btn--primary btn--sm"
          onClick={(e) => { e.stopPropagation(); onOrder && onOrder(master); }}
        >
          {orderLabel}
        </button>
      </div>

    </div>
  );
}

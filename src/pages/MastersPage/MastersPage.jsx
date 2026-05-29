import { useState } from "react";
import MasterCard from "../../components/MasterCard/MasterCard";
import CategoryIcon from "../../components/CategoryIcon/CategoryIcon";
import { CATEGORIES, MASTERS } from "../../data";
import { useLang } from "../../context";
import { TRANSLATIONS } from "../../i18n";
import "./MastersPage.css";

const CITIES = ["Алматы", "Астана", "Шымкент", "Қарағанды", "Атырау"];

export default function MastersPage({ initialCategory, onViewMaster, onOrder }) {
  const { lang } = useLang();
  const tr = TRANSLATIONS[lang]?.masters || TRANSLATIONS.ru.masters;

  const [search,    setSearch]    = useState("");
  const [category,  setCategory]  = useState(initialCategory || "");
  const [maxPrice,  setMaxPrice]  = useState(25000);
  const [minRating, setMinRating] = useState(0);
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [city,      setCity]      = useState("");
  const [sortBy,    setSortBy]    = useState("rating");

  const filtered = MASTERS
    .filter((m) => {
      if (category && m.category !== category) return false;
      if (onlineOnly && !m.online) return false;
      if (city && m.location !== city) return false;
      if (search) {
        const q = search.toLowerCase();
        const match =
          m.name.toLowerCase().includes(q) ||
          m.skills.some((s) => s.toLowerCase().includes(q)) ||
          m.description.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (m.price > maxPrice) return false;
      if (m.rating < minRating) return false;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === "rating")     return b.rating      - a.rating;
      if (sortBy === "price_asc")  return a.price       - b.price;
      if (sortBy === "price_desc") return b.price       - a.price;
      if (sortBy === "reviews")    return b.reviewCount - a.reviewCount;
      return 0;
    });

  return (
    <div className="masters-page">

      {/* Header */}
      <div className="masters-page__header">
        <div className="container">
          <h1 className="masters-page__title">{tr.pageTitle}</h1>
          <div className="masters-page__search-row">
            <div className="masters-page__search-wrap">
              <span className="masters-page__search-icon">
                <CategoryIcon id="search" size={17} color="var(--text-mute)" />
              </span>
              <input
                className="input masters-page__search-input"
                placeholder={tr.searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="input"
              style={{ width: 190 }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="rating">{tr.byRating}</option>
              <option value="price_asc">{tr.priceLow}</option>
              <option value="price_desc">{tr.priceHigh}</option>
              <option value="reviews">{tr.byReviews}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="container">
        <div className="masters-page__body">

          {/* Sidebar */}
          <aside className="sidebar">
            <h2 className="sidebar__title">{tr.filters}</h2>

            {/* Online only toggle */}
            <div className="sidebar__toggle-row">
              <label className="sidebar__toggle-label" htmlFor="online-toggle">
                {tr.onlineOnly}
              </label>
              <button
                id="online-toggle"
                className={`toggle-btn ${onlineOnly ? "toggle-btn--on" : ""}`}
                onClick={() => setOnlineOnly(!onlineOnly)}
              >
                <span className="toggle-btn__thumb" />
              </button>
            </div>

            <hr className="divider" />

            {/* City */}
            <div className="sidebar__label">{tr.city}</div>
            <div className="sidebar__radio-group">
              <label className="sidebar__radio">
                <input type="radio" name="city" checked={city === ""} onChange={() => setCity("")} />
                {tr.allCities}
              </label>
              {CITIES.map((c) => (
                <label key={c} className="sidebar__radio">
                  <input type="radio" name="city" checked={city === c} onChange={() => setCity(c)} />
                  {c}
                </label>
              ))}
            </div>

            <hr className="divider" />

            {/* Category */}
            <div className="sidebar__label">{tr.category}</div>
            <div className="sidebar__radio-group">
              <label className="sidebar__radio">
                <input type="radio" name="cat" checked={category === ""} onChange={() => setCategory("")} />
                {tr.allCategories}
              </label>
              {CATEGORIES.map((cat) => (
                <label key={cat.id} className="sidebar__radio sidebar__radio--icon">
                  <input type="radio" name="cat" checked={category === cat.id} onChange={() => setCategory(cat.id)} />
                  <span className="sidebar__cat-icon">
                    <CategoryIcon id={cat.id} size={15} color={cat.textColor} />
                  </span>
                  {cat.label}
                </label>
              ))}
            </div>

            <hr className="divider" />

            {/* Price range */}
            <div className="sidebar__label">{tr.maxPrice} {maxPrice.toLocaleString()}₸</div>
            <input
              type="range" min={1000} max={50000} step={500}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
            <div className="sidebar__range-labels">
              <span>1 000₸</span>
              <span>50 000₸</span>
            </div>

            <hr className="divider" />

            {/* Min rating */}
            <div className="sidebar__label">{tr.minRating}</div>
            <div className="sidebar__radio-group">
              {[
                { value: 0,   label: lang === "kz" ? "Кез келген" : lang === "en" ? "Any" : "Любой" },
                { value: 4,   label: "от 4.0 ★" },
                { value: 4.5, label: "от 4.5 ★" },
                { value: 4.8, label: "от 4.8 ★" },
              ].map(({ value, label }) => (
                <label key={value} className="sidebar__radio">
                  <input type="radio" name="rating" checked={minRating === value} onChange={() => setMinRating(value)} />
                  {label}
                </label>
              ))}
            </div>
          </aside>

          {/* Results */}
          <main>
            <p className="masters-page__count">
              {tr.found} <strong>{filtered.length}</strong> {tr.specialists}
            </p>

            {filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state__icon">
                  <CategoryIcon id="search" size={40} color="var(--text-mute)" />
                </div>
                <h3 className="empty-state__title">{tr.nothingFound}</h3>
                <p className="empty-state__text">{tr.tryAgain}</p>
              </div>
            ) : (
              <div className="masters-grid">
                {filtered.map((master, i) => (
                  <div key={master.id} style={{ animationDelay: `${i * 0.06}s` }}>
                    <MasterCard
                      master={master}
                      onClick={() => onViewMaster(master)}
                      onOrder={onOrder}
                    />
                  </div>
                ))}
              </div>
            )}
          </main>

        </div>
      </div>
    </div>
  );
}

import Icon from "../Icon/Icon";
import "./Footer.css";

const COLUMNS = [
  { title: "Сервис",    links: ["Найти мастера", "Стать мастером", "Как работает", "Цены"] },
  { title: "Компания",  links: ["О нас", "Блог", "Карьера", "Пресса"] },
  { title: "Поддержка", links: ["Помощь", "Правила", "Конфиденциальность", "Контакты"] },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">

          {/* Бренд и описание */}
          <div>
            <div className="footer__brand">
              <div className="footer__brand-icon"><Icon name="wrench" size={22} color="var(--accent)" /></div>
              <span className="footer__brand-name">Mast<span>AR</span></span>
            </div>
            <p className="footer__desc">
              Платформа для поиска проверенных специалистов по всему Казахстану.
              Безопасно и с гарантией результата.
            </p>
          </div>

          {/* Колонки ссылок */}
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <div className="footer__col-title">{col.title}</div>
              {col.links.map((link) => (
                <span key={link} className="footer__col-link">{link}</span>
              ))}
            </div>
          ))}

        </div>

        <div className="footer__bottom">
          <span>© 2024 MastAR. Все права защищены.</span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Icon name="flag-kz" size={18} /> Казахстан</span>
        </div>
      </div>
    </footer>
  );
}

# MastAR — платформа поиска мастеров

Аналог USTA.KZ для Казахстана. Соединяет клиентов и специалистов по ремонту, уборке, IT, красоте и другим услугам.

---

## Структура проекта

```
mastar/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx                  # Точка входа
    ├── App.jsx                   # Главный компонент, роутинг, состояние
    │
    ├── styles/
    │   └── global.css            # Глобальные стили, CSS-переменные, базовые классы
    │
    ├── data/
    │   └── index.js              # Mock-данные: мастера, категории
    │
    ├── components/               # Переиспользуемые компоненты
    │   ├── Navbar/
    │   │   ├── Navbar.jsx
    │   │   └── Navbar.css
    │   ├── Footer/
    │   │   ├── Footer.jsx
    │   │   └── Footer.css
    │   ├── MasterCard/
    │   │   ├── MasterCard.jsx
    │   │   └── MasterCard.css
    │   ├── AuthModal/
    │   │   ├── AuthModal.jsx
    │   │   └── AuthModal.css
    │   ├── OrderModal/
    │   │   ├── OrderModal.jsx
    │   │   └── OrderModal.css
    │   ├── StarRating/
    │   │   └── StarRating.jsx
    │   └── Toast/
    │       └── Toast.jsx
    │
    └── pages/                    # Страницы приложения
        ├── HomePage/
        │   ├── HomePage.jsx      # Главная: hero, категории, популярные мастера
        │   └── HomePage.css
        ├── MastersPage/
        │   ├── MastersPage.jsx   # Список мастеров с поиском и фильтрами
        │   └── MastersPage.css
        ├── MasterProfilePage/
        │   ├── MasterProfilePage.jsx  # Профиль мастера, отзывы, заказ
        │   └── MasterProfilePage.css
        └── UserProfilePage/
            ├── UserProfilePage.jsx    # Личный кабинет пользователя
            └── UserProfilePage.css
```

---

## Запуск проекта

```bash
# Установить зависимости
npm install

# Запустить dev-сервер
npm run dev

# Собрать для продакшена
npm run build
```

---

## Функционал MVP

- **Главная страница** — hero с поиском, категории услуг, топ мастера, «как это работает»
- **Страница мастеров** — поиск, фильтры по категории / цене / рейтингу, сортировка
- **Профиль мастера** — услуги, отзывы с рейтингом breakdown, панель заказа
- **Форма заказа** — описание задачи, дата, телефон, бюджет
- **Авторизация** — вход / регистрация, выбор роли (клиент / мастер)
- **Личный кабинет** — просмотр и редактирование профиля

---

## Технологии

| Что         | Чем              |
|-------------|-----------------|
| UI фреймворк | React 18        |
| Сборщик     | Vite            |
| Стили       | CSS Modules (обычный CSS рядом с компонентом) |
| Данные      | Mock-data (легко заменить на API) |
| Шрифты      | Manrope + Unbounded (Google Fonts) |

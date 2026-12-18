# Your Energy — Односторінковий застосунок (SPA)

Курсова робота на базі шаблону `vanilla-app-template` (Vite + чистий JavaScript + CSS + HTML-фрагменти у `src/partials/`).

## Посилання

- **Публічний деплой (GitHub Pages):** https://mkybysh-tech.github.io/your-energy/
- **API (Swagger):** https://your-energy.b.goit.study/api-docs/#/
- **Макет Figma:** https://www.figma.com/file/1ifqGcQBIzMoc21ylqyV5q/Your-energy?type=design&node-id=205-6586&mode=design

## Реалізований функціонал

1. **Цитата дня (`GET /api/quote`)** — завантажується один раз і кешується на поточну дату в `localStorage`.
2. **Фільтри категорій (`GET /api/filters`)** — перемикання між вкладками `Muscles`, `Body parts` та `Equipment` (одночасно активний один фільтр).
3. **Каталог вправ (`GET /api/exercises`)** — картки вправ із назвою, рейтингом (у зірках), `Body part`, `Target`, спаленими калоріями / тривалістю та кнопкою `Start`.
4. **Пошук (`keyword`)** — фільтрація вправ за назвою при натисканні Enter або кнопки пошуку.
5. **Детальна інформація про вправу (`GET /api/exercises/{id}`)** — модальне вікно з GIF-анімацією, характеристиками, описом, кнопками `Add to favorites` та `Give a rating`.
6. **Оцінювання вправи (`PATCH /api/exercises/{id}/rating`)** — інтерактивний вибір зірок, email, коментар і відправка оцінки на сервер.
7. **Обрані вправи (`Favorites` + `localStorage`)** — окрема сторінка `favorites.html` зі збереженими вправами, видаленням та переглядом деталей.
8. **Підписка (`POST /api/subscription`)** — форма у футері з валідацією email та повідомленням про результат.
9. **Пагінація (`page`, `limit`)** — кнопкова навігація (`«`, `‹`, номери сторінок, `›`, `»`) для категорій і списку вправ.

## Структура проєкту

```text
your-energy/
├── .github/workflows/deploy.yml   # Автодеплой на GitHub Pages
├── src/
│   ├── css/                       # Стилі компонентів та адаптивності
│   ├── img/                       # SVG-спрайт та favicon
│   ├── js/                        # Модулі (API, localStorage, рендер, модалки, пагінація)
│   ├── partials/                  # HTML-фрагменти (header, hero, exercises, footer, modals)
│   ├── public/
│   ├── index.html                 # Головна сторінка
│   ├── favorites.html             # Сторінка обраних вправ
│   └── main.js                    # Точка входу
├── package.json
├── vite.config.js
└── README.md
```

## Локальний запуск

```bash
npm install
npm run dev
```

Збірка для продакшену:

```bash
npm run build
npm run preview
```

## Налаштування GitHub Pages

1. Створіть репозиторій на GitHub і запуште проєкт у гілку `main`.
2. Перейдіть у **Settings → Pages → Source** і виберіть **GitHub Actions**.
3. Переконайтеся, що у **Settings → Actions → General → Workflow permissions** увімкнено **Read and write permissions**.
4. Після успішного запуску workflow `Deploy to GitHub Pages` сайт буде доступний за адресою `https://<ваш-логін>.github.io/<назва-репозиторію>/`.

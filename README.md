# User Service

REST API для регистрации, авторизации и управления пользователями (Express, TypeScript, Prisma, SQLite).

## Требования

- Node.js 20+ (рекомендуется LTS)
- npm

## Быстрый старт

```bash
npm install
cp .env.example .env   # при необходимости отредактируйте JWT_SECRET
npx prisma migrate dev # создаёт БД и таблицы (или: npx prisma db push)
npm run db:seed        # опционально: тестовый администратор
npm run dev
```

Сервер по умолчанию: **http://localhost:3000** (порт задаётся переменной `PORT`).

## Переменные окружения

Скопируйте `.env.example` в `.env`:

| Переменная    | Описание                                      |
|---------------|-----------------------------------------------|
| `DATABASE_URL`| SQLite: `file:./dev.db` (файл рядом со схемой Prisma в `prisma/`) |
| `JWT_SECRET`  | Секрет подписи JWT; в проде — длинная случайная строка |
| `PORT`        | Порт HTTP (по умолчанию `3000`)               |

## Скрипты npm

| Команда           | Назначение                          |
|-------------------|-------------------------------------|
| `npm run dev`     | Разработка с перезапуском (tsx)      |
| `npm run build`   | Сборка TypeScript → `dist/`          |
| `npm start`       | Запуск собранного `dist/server.js`   |
| `npm run db:migrate` | Prisma migrate dev                |
| `npm run db:push`    | Применить схему без миграций      |
| `npm run db:seed`    | Создать админа (если ещё нет)     |
| `npm run db:generate`| Сгенерировать Prisma Client       |

## Документация API

### Корень

`GET /` — краткий список эндпоинтов в JSON.

### Модель пользователя (в ответах без поля `password`)

- `fullName` — ФИО  
- `dateOfBirth` — дата рождения (ISO)  
- `email` — уникальный  
- `role` — `admin` \| `user`  
- `isActive` — активен ли аккаунт  

Регистрация всегда создаёт пользователя с ролью `user`.

### Эндпоинты

| Метод | Путь | Доступ | Описание |
|-------|------|--------|----------|
| POST | `/auth/register` | без токена | Регистрация |
| POST | `/auth/login` | без токена | Вход, в теле ответа `token` и `user` |
| GET | `/users` | Bearer, **только admin** | Список пользователей |
| GET | `/users/:id` | Bearer, admin **или** свой `id` | Один пользователь |
| PATCH | `/users/:id/block` | Bearer, admin **или** свой `id` | Блокировка (`isActive: false`) |

Заголовок для защищённых маршрутов:

```http
Authorization: Bearer <token>
```

Заблокированный пользователь не может войти и не проходит проверку `auth` по старому токену.

### Примеры (curl)

**Регистрация**

```bash
curl -s -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Иван Иванов","dateOfBirth":"1990-05-01","email":"user@example.com","password":"password123"}'
```

**Вход**

```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```

**Профиль** (подставьте `TOKEN` и `USER_ID` из ответа логина)

```bash
curl -s http://localhost:3000/users/USER_ID \
  -H "Authorization: Bearer TOKEN"
```

**Список пользователей** (только admin)

```bash
curl -s http://localhost:3000/users \
  -H "Authorization: Bearer ADMIN_TOKEN"
```

**Блокировка**

```bash
curl -s -X PATCH http://localhost:3000/users/USER_ID/block \
  -H "Authorization: Bearer TOKEN"
```

## Тестовый администратор (после `npm run db:seed`)

| Поле     | Значение           |
|----------|--------------------|
| Email    | `admin@example.com` |
| Пароль   | `admin12345`       |

Пароль задан в `prisma/seed.ts`; для своего окружения измените сид или создайте админа вручную в БД.

## Структура проекта (кратко)

```
src/
  app.ts, server.ts      — приложение и точка входа
  config/                — конфигурация (env)
  lib/                   — Prisma client
  middleware/            — JWT, обработка ошибок
  modules/auth/          — регистрация и логин
  modules/users/         — пользователи и права доступа
  common/, util/         — ошибки, мапперы, async handler
prisma/
  schema.prisma          — схема БД
  seed.ts                — начальный админ
```

## PostgreSQL вместо SQLite

В `prisma/schema.prisma` замените `provider = "sqlite"` на `postgresql`, укажите `DATABASE_URL` вида `postgresql://user:pass@host:5432/dbname`, выполните `npx prisma migrate dev`.

## Устранение проблем

- **`Cannot GET /` на старой версии** — обновите код; на `GET /` должен отдаваться JSON со списком маршрутов.  
- **401 на защищённых маршрутах** — проверьте заголовок `Authorization: Bearer ...` и срок жизни токена.  
- **403 после блокировки** — ожидаемо; нужен новый аккаунт или разблокировка в БД.

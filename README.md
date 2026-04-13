# FactGlass MVP

AI-ассистент для проверки новостей на фейки и манипуляции.

## Быстрый старт

### Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt

# Настройка PostgreSQL
# Создайте базу данных:
createdb factglass

# Или измените DATABASE_URL в app/config.py для вашей БД

# Запуск миграций
alembic upgrade head

# Запуск сервера
uvicorn app.main:app --reload --port 8000
```

### Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Откройте http://localhost:3000

## Структура проекта

```
MVP/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app
│   │   ├── config.py        # Settings
│   │   ├── database.py      # SQLAlchemy
│   │   ├── models/         # ORM models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── routers/        # API endpoints
│   │   └── services/       # AI simulator
│   └── alembic/           # DB migrations
│
└── frontend/
    └── src/
        ├── screens/        # 6 screens
        ├── api/            # API client
        └── types/          # TypeScript types
```

## API Endpoints

- `POST /api/v1/claims` - Создать проверку
- `GET /api/v1/claims/{id}` - Получить результат
- `GET /api/v1/claims` - Список проверок
- `POST /api/v1/claims/{id}/export` - Экспорт результата

## Экраны

1. **Home** - Ввод текста для проверки
2. **Processing** - Ожидание результата
3. **Report** - Аналитический отчет
4. **Diff** - Сравнение текстов
5. **History** - История проверок
6. **Export** - Модалка экспорта

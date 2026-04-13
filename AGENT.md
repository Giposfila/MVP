Техническое задание (ТЗ) на разработку MVP: FactGlass / CheckMate AI

1. Контекст продукта

FactGlass — это аналитический ИИ-ассистент класса Explainable AI (XAI). Сервис предназначен для быстрой (10-15 сек) проверки текстов и новостей на предмет фейков и манипуляций. Система сопоставляет запросы с официальными реестрами и базами знаний, используя RAG-архитектуру и мультиагентную систему.

Целевая аудитория: 1. Обычные пользователи (Елена) — нужен быстрый вердикт ("Индекс аргументации") и карточка для репоста.
2. Профессиональные аналитики (Артем) — нужны глубокие логи, ссылки на первоисточники (Level 1) и инструмент сравнения (Diff).

2. Технологический стек (MVP)

Backend: FastAPI (Python), Pydantic (схемы валидации), SQLAlchemy (ORM), Alembic (миграции).

Базы данных: PostgreSQL 15 (реляционная БД), Qdrant / Pinecone (Vector DB для RAG).

AI / Логика: LangChain, OpenAI API (GPT-4o / gpt-4-turbo).

Фоновые задачи: Celery + Redis (или встроенные BackgroundTasks в FastAPI) для асинхронной обработки RAG-пайплайна.

Frontend: React (или Next.js), Tailwind CSS.

3. Архитектура базы данных (PostgreSQL)

Необходимо реализовать следующие модели (ORM SQLAlchemy):

3.1. Profile (Профиль пользователя)

id: UUID (PK)

email: String (Unique, Required)

role: Enum (Guest, StandardUser, ProfessionalAnalyst, SystemAdmin)

preferences: JSONB (Optional)

created_at: Timestamp (Default: now)

3.2. Claim (Запрос на проверку)

id: UUID (PK)

content_body: Text (Required) - текст новости или URL

source_platform: Enum (Telegram, Extension, Web)

status: Enum (pending, processing, completed, error)

user_id: UUID (FK -> Profile.id, Required)

created_at: Timestamp

3.3. Report (Аналитический отчет)

id: UUID (PK)

claim_id: UUID (FK -> Claim.id, Unique, Required) - Связь 1:1

summary_text: Text (Required) - вывод для обычных юзеров

contradictions_found: Integer (Required) - счетчик искажений

generated_at: Timestamp

3.4. Score (Индекс аргументации)

id: UUID (PK)

claim_id: UUID (FK -> Claim.id, Unique, Required) - Связь 1:1

score_value: Integer (0-100, Required)

confidence_level: Enum (Low, Medium, High)

calculated_at: Timestamp

3.5. Source (Первоисточник)

id: UUID (PK)

url: String (Required)

source_type: Enum (Registry, Media, Science)

trust_level: Integer (1-100, Required)

retrieved_at: Timestamp

3.6. M:N Таблица: Claim_Source_Link

Один первоисточник может служить доказательством для разных запросов, и один запрос может опираться на несколько источников.

claim_id: UUID (FK -> Claim.id)

source_id: UUID (FK -> Source.id)

3.7. Rebuttal (Карточка опровержения)

id: UUID (PK)

report_id: UUID (FK -> Report.id, Unique, Required)

image_url: String (Optional)

text_content: Text (Required) - текст для поста

created_at: Timestamp

4. Ролевая модель и доступы (RBAC)

FastAPI должен использовать Depends() для проверки ролей (JWT токены).

Guest (Без токена): Может только читать Report (базовый вывод) по прямой ссылке.

StandardUser: Claim (Create, Read свои), Report (Read Basic), Score (Read), Rebuttal (Export). Не видит глубокие логи RAG и список всех первоисточников.

ProfessionalAnalyst: Все права StandardUser + Claim (Read все), Report (Read Deep Logs), Source (Read).

Admin: Все права + Source (Update trust_level).

5. Спецификация API (FastAPI Routers)

Prefix: /api/v1

Метод

Эндпоинт

Описание

Ожидаемое поведение

POST

/claims

Создать запрос

Создает Claim (status: pending). Запускает фоновую задачу RAG. Возвращает claim_id (201 Created).

GET

/claims/{id}

Получить статус/результат

Long-polling / регулярный поллинг фронтенда. Если status=completed, возвращает вложенный JSON с Report, Score и Source.

GET

/claims

История запросов

Возвращает список Claim с пагинацией (только свои для User, все для Analyst).

GET

/claims/{id}/export

Экспорт карточки

Генерирует сущность Rebuttal и отдает данные для репоста.

PATCH

/sources/{id}

Изменить вес доверия

Только для Admin. Меняет trust_level.

6. Структура Frontend-приложения (React)

Основано на подготовленных UI-вайрфреймах. Реализация на компонентах с использованием Tailwind CSS (стилистика: моноширинные шрифты, grayscale, строгие бордеры).

Экран 1: Ввод (Home). Огромное поле textarea. Кнопка "Анализировать" (POST /claims). Блок "Сейчас обсуждают" (кэшированные популярные проверки).

Экран 2: Процессинг (Loading). Спиннер и текстовые шаги работы агентов: "Поиск первоисточников -> Сверка цифр -> Анализ противоречий". Клиент в это время делает GET /claims/{id} раз в 2 секунды.

Экран 3: Отчет (Report).

Левая панель: Score (Индекс аргументации крупно, например, 15/100) и Report.summary_text.

Правая панель (Progressive Disclosure): Доступна аналитикам. Список Sources и аккордеоны с выявленными противоречиями (XAI лог).

Экран 4: Diff View. Детальное сравнение исходного текста и текста из госреестра с подсветкой искажений (React-component для diff-сравнения).

Экран 5: История (History). Таблица со списком прошлых Claim текущего пользователя с фильтрами по дате и вердикту.

Экран 6: Экспорт (Rebuttal Modal). Всплывающее окно с превью "Карточки" для соцсетей (Telegram, VK, WA) и кнопкой "Скачать картинку".

7. Инструкции по реализации для ИИ-разработчика

Модульный монолит: Разделите архитектуру FastAPI на логические домены: users, claims, rag_core.

Асинхронность RAG: Обработка LLM и векторный поиск занимают ~10 секунд. Обязательно вынесите этот процесс из основного потока (используйте BackgroundTasks или Celery). Эндпоинт POST /claims должен отвечать мгновенно.

Идемпотентность и Кэш: Если текст Claim.content_body уже проверялся недавно, система должна сразу отдавать существующий Report (кэширование на уровне БД по хэшу текста), чтобы экономить токены LLM.

Безопасность: Защитите эндпоинты через fastapi.security.OAuth2PasswordBearer. Строго проверяйте user.role при доступе к глубоким логам (Deep Logs).

Промпты LLM: В сервисе Agent Orchestrator ИИ-агенты должны возвращать строго структурированный JSON (счетчик противоречий, индекс 0-100, массив источников). Используйте response_format={ "type": "json_object" } в API OpenAI.
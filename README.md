# Auth Service — документация

Сервис регистрации и авторизации пользователей

Веб - https://moon-light-night.github.io/auth-docs

Документация публикуется через [Docusaurus](https://docusaurus.io/) с поддержкой Mermaid-диаграмм

## Быстрый старт

### Локальный запуск

```bash
npm install
npm run start    # http://localhost:3000
npm run build    # статическая сборка в build/
npm run serve    # просмотр production-сборки
```

### Запуск в Docker

Docker-образ собирает статический сайт с `npm run build` и раздаёт его через Nginx.

Через `make`:

```bash
make up     # http://localhost:3000
make down
```

Или напрямую через Docker Compose:

```bash
docker compose up --build -d
docker compose logs -f auth-docs
docker compose down
```

## Структура репозитория

```
auth-docs/
├── docs/                    # Контент Docusaurus
│   ├── 01-project-overview/
│   ├── 02-system-context/
│   ├── 04-requirements/
│   ├── 05-user-stories/
│   ├── 06-diagrams/
│   ├── 07-api/
│   ├── 08-database/
│   ├── 09-testing/
│   └── 10-traceability/
├── assets/diagrams/         # BPMN в draw.io (.drawio)
├── static/diagrams/         # Копии .drawio для скачивания с сайта
├── scripts/                 # generate-drawio-bpmn.mjs
├── docusaurus.config.ts
├── sidebars.ts
└── static/
```

## Содержание документации

| Раздел | Описание |
| ------ | -------- |
| Обзор проекта | Цели, роли |
| Контекст системы | Диаграмма и компоненты |
| Требования | FR, NFR, бизнес-правила |
| User Stories | Gherkin Acceptance Criteria |
| Диаграммы | Use Case, BPMN, Sequence, State, ERD |
| API | API Reference, OpenAPI 3.0 (`docs/07-api/`, `static/openapi.yaml`) |
| База данных | PostgreSQL DDL (`docs/08-database/ddl/schema.sql`) |
| Тестирование | Тест-кейсы, чек-листы |
| Трассировка | Матрица требований |

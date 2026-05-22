# SQL DDL

Физическая схема БД PostgreSQL для Auth Service. Соответствует [ERD](../../06-diagrams/erd/data-model).
Требуется PostgreSQL 13+

## Файлы

| Файл | Описание |
| ---- | -------- |
| [schema.sql](./schema.sql) | Агрегатор миграций `up` |
| [rollback.sql](./rollback.sql) | Агрегатор миграций `down` (откат) |
| `migrations/*.sql` | Нумерованные идемпотентные миграции `*.up.sql` / `*.down.sql` |

## Применение

```bash
psql -U postgres -d auth_service -f schema.sql
```

## Откат

```bash
psql -U postgres -d auth_service -f rollback.sql
```

## Обзор таблиц

| Таблица | Назначение | Ключевые ограничения |
| ------- | ---------- | -------------------- |
| `users` | Учётные записи | UNIQUE `email`, ENUM `status` |
| `sessions` | Авторизованные сессии | FK → `users`, `revoked_at` при logout |
| `refresh_tokens` | Refresh token (30 дней) | UNIQUE `token_hash`, FK → `users`, `sessions` |
| `email_verification_tokens` | Подтверждение email (24 ч) | UNIQUE `token_hash`, `used_at` |
| `password_reset_tokens` | Восстановление пароля (30 мин) | UNIQUE `token_hash`, `used_at` |
| `roles` | Справочник ролей RBAC | UNIQUE `name` |
| `user_roles` | Назначение ролей пользователям | PK (`user_id`, `role_id`), FK → `users`, `roles` |
| `login_attempts` | История попыток входа | Индексы по `email`, `user_id`, `attempted_at` |
| `audit_logs` | Аудит security-событий | Индексы по `user_id`, `action`, `created_at` |

## ENUM-типы

```sql
user_status: email_pending | active | blocked
refresh_token_status: active | revoked | expired
```

## Индексы

- Поиск пользователя по `email`
- Активные сессии и refresh token (partial index `WHERE revoked_at IS NULL` / `status = 'active'`)
- Неиспользованные verification / reset token
- Назначения ролей (`user_roles.role_id`)
- Поиск попыток входа по email/времени
- Поиск аудит-событий по пользователю/действию/времени

## Бизнес-правила в схеме

| Правило | Реализация в DDL |
| ------- | ---------------- |
| BR-001 | `UNIQUE (email)` на `users` |
| BR-006 | Поле `failed_login_attempts`, статус `blocked` — логика в приложении |
| BR-009 — BR-011 | `refresh_tokens.status`, `revoked_at` — логика отзыва в приложении |
| BR-012, BR-013 | Таблицы `roles`, `user_roles`, UNIQUE `roles.name` |
| BR-014 | Таблица `login_attempts` для всех попыток входа |

## Связанные требования

- NFR-001, NFR-003, NFR-009, NFR-011
- FR-005, FR-019, FR-023, FR-030, FR-033 - FR-036

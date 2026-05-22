# ERD: модель данных

Логическая модель данных Auth Service. Физическая реализация — [SQL DDL](../../08-database/ddl).

## ER-диаграмма

```mermaid
erDiagram
    users ||--o{ sessions : has
    users ||--o{ refresh_tokens : has
    users ||--o{ email_verification_tokens : has
    users ||--o{ password_reset_tokens : has
    users ||--o{ user_roles : has
    roles ||--o{ user_roles : maps
    users ||--o{ login_attempts : attempts
    users ||--o{ audit_logs : creates
    sessions ||--o{ refresh_tokens : contains

    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        enum status
        int failed_login_attempts
        timestamp created_at
        timestamp updated_at
    }

    sessions {
        uuid id PK
        uuid user_id FK
        timestamp created_at
        timestamp expires_at
        timestamp revoked_at
    }

    refresh_tokens {
        uuid id PK
        uuid user_id FK
        uuid session_id FK
        varchar token_hash UK
        enum status
        timestamp expires_at
        timestamp created_at
        timestamp revoked_at
    }

    email_verification_tokens {
        uuid id PK
        uuid user_id FK
        varchar token_hash UK
        timestamp expires_at
        timestamp used_at
        timestamp created_at
    }

    password_reset_tokens {
        uuid id PK
        uuid user_id FK
        varchar token_hash UK
        timestamp expires_at
        timestamp used_at
        timestamp created_at
    }

    roles {
        uuid id PK
        varchar name UK
        timestamp created_at
    }

    user_roles {
        uuid user_id FK
        uuid role_id FK
        timestamp assigned_at
    }

    login_attempts {
        uuid id PK
        uuid user_id FK
        varchar email
        boolean is_success
        varchar failure_reason
        inet ip_address
        text user_agent
        timestamp attempted_at
    }

    audit_logs {
        uuid id PK
        uuid user_id FK
        varchar action
        varchar entity_type
        uuid entity_id
        jsonb metadata
        inet ip_address
        timestamp created_at
    }
```

## Описание сущностей

### users

Основная сущность учётной записи.

| Поле | Тип | Ограничение | Описание |
| ---- | --- | ----------- | -------- |
| `id` | UUID | PK | Идентификатор пользователя |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Логин (BR-001) |
| `password_hash` | VARCHAR(255) | NOT NULL | Хэш пароля (NFR-001) |
| `status` | ENUM | NOT NULL | `email_pending`, `active`, `blocked` |
| `failed_login_attempts` | INT | DEFAULT 0 | Счётчик для brute force |
| `created_at` | TIMESTAMP | NOT NULL | Дата регистрации |
| `updated_at` | TIMESTAMP | NOT NULL | Дата последнего изменения |

### sessions

Запись об авторизованной сессии пользователя.

| Поле | Тип | Описание |
| ---- | --- | -------- |
| `id` | UUID PK | Идентификатор сессии |
| `user_id` | UUID FK → users | Владелец сессии |
| `created_at` | TIMESTAMP | Время создания (login) |
| `expires_at` | TIMESTAMP | Срок жизни сессии |
| `revoked_at` | TIMESTAMP NULL | Время отзыва (logout) |

### refresh_tokens

Долгоживущие токены для обновления access token (BR-009: 30 дней).

| Поле | Тип | Описание |
| ---- | --- | -------- |
| `id` | UUID PK | Идентификатор записи |
| `user_id` | UUID FK | Пользователь |
| `session_id` | UUID FK | Связанная сессия |
| `token_hash` | VARCHAR UK | Хэш refresh token (не хранить в открытом виде) |
| `status` | ENUM | `active`, `revoked`, `expired` |
| `expires_at` | TIMESTAMP | Срок действия |
| `revoked_at` | TIMESTAMP NULL | Отзыв при logout (BR-010) или смене пароля (BR-011) |

### email_verification_tokens

Одноразовые токены подтверждения email (BR-008: 24 часа).

| Поле | Тип | Описание |
| ---- | --- | -------- |
| `id` | UUID PK | Идентификатор |
| `user_id` | UUID FK | Пользователь со статусом `email_pending` |
| `token_hash` | VARCHAR UK | Хэш токена из ссылки |
| `expires_at` | TIMESTAMP | Истечение через 24 ч |
| `used_at` | TIMESTAMP NULL | Время использования (FR-010) |

### password_reset_tokens

Одноразовые токены восстановления пароля (BR-007: 30 минут).

| Поле | Тип | Описание |
| ---- | --- | -------- |
| `id` | UUID PK | Идентификатор |
| `user_id` | UUID FK | Пользователь |
| `token_hash` | VARCHAR UK | Хэш токена из ссылки |
| `expires_at` | TIMESTAMP | Истечение через 30 мин |
| `used_at` | TIMESTAMP NULL | Время использования (FR-029) |

### roles

Справочник ролей для RBAC.

| Поле | Тип | Описание |
| ---- | --- | -------- |
| `id` | UUID PK | Идентификатор роли |
| `name` | VARCHAR UK | Уникальное имя роли (`user`, `admin`) |
| `created_at` | TIMESTAMP | Время создания роли |

### user_roles

Связь пользователей и ролей (many-to-many).

| Поле | Тип | Описание |
| ---- | --- | -------- |
| `user_id` | UUID FK → users | Пользователь |
| `role_id` | UUID FK → roles | Роль |
| `assigned_at` | TIMESTAMP | Время назначения роли |

### login_attempts

Журнал всех попыток входа для анализа brute force.

| Поле | Тип | Описание |
| ---- | --- | -------- |
| `id` | UUID PK | Идентификатор попытки |
| `user_id` | UUID FK NULL | Пользователь (если найден по email) |
| `email` | VARCHAR | Email из запроса login |
| `is_success` | BOOLEAN | Результат попытки |
| `failure_reason` | VARCHAR NULL | Причина неуспеха (`invalid_credentials`, `blocked`) |
| `ip_address` | INET NULL | IP клиента |
| `user_agent` | TEXT NULL | User-Agent клиента |
| `attempted_at` | TIMESTAMP | Время попытки |

### audit_logs

Аудит событий безопасности и управления доступом.

| Поле | Тип | Описание |
| ---- | --- | -------- |
| `id` | UUID PK | Идентификатор события |
| `user_id` | UUID FK NULL | Пользователь-инициатор |
| `action` | VARCHAR | Действие (`login_failed`, `account_blocked`, `role_assigned`) |
| `entity_type` | VARCHAR | Тип сущности (`user`, `session`, `role`) |
| `entity_id` | UUID NULL | Идентификатор сущности |
| `metadata` | JSONB | Дополнительный контекст события |
| `ip_address` | INET NULL | IP клиента |
| `created_at` | TIMESTAMP | Время события |

## Связи

| Связь | Кратность | Пояснение |
| ----- | --------- | --------- |
| users → sessions | 1:N | У пользователя может быть несколько сессий (разные устройства) |
| users → refresh_tokens | 1:N | Несколько активных refresh token до logout / смены пароля |
| sessions → refresh_tokens | 1:N | Refresh token привязан к сессии |
| users → email_verification_tokens | 1:N | При повторной отправке письма — новый token |
| users → password_reset_tokens | 1:N | Новый запрос восстановления создаёт новый token |
| users → user_roles | 1:N | У пользователя может быть несколько ролей |
| roles → user_roles | 1:N | Роль может быть назначена многим пользователям |
| users → login_attempts | 1:N | История успешных и неуспешных попыток входа |
| users → audit_logs | 1:N | История аудит-событий по пользователю |

## Связанные требования

- FR-005, FR-008, FR-019, FR-023, FR-025, FR-030, FR-033 - FR-036
- BR-001, BR-007 - BR-014
- NFR-001, NFR-003, NFR-009, NFR-011

# UML Sequence: вход в систему

Диаграмма описывает взаимодействие при `POST /auth/login` между Frontend, Auth Service, Database и Token Service.

## Успешный вход

```mermaid
sequenceDiagram
    autonumber
    actor User as Пользователь
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database
    participant TOKEN as Token Service

    User->>FE: Вводит email и пароль
    FE->>AUTH: POST /auth/login {email, password}
    AUTH->>DB: SELECT user BY email
    DB-->>AUTH: user (status=active)

    AUTH->>AUTH: Проверить password_hash
    AUTH->>TOKEN: Сгенерировать access token
    TOKEN-->>AUTH: access_token (JWT)
    AUTH->>TOKEN: Сгенерировать refresh token
    TOKEN-->>AUTH: refresh_token
    AUTH->>DB: INSERT session
    AUTH->>DB: INSERT refresh_token (status=active)
    AUTH->>DB: UPDATE failed_login_attempts = 0
    AUTH-->>FE: 200 {access_token, refresh_token}
    FE-->>User: Переход в личный кабинет
```

## Вход с неверным паролем

```mermaid
sequenceDiagram
    autonumber
    actor User as Пользователь
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    User->>FE: Вводит email и неверный пароль
    FE->>AUTH: POST /auth/login
    AUTH->>DB: SELECT user BY email
    DB-->>AUTH: user (status=active)
    AUTH->>AUTH: Проверить password_hash — неверно
    AUTH->>DB: INCREMENT failed_login_attempts
    AUTH-->>FE: 401 INVALID_CREDENTIALS
    FE-->>User: «Неверный email или пароль»
```

## Блокировка после 5 неудачных попыток

```mermaid
sequenceDiagram
    autonumber
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    loop 4 раза неверный пароль
        FE->>AUTH: POST /auth/login
        AUTH->>DB: INCREMENT failed_login_attempts
        AUTH-->>FE: 401 INVALID_CREDENTIALS
    end

    FE->>AUTH: POST /auth/login (5-я неудачная попытка)
    AUTH->>DB: INCREMENT failed_login_attempts
    AUTH->>DB: UPDATE user.status = blocked
    AUTH->>DB: REVOKE active refresh_tokens
    AUTH-->>FE: 403 ACCOUNT_BLOCKED
```

## Отклонение входа: email не подтверждён или аккаунт заблокирован

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/login
    AUTH->>DB: SELECT user BY email
    DB-->>AUTH: user (status=email_pending | blocked)

    alt status = email_pending
        AUTH-->>FE: 403 EMAIL_NOT_CONFIRMED
    else status = blocked
        AUTH-->>FE: 403 ACCOUNT_BLOCKED
    end
```

## Коды ответов

| HTTP | Код ошибки | Условие |
| ---- | ---------- | ------- |
| 200 | — | Успешный вход (FR-013) |
| 401 | `INVALID_CREDENTIALS` | Неверный пароль (FR-016) |
| 403 | `EMAIL_NOT_CONFIRMED` | status = `email_pending` (FR-014) |
| 403 | `ACCOUNT_BLOCKED` | status = `blocked` (FR-015, FR-017) |

## Связанные требования

- FR-011 — FR-017
- BR-006
- [US-002](../../05-user-stories/us-002-login)
- TC-004 — TC-006, TC-031

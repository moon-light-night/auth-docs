# UML Sequence: подтверждение email

Взаимодействие при `POST /auth/email/confirm`.

## Успешное подтверждение

```mermaid
sequenceDiagram
    autonumber
    actor User as Пользователь
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    User->>FE: Открывает ссылку из письма
    FE->>AUTH: POST /auth/email/confirm {token}
    AUTH->>DB: SELECT email_verification_token BY hash
    DB-->>AUTH: token (not expired, used_at IS NULL)
    AUTH->>DB: UPDATE users.status = active
    AUTH->>DB: UPDATE email_verification_tokens.used_at = now()
    AUTH-->>FE: 200 {message, user.status=active}
```

## Истекший token

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/email/confirm
    AUTH->>DB: SELECT email_verification_token
    DB-->>AUTH: token expired
    AUTH-->>FE: 400 TOKEN_EXPIRED
```

## Повторное использование token

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/email/confirm
    AUTH->>DB: SELECT email_verification_token
    DB-->>AUTH: used_at != NULL
    AUTH-->>FE: 400 TOKEN_ALREADY_USED
```

## Невалидный token

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/email/confirm
    AUTH->>DB: SELECT email_verification_token
    DB-->>AUTH: not found
    AUTH-->>FE: 400 TOKEN_INVALID
```

## Связанные требования

- FR-008 - FR-010
- BR-005, BR-008
- [US-004](../../05-user-stories/us-004-email-confirm)
- TC-013 - TC-015

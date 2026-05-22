# UML Sequence: получение профиля

Взаимодействие при `GET /users/me`.

## Успешное получение профиля

```mermaid
sequenceDiagram
    autonumber
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: GET /users/me + Bearer access_token
    AUTH->>AUTH: Проверить JWT
    AUTH->>DB: SELECT user BY id from token
    DB-->>AUTH: user (status=active)
    AUTH-->>FE: 200 {id, email, status, created_at}
```

## Доступ без токена

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service

    FE->>AUTH: GET /users/me (без Authorization)
    AUTH-->>FE: 401 UNAUTHORIZED
```

## Доступ при статусе email_pending или blocked

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: GET /users/me + Bearer access_token
    AUTH->>AUTH: Проверить JWT
    AUTH->>DB: SELECT user BY id
    DB-->>AUTH: user (status=email_pending | blocked)

    alt status = email_pending
        AUTH-->>FE: 403 EMAIL_NOT_CONFIRMED
    else status = blocked
        AUTH-->>FE: 403 ACCOUNT_BLOCKED
    end
```

## Связанные требования

- FR-031, FR-032
- BR-004
- [US-006](../../05-user-stories/us-006-profile)
- TC-025 - TC-028, TC-030

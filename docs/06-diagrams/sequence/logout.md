# UML Sequence: logout

Взаимодействие при `POST /auth/logout`.

## Успешный logout

```mermaid
sequenceDiagram
    autonumber
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/logout + Bearer + refresh_token
    AUTH->>AUTH: Проверить access token
    AUTH->>DB: SELECT refresh_token BY hash
    DB-->>AUTH: token (status=active)
    AUTH->>DB: UPDATE refresh_tokens SET status=revoked, revoked_at=now()
    AUTH->>DB: UPDATE sessions SET revoked_at=now()
    AUTH-->>FE: 204 No Content
```

## Logout без access token

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service

    FE->>AUTH: POST /auth/logout (без Authorization)
    AUTH-->>FE: 401 UNAUTHORIZED
```

## Связанные требования

- FR-022 - FR-024
- BR-010
- [US-005](../../05-user-stories/us-005-session)
- TC-020, TC-021

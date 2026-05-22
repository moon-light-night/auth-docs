# UML Sequence: обновление access token

Взаимодействие при `POST /auth/refresh`.

## Успешный refresh

```mermaid
sequenceDiagram
    autonumber
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database
    participant TOKEN as Token Service

    FE->>AUTH: POST /auth/refresh {refresh_token}
    AUTH->>DB: SELECT refresh_token BY hash
    DB-->>AUTH: token (status=active, not expired)
    AUTH->>TOKEN: Сгенерировать новый access token
    TOKEN-->>AUTH: access_token (JWT)
    AUTH-->>FE: 200 {access_token, expires_in}
```

## Истёкший refresh token

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/refresh
    AUTH->>DB: SELECT refresh_token
    DB-->>AUTH: token expired
    AUTH-->>FE: 401 REFRESH_TOKEN_EXPIRED
```

## Отозванный refresh token (logout / смена пароля)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/refresh
    AUTH->>DB: SELECT refresh_token
    DB-->>AUTH: status=revoked
    AUTH-->>FE: 401 REFRESH_TOKEN_REVOKED
```

## Неизвестный refresh token

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/refresh
    AUTH->>DB: SELECT refresh_token
    DB-->>AUTH: not found
    AUTH-->>FE: 401 REFRESH_TOKEN_INVALID
```

## Refresh для заблокированного пользователя

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/refresh
    AUTH->>DB: SELECT refresh_token + user status
    DB-->>AUTH: user.status = blocked
    AUTH-->>FE: 403 ACCOUNT_BLOCKED
```

## Связанные требования

- FR-018 — FR-021
- BR-009
- [BPMN: login](../bpmn/login) (выдача refresh при входе)
- TC-007, TC-008, TC-018, TC-019, TC-029

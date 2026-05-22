# UML Sequence: восстановление пароля

Два сценария: запрос сброса и подтверждение нового пароля.

## Запрос восстановления (существующий email)

```mermaid
sequenceDiagram
    autonumber
    actor User as Пользователь
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database
    participant EMAIL as Email Service

    User->>FE: Вводит email
    FE->>AUTH: POST /auth/password-reset/request {email}
    AUTH->>AUTH: Валидация формата email
    AUTH->>DB: SELECT user BY email
    DB-->>AUTH: user found
    AUTH->>DB: INSERT password_reset_token (TTL 30 min)
    AUTH->>EMAIL: Письмо со ссылкой сброса
    AUTH-->>FE: 200 нейтральное сообщение
    FE-->>User: «Если аккаунт существует…»
```

## Запрос восстановления (email не найден)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/password-reset/request
    AUTH->>DB: SELECT user BY email
    DB-->>AUTH: not found
    Note over AUTH: Token не создаётся, письмо не отправляется
    AUTH-->>FE: 200 то же нейтральное сообщение
```

:::info FR-027 / NFR-004
Ответ идентичен случаю с существующим email — перечисление email исключено.
:::

## Подтверждение нового пароля

```mermaid
sequenceDiagram
    autonumber
    actor User as Пользователь
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    User->>FE: Новый пароль + token из ссылки
    FE->>AUTH: POST /auth/password-reset/confirm {token, password}
    AUTH->>AUTH: Валидация пароля (BR-002, BR-003)
    AUTH->>DB: SELECT password_reset_token
    DB-->>AUTH: token valid, not used
    AUTH->>DB: UPDATE user.password_hash
    AUTH->>DB: UPDATE token.used_at
    AUTH->>DB: REVOKE all refresh_tokens for user
    AUTH-->>FE: 200 успех
    FE-->>User: «Войдите с новым паролем»
```

## Истёкший или использованный token

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/password-reset/confirm
    AUTH->>DB: SELECT password_reset_token
    alt token expired
        AUTH-->>FE: 400 TOKEN_EXPIRED
    else token already used
        AUTH-->>FE: 400 TOKEN_ALREADY_USED
    end
```

## Связанные требования

- FR-025 — FR-030
- [US-003](../../05-user-stories/us-003-password-reset)
- [BPMN: восстановление пароля](../bpmn/password-reset)
- TC-009, TC-010, TC-022 — TC-024

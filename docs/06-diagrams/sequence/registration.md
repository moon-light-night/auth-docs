# UML Sequence: регистрация пользователя

Взаимодействие при `POST /auth/register`.

## Успешная регистрация

```mermaid
sequenceDiagram
    autonumber
    actor User as Пользователь
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database
    participant EMAIL as Email Service

    User->>FE: Вводит email и пароль
    FE->>AUTH: POST /auth/register {email, password}
    AUTH->>AUTH: Валидация email и пароля
    AUTH->>DB: SELECT user BY email
    DB-->>AUTH: not found
    AUTH->>DB: INSERT user (status=email_pending)
    AUTH->>DB: INSERT email_verification_token
    AUTH->>EMAIL: Отправить письмо подтверждения
    EMAIL-->>AUTH: OK
    AUTH-->>FE: 201 {user, message}
    FE-->>User: «Подтвердите email»
```

## Email уже занят

```mermaid
sequenceDiagram
    autonumber
    participant FE as Frontend
    participant AUTH as Auth Service
    participant DB as Database

    FE->>AUTH: POST /auth/register
    AUTH->>DB: SELECT user BY email
    DB-->>AUTH: user exists
    AUTH-->>FE: 409 EMAIL_ALREADY_EXISTS
```

## Ошибка валидации

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant AUTH as Auth Service

    FE->>AUTH: POST /auth/register (невалидные данные)
    AUTH->>AUTH: Валидация — ошибка
    AUTH-->>FE: 400 VALIDATION_ERROR
```

## Связанные требования

- FR-001 — FR-007
- [US-001](../../05-user-stories/us-001-registration)
- [BPMN: регистрация](../bpmn/registration)
- TC-001 — TC-003, TC-011, TC-012

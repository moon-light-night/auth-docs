# BPMN: восстановление пароля

:::tip draw.io
Схемы в diagrams.net: [bpmn-password-reset.drawio](/diagrams/bpmn-password-reset.drawio) — 2 страницы (запрос + подтверждение). Исходник: `assets/diagrams/`.
:::

:::note
Ниже — Mermaid для просмотра в документации. Для редактирования — draw.io.
:::

Процесс состоит из двух подпроцессов: **запрос восстановления** и **подтверждение нового пароля**.

## Подпроцесс 1: запрос восстановления пароля

```mermaid
flowchart TD
    Start((Start)) --> OpenForm[Пользователь открывает форму восстановления]
    OpenForm --> EnterEmail[Пользователь вводит email]
    EnterEmail --> Submit[Frontend отправляет POST /auth/password-reset/request]
    Submit --> ValidateEmail{Формат email валиден?}

    ValidateEmail -- Нет --> ValidationError[Показать ошибку валидации]
    ValidationError --> End1((End))

    ValidateEmail -- Да --> LookupUser{Email существует в БД?}
    LookupUser -- Да --> CreateToken[Создать password_reset_token TTL 30 мин]
    CreateToken --> SendEmail[Отправить письмо со ссылкой]
    LookupUser -- Нет --> SkipAction[Не создавать token и не отправлять письмо]

    SendEmail --> NeutralMsg[Показать нейтральное сообщение]
    SkipAction --> NeutralMsg
    NeutralMsg --> End2((End))
```

:::info NFR-004 / FR-027
Независимо от того, найден email или нет, пользователь всегда видит одно и то же нейтральное сообщение («Если аккаунт существует, инструкция отправлена на email»).
:::

## Подпроцесс 2: смена пароля по token

```mermaid
flowchart TD
    Start2((Start)) --> OpenLink[Пользователь переходит по ссылке из письма]
    OpenLink --> OpenForm2[Открывает форму нового пароля]
    OpenForm2 --> EnterPwd[Вводит новый пароль]
    EnterPwd --> Submit2[Frontend отправляет POST /auth/password-reset/confirm]
    Submit2 --> ValidatePwd{Пароль валиден?}

    ValidatePwd -- Нет --> PwdError[Ошибка валидации пароля]
    PwdError --> End3((End))

    ValidatePwd -- Да --> CheckToken{Token валиден и не истёк?}
    CheckToken -- Нет --> TokenError[Ошибка: token недействителен]
    TokenError --> End4((End))

    CheckToken -- Да --> UpdatePwd[Обновить password_hash пользователя]
    UpdatePwd --> MarkTokenUsed[Пометить token как использованный]
    MarkTokenUsed --> RevokeRefresh[Отозвать все активные refresh token]
    RevokeRefresh --> ShowSuccess[Показать успех, предложить войти]
    ShowSuccess --> End5((End))
```

## Описание шагов

| Шаг | Компонент | Действие |
| --- | --------- | -------- |
| POST /auth/password-reset/request | Auth Service | Валидация email, поиск пользователя, создание token (BR-007) |
| Отправка письма | Email Service | Ссылка с password reset token |
| POST /auth/password-reset/confirm | Auth Service | Проверка token, смена пароля, отзыв refresh token (BR-011) |

## Связанные требования

- FR-025 — FR-030
- BR-002, BR-003, BR-007, BR-011
- NFR-004
- [US-003](../../05-user-stories/us-003-password-reset)
- TC-009, TC-010

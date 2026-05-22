# BPMN: вход в систему (login)

:::tip draw.io
Схема в diagrams.net: [bpmn-login.drawio](/diagrams/bpmn-login.drawio) (исходник: `assets/diagrams/`).
:::

:::note
BPMN-подобная Mermaid-схема для документации. Редактирование — в draw.io.
:::

```mermaid
flowchart TD
    Start((Start)) --> OpenForm[Пользователь открывает форму входа]
    OpenForm --> FillForm[Вводит email и пароль]
    FillForm --> Submit[Frontend отправляет POST /auth/login]
    Submit --> FindUser{Пользователь найден?}

    FindUser -- Нет --> InvalidCreds[Вернуть 401 INVALID_CREDENTIALS]
    InvalidCreds --> End1((End))

    FindUser -- Да --> CheckStatus{Статус пользователя?}
    CheckStatus -- email_pending --> EmailNotConfirmed[403 EMAIL_NOT_CONFIRMED]
    EmailNotConfirmed --> End2((End))
    CheckStatus -- blocked --> AccountBlocked[403 ACCOUNT_BLOCKED]
    AccountBlocked --> End3((End))

    CheckStatus -- active --> CheckPassword{Пароль верный?}
    CheckPassword -- Нет --> IncAttempts[Увеличить failed_login_attempts]
    IncAttempts --> CheckBlock{Попыток >= 5?}
    CheckBlock -- Да --> SetBlocked[Установить status = blocked]
    SetBlocked --> RevokeRefresh[Отозвать активные refresh token]
    RevokeRefresh --> BlockedResp[403 ACCOUNT_BLOCKED]
    BlockedResp --> End4((End))
    CheckBlock -- Нет --> WrongPwd[401 INVALID_CREDENTIALS]
    WrongPwd --> End5((End))

    CheckPassword -- Да --> GenTokens[Сгенерировать access и refresh token]
    GenTokens --> CreateSession[Создать session и refresh_token в БД]
    CreateSession --> ResetAttempts[Сбросить failed_login_attempts = 0]
    ResetAttempts --> ReturnTokens[200: вернуть токены]
    ReturnTokens --> Dashboard[Переход в личный кабинет]
    Dashboard --> End6((End))
```

## Альтернативные потоки

| Ветка | HTTP | Код | Требования |
| ----- | ---- | --- | ---------- |
| Email не подтверждён | 403 | `EMAIL_NOT_CONFIRMED` | FR-014 |
| Аккаунт заблокирован | 403 | `ACCOUNT_BLOCKED` | FR-015 |
| Неверный пароль | 401 | `INVALID_CREDENTIALS` | FR-016 |
| Блокировка на 5-й неудачной попытке | 403 | `ACCOUNT_BLOCKED` | FR-017, BR-006 |
| Успешный вход | 200 | access + refresh token | FR-011 — FR-013 |

:::info
При несуществующем email возвращается тот же `INVALID_CREDENTIALS`, что и при неверном пароле (без раскрытия факта регистрации).
:::

## Связанные требования

- FR-011 — FR-017
- [US-002](../../05-user-stories/us-002-login)
- [Sequence: login](../sequence/login)
- TC-004 — TC-006, TC-016, TC-017

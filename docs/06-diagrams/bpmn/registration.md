# BPMN: регистрация пользователя

:::tip draw.io
Схема в формате diagrams.net: [bpmn-registration.drawio](/diagrams/bpmn-registration.drawio) (исходник: `assets/diagrams/`). Открыть на [app.diagrams.net](https://app.diagrams.net/).
:::

:::note
Ниже — BPMN-подобная Mermaid-схема для просмотра в документации. Для редактирования используйте draw.io.
:::

```mermaid
flowchart TD
    Start((Start)) --> OpenForm[Пользователь открывает форму регистрации]
    OpenForm --> FillForm[Пользователь вводит email и пароль]
    FillForm --> Submit[Frontend отправляет POST /auth/register]
    Submit --> Validate{Данные валидны?}

    Validate -- Нет --> ValidationError[Показать ошибку валидации]
    ValidationError --> End1((End))

    Validate -- Да --> CheckEmail{Email свободен?}
    CheckEmail -- Нет --> EmailExists[Вернуть ошибку: email уже используется]
    EmailExists --> End2((End))

    CheckEmail -- Да --> CreateUser[Создать пользователя со статусом email_pending]
    CreateUser --> CreateToken[Создать token подтверждения email]
    CreateToken --> SendEmail[Отправить письмо подтверждения]
    SendEmail --> ShowSuccess[Показать сообщение: подтвердите email]
    ShowSuccess --> End3((End))
```

## Связанные требования

- FR-001 — FR-007
- US-001

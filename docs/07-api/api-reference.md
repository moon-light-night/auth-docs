# API Reference

Базовый URL: `https://api.example.com/v1`

Все запросы и ответы — `application/json`. Ошибки возвращаются в едином формате.

## Общие соглашения

### Формат ошибки

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Человекочитаемое описание"
  }
}
```

### Коды ошибок

| Код | HTTP | Описание |
| --- | ---- | -------- |
| `VALIDATION_ERROR` | 400 | Невалидные входные данные |
| `INVALID_CREDENTIALS` | 401 | Неверный email или пароль |
| `UNAUTHORIZED` | 401 | Отсутствует или невалидный access token |
| `EMAIL_ALREADY_EXISTS` | 409 | Email уже зарегистрирован |
| `EMAIL_NOT_CONFIRMED` | 403 | Email не подтверждён |
| `ACCOUNT_BLOCKED` | 403 | Аккаунт заблокирован |
| `TOKEN_EXPIRED` | 400 | Token истёк |
| `TOKEN_ALREADY_USED` | 400 | Token уже использован |
| `TOKEN_INVALID` | 400 | Одноразовый token не найден или невалиден |
| `REFRESH_TOKEN_EXPIRED` | 401 | Refresh token истек |
| `REFRESH_TOKEN_REVOKED` | 401 | Refresh token отозван |
| `REFRESH_TOKEN_INVALID` | 401 | Refresh token не найден |

### Сроки жизни токенов

| Токен | Срок | Правило |
| ----- | ---- | ------- |
| Access token (JWT) | 15 минут | NFR-002 |
| Refresh token | 30 дней | BR-009 |
| Email verification token | 24 часа | BR-008 |
| Password reset token | 30 минут | BR-007 |

### Политика ролей (RBAC)

В текущем API используется ролевая модель с базовой ролью `user`.

| Endpoint | Доступ по роли | Примечание |
| -------- | -------------- | ---------- |
| `POST /auth/register` | Public | Роль назначается после успешной регистрации (FR-034) |
| `POST /auth/email/confirm` | Public | Доступ по одноразовому token |
| `POST /auth/login` | Public | Роль не требуется до аутентификации |
| `POST /auth/password-reset/request` | Public | Роль не требуется |
| `POST /auth/password-reset/confirm` | Public | Доступ по одноразовому token |
| `POST /auth/refresh` | `user` | Проверка роли после поиска refresh token и пользователя |
| `POST /auth/logout` | `user` | Требуется валидный access token пользователя |
| `GET /users/me` | `user` | Доступ к собственному профилю |

Роль `admin` зарезервирована для административных операций и используется в backend-логике при расширении API.

### Валидация пароля

- Минимум 8 символов (BR-002)
- Хотя бы одна буква и одна цифра (BR-003)

---

## POST /auth/register

Регистрация нового пользователя.

**Требования:** FR-001 — FR-007

### Request

```json
{
  "email": "user@example.com",
  "password": "Secret123"
}
```

| Поле | Тип | Обязательное | Правила |
| ---- | --- | ------------ | ------- |
| `email` | string | да | Формат email, unique (BR-001) |
| `password` | string | да | BR-002, BR-003 |

### Response 201 Created

```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "status": "email_pending"
  },
  "message": "Подтвердите email. Письмо отправлено."
}
```

### Ошибки

| HTTP | Код | Условие |
| ---- | --- | ------- |
| 400 | `VALIDATION_ERROR` | Невалидный email или пароль |
| 409 | `EMAIL_ALREADY_EXISTS` | Email уже зарегистрирован |

---

## POST /auth/email/confirm

Подтверждение email по одноразовому token.

**Требования:** FR-008 — FR-010

### Request

```json
{
  "token": "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
}
```

### Response 200 OK

```json
{
  "message": "Email успешно подтверждён",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "status": "active"
  }
}
```

### Ошибки

| HTTP | Код | Условие |
| ---- | --- | ------- |
| 400 | `TOKEN_EXPIRED` | Token истёк (BR-008) |
| 400 | `TOKEN_ALREADY_USED` | Token уже использован |
| 400 | `TOKEN_INVALID` | Token не найден |

---

## POST /auth/login

Вход по email и паролю.

**Требования:** FR-011 — FR-017

### Request

```json
{
  "email": "user@example.com",
  "password": "Secret123"
}
```

### Response 200 OK

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4...",
  "token_type": "Bearer",
  "expires_in": 900
}
```

| Поле | Описание |
| ---- | -------- |
| `access_token` | JWT, 15 мин |
| `refresh_token` | Opaque token, 30 дней, хранится в БД |
| `expires_in` | Время жизни access token в секундах |

### Ошибки

| HTTP | Код | Условие |
| ---- | --- | ------- |
| 401 | `INVALID_CREDENTIALS` | Неверный пароль (FR-016) |
| 403 | `EMAIL_NOT_CONFIRMED` | status = `email_pending` |
| 403 | `ACCOUNT_BLOCKED` | status = `blocked` |

---

## POST /auth/refresh

Обновление access token.

**Требования:** FR-018 — FR-021

### Request

```json
{
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
```

### Response 200 OK

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 900
}
```

### Ошибки

| HTTP | Код | Условие |
| ---- | --- | ------- |
| 401 | `REFRESH_TOKEN_EXPIRED` | Истёк (BR-009) |
| 401 | `REFRESH_TOKEN_REVOKED` | Отозван (logout / смена пароля) |
| 401 | `REFRESH_TOKEN_INVALID` | Не найден в БД |
| 403 | `ACCOUNT_BLOCKED` | Пользователь заблокирован |

---

## POST /auth/logout

Выход из системы. Требуется access token.

**Требования:** FR-022 — FR-024, BR-010

### Headers

```
Authorization: Bearer {access_token}
```

### Request

```json
{
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
```

### Response 204 No Content

Тело ответа пустое. Refresh token отозван, сессия завершена.

### Ошибки

| HTTP | Код | Условие |
| ---- | --- | ------- |
| 401 | `UNAUTHORIZED` | Невалидный access token |

---

## POST /auth/password-reset/request

Запрос восстановления пароля.

**Требования:** FR-025 — FR-027, NFR-004

### Request

```json
{
  "email": "user@example.com"
}
```

### Response 200 OK

```json
{
  "message": "Если аккаунт с таким email существует, инструкция отправлена."
}
```

:::info
Ответ всегда одинаковый — наличие email в системе не раскрывается (FR-027).
:::

### Ошибки

| HTTP | Код | Условие |
| ---- | --- | ------- |
| 400 | `VALIDATION_ERROR` | Невалидный формат email |

---

## POST /auth/password-reset/confirm

Установка нового пароля по token.

**Требования:** FR-028 — FR-030, BR-011

### Request

```json
{
  "token": "reset-token-from-email",
  "password": "NewSecret456"
}
```

### Response 200 OK

```json
{
  "message": "Пароль успешно изменён. Войдите с новым паролем."
}
```

После успеха все активные refresh token пользователя отзываются.

### Ошибки

| HTTP | Код | Условие |
| ---- | --- | ------- |
| 400 | `VALIDATION_ERROR` | Пароль не соответствует BR-002, BR-003 |
| 400 | `TOKEN_EXPIRED` | Истёк (BR-007) |
| 400 | `TOKEN_ALREADY_USED` | Уже использован |
| 400 | `TOKEN_INVALID` | Не найден |

---

## GET /users/me

Профиль текущего пользователя.

**Требования:** FR-031, FR-032

### Headers

```
Authorization: Bearer {access_token}
```

### Response 200 OK

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "status": "active",
  "created_at": "2026-05-21T10:00:00Z"
}
```

### Ошибки

| HTTP | Код | Условие |
| ---- | --- | ------- |
| 401 | `UNAUTHORIZED` | Нет или невалидный access token |
| 403 | `EMAIL_NOT_CONFIRMED` | status = `email_pending` |
| 403 | `ACCOUNT_BLOCKED` | status = `blocked` |

---

## Связанные артефакты

- [OpenAPI YAML](./openapi/openapi.yaml)
- [ERD](../06-diagrams/erd/data-model)

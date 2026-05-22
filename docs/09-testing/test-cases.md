# Тест-кейсы

Набор тест-кейсов для Auth Service. Покрытие требований — в [матрице трассировки](../10-traceability/requirements-matrix).

**Легенда типов:** Positive | Negative | Security

---

## Регистрация

| ID | Название | Предусловия | Шаги | Ожидаемый результат | Тип |
| -- | -------- | ----------- | ---- | ------------------- | --- |
| TC-001 | Успешная регистрация | Email отсутствует | 1. POST `/auth/register` с валидным email и паролем | 201, user.status=`email_pending`, письмо отправлено | Positive |
| TC-002 | Регистрация с существующим email | Email зарегистрирован | 1. POST `/auth/register` с существующим email | 409 `EMAIL_ALREADY_EXISTS` | Negative |
| TC-003 | Регистрация с невалидным email | — | 1. POST `/auth/register`, email без `@` | 400 `VALIDATION_ERROR` | Negative |
| TC-011 | Регистрация со слабым паролем | — | 1. POST `/auth/register`, пароль `12345678` (без букв) | 400 `VALIDATION_ERROR` | Negative |
| TC-012 | Регистрация с коротким паролем | — | 1. POST `/auth/register`, пароль `Ab1` (менее 8 символов) | 400 `VALIDATION_ERROR` | Negative |

---

## Подтверждение email

| ID | Название | Предусловия | Шаги | Ожидаемый результат | Тип |
| -- | -------- | ----------- | ---- | ------------------- | --- |
| TC-013 | Успешное подтверждение email | Пользователь `email_pending`, валидный token | 1. POST `/auth/email/confirm` с token | 200, status=`active` | Positive |
| TC-014 | Подтверждение с истёкшим token | Token старше 24 ч | 1. POST `/auth/email/confirm` | 400 `TOKEN_EXPIRED` | Negative |
| TC-015 | Повторное использование token | Token уже использован | 1. POST `/auth/email/confirm` второй раз | 400 `TOKEN_ALREADY_USED` | Negative |

---

## Авторизация (login)

| ID | Название | Предусловия | Шаги | Ожидаемый результат | Тип |
| -- | -------- | ----------- | ---- | ------------------- | --- |
| TC-004 | Успешный вход | Пользователь `active` | 1. POST `/auth/login` с верным паролем | 200, access + refresh token, счётчик попыток = 0 | Positive |
| TC-005 | Вход с неверным паролем | Пользователь `active` | 1. POST `/auth/login` с неверным паролем | 401 `INVALID_CREDENTIALS`, счётчик +1 | Negative |
| TC-006 | Блокировка на 5-й неудачной попытке | Пользователь `active` | 1. Четыре раза POST `/auth/login` с неверным паролем 2. 5-й POST `/auth/login` с неверным паролем | На 1-4 запросах `401 INVALID_CREDENTIALS`; на 5-м — `403 ACCOUNT_BLOCKED`, status=`blocked`, активные refresh token отозваны | Security |
| TC-016 | Вход без подтверждения email | Пользователь `email_pending` | 1. POST `/auth/login` | 403 `EMAIL_NOT_CONFIRMED` | Negative |
| TC-017 | Вход заблокированного аккаунта | Пользователь `blocked` | 1. POST `/auth/login` | 403 `ACCOUNT_BLOCKED` | Negative |
| TC-031 | Вход с несуществующим email | Email не зарегистрирован | 1. POST `/auth/login` с произвольным email и паролем | 401 `INVALID_CREDENTIALS`, без раскрытия наличия email | Security |

---

## Refresh token

| ID | Название | Предусловия | Шаги | Ожидаемый результат | Тип |
| -- | -------- | ----------- | ---- | ------------------- | --- |
| TC-007 | Refresh с валидным token | Активный refresh token | 1. POST `/auth/refresh` | 200, новый access token | Positive |
| TC-008 | Refresh с истёкшим token | Token старше 30 дней | 1. POST `/auth/refresh` | 401 `REFRESH_TOKEN_EXPIRED` | Negative |
| TC-018 | Refresh после logout | Token отозван при logout | 1. POST `/auth/refresh` | 401 `REFRESH_TOKEN_REVOKED` | Negative |
| TC-019 | Refresh с несуществующим token | — | 1. POST `/auth/refresh` с произвольным token | 401 `REFRESH_TOKEN_INVALID` | Negative |
| TC-029 | Refresh для заблокированного пользователя | Пользователь `blocked`, есть refresh token | 1. POST `/auth/refresh` | 403 `ACCOUNT_BLOCKED` | Security |

---

## Logout

| ID | Название | Предусловия | Шаги | Ожидаемый результат | Тип |
| -- | -------- | ----------- | ---- | ------------------- | --- |
| TC-020 | Успешный logout | Активная сессия, access + refresh token | 1. POST `/auth/logout` с Bearer и refresh_token | 204, refresh отозван, session.revoked_at заполнен | Positive |
| TC-021 | Logout без access token | — | 1. POST `/auth/logout` без Authorization | 401 `UNAUTHORIZED` | Negative |

---

## Восстановление пароля

| ID | Название | Предусловия | Шаги | Ожидаемый результат | Тип |
| -- | -------- | ----------- | ---- | ------------------- | --- |
| TC-009 | Запрос для существующего email | Email в системе | 1. POST `/auth/password-reset/request` | 200, нейтральное сообщение, token в БД, письмо | Positive |
| TC-010 | Запрос для несуществующего email | Email отсутствует | 1. POST `/auth/password-reset/request` | 200, то же сообщение, token не создан | Security |
| TC-022 | Смена пароля по валидному token | Валидный reset token | 1. POST `/auth/password-reset/confirm` с token и новым паролем | 200, пароль обновлён, refresh token отозваны | Positive |
| TC-023 | Смена пароля с истёкшим token | Token старше 30 мин | 1. POST `/auth/password-reset/confirm` | 400 `TOKEN_EXPIRED` | Negative |
| TC-024 | Повторное использование reset token | Token уже использован | 1. POST `/auth/password-reset/confirm` повторно | 400 `TOKEN_ALREADY_USED` | Negative |

---

## Профиль пользователя

| ID | Название | Предусловия | Шаги | Ожидаемый результат | Тип |
| -- | -------- | ----------- | ---- | ------------------- | --- |
| TC-025 | Получение профиля | Пользователь `active`, валидный access token | 1. GET `/users/me` с Bearer | 200, id, email, status, created_at | Positive |
| TC-026 | Профиль без токена | — | 1. GET `/users/me` без Authorization | 401 `UNAUTHORIZED` | Negative |
| TC-027 | Профиль с истёкшим access token | Access token истёк | 1. GET `/users/me` | 401 `UNAUTHORIZED` | Negative |
| TC-028 | Профиль при email_pending | status=`email_pending`, валидный JWT (edge) | 1. GET `/users/me` | 403 `EMAIL_NOT_CONFIRMED` | Negative |
| TC-030 | Профиль при blocked | status=`blocked`, валидный JWT (edge) | 1. GET `/users/me` | 403 `ACCOUNT_BLOCKED` | Negative |

---

## Роли, попытки входа и аудит

| ID | Название | Предусловия | Шаги | Ожидаемый результат | Тип |
| -- | -------- | ----------- | ---- | ------------------- | --- |
| TC-032 | Назначение базовой роли при регистрации | В `roles` есть запись `user` | 1. POST `/auth/register` валидными данными | Для нового пользователя создана запись в `user_roles` с ролью `user` | Positive |
| TC-033 | Запрет дублирования ролей | В `roles` уже есть `user` | 1. INSERT роли `user` повторно | Ошибка уникальности `roles_name_unique` | Negative |
| TC-034 | Логирование неуспешного login | Пользователь `active` | 1. POST `/auth/login` с неверным паролем | В `login_attempts` добавлена запись `is_success=false` с `failure_reason` | Security |
| TC-035 | Аудит блокировки аккаунта | Пользователь достигает порога блокировки | 1. Выполнить сценарий TC-006 | В `audit_logs` добавлена запись `action=account_blocked` с метаданными | Security |

---

## Сводка покрытия

| Тип | Количество |
| --- | ---------- |
| Positive | 9 |
| Negative | 20 |
| Security | 6 |
| **Всего** | **35** |

См. [матрицу трассировки](../10-traceability/requirements-matrix) для связи FR → TC.

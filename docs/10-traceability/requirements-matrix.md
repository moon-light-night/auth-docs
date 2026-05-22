# Матрица трассировки требований

Связь требований с User Stories (US), API, тест-кейсами (TC) и чек-листами.

## Сводка покрытия

| Тип | Всего | С US | С TC / чек-листом |
| --- | ----- | ---- | ----------------- |
| FR | 36 | 36 | 36 |
| NFR | 11 | — | 8 (частично через CL) |
| BR | 14 | — | 14 (через FR) |
| BREQ | 9 | — | 9 (через FR) |

**FR → TC:** 36/36 (100%).
**NFR → проверка:** см. [таблицу NFR](#nfr--tc--чек-лист). Формулировка «100%» относится только к **FR**.

---

## FR → US → API → TC

### Регистрация

| FR | Требование (кратко) | US | API | TC |
| -- | ------------------- | -- | --- | -- |
| FR-001 | Регистрация по email и паролю | US-001 | POST `/auth/register` | TC-001 |
| FR-002 | Уникальность email | US-001 | POST `/auth/register` | TC-002 |
| FR-003 | Валидация email | US-001 | POST `/auth/register` | TC-003 |
| FR-004 | Валидация пароля | US-001 | POST `/auth/register` | TC-011, TC-012 |
| FR-005 | Статус `email_pending` | US-001 | POST `/auth/register` | TC-001 |
| FR-006 | Письмо подтверждения | US-001 | POST `/auth/register` | TC-001 |
| FR-007 | Запрет при занятом email | US-001 | POST `/auth/register` | TC-002 |

### Подтверждение email

| FR | Требование (кратко) | US | API | TC |
| -- | ------------------- | -- | --- | -- |
| FR-008 | Confirm по token | US-004 | POST `/auth/email/confirm` | TC-013 |
| FR-009 | Статус `active` | US-004 | POST `/auth/email/confirm` | TC-013 |
| FR-010 | Отклонение невалидного token | US-004 | POST `/auth/email/confirm` | TC-014, TC-015 |

### Авторизация

| FR | Требование (кратко) | US | API | TC |
| -- | ------------------- | -- | --- | -- |
| FR-011 | Вход по email и паролю | US-002 | POST `/auth/login` | TC-004, TC-031 |
| FR-012 | Проверка password_hash | US-002 | POST `/auth/login` | TC-004, TC-005 |
| FR-013 | access + refresh token | US-002 | POST `/auth/login` | TC-004 |
| FR-014 | Запрет при `email_pending` | US-002 | POST `/auth/login` | TC-016 |
| FR-015 | Запрет при `blocked` | US-002 | POST `/auth/login` | TC-017 |
| FR-016 | Счётчик неудачных попыток | US-002 | POST `/auth/login` | TC-005 |
| FR-017 | Блокировка после 5 попыток + отзыв refresh | US-002 | POST `/auth/login` | TC-006, TC-029 |

### Refresh token

| FR | Требование (кратко) | US | API | TC |
| -- | ------------------- | -- | --- | -- |
| FR-018 | Обновление access token | US-005 | POST `/auth/refresh` | TC-007 |
| FR-019 | Refresh token в БД | US-005 | POST `/auth/refresh` | TC-007, TC-019 |
| FR-020 | Отклонение invalid/expired/blocked | US-005 | POST `/auth/refresh` | TC-008, TC-018, TC-019, TC-029 |
| FR-021 | Новый access token | US-005 | POST `/auth/refresh` | TC-007 |

### Logout

| FR | Требование (кратко) | US | API | TC |
| -- | ------------------- | -- | --- | -- |
| FR-022 | Выход | US-005 | POST `/auth/logout` | TC-020, TC-021 |
| FR-023 | Отзыв refresh | US-005 | POST `/auth/logout` | TC-020, TC-018 |
| FR-024 | Завершение сессии | US-005 | POST `/auth/logout` | TC-020 |

### Восстановление пароля

| FR | Требование (кратко) | US | API | TC |
| -- | ------------------- | -- | --- | -- |
| FR-025 | Запрос восстановления | US-003 | POST `/auth/password-reset/request` | TC-009 |
| FR-026 | Письмо если email есть | US-003 | POST `/auth/password-reset/request` | TC-009 |
| FR-027 | Не раскрывать email | US-003 | POST `/auth/password-reset/request` | TC-010 |
| FR-028 | Смена пароля по token | US-003 | POST `/auth/password-reset/confirm` | TC-022 |
| FR-029 | Отклонение невалидного token | US-003 | POST `/auth/password-reset/confirm` | TC-023, TC-024 |
| FR-030 | Отзыв refresh при смене пароля | US-003 | POST `/auth/password-reset/confirm` | TC-022 |

### Профиль

| FR | Требование (кратко) | US | API | TC |
| -- | ------------------- | -- | --- | -- |
| FR-031 | GET профиля | US-006 | GET `/users/me` | TC-025 |
| FR-032 | Запрет без access token и по статусу | US-006 | GET `/users/me` | TC-026, TC-027, TC-028, TC-030 |

### Роли, попытки входа и аудит

| FR | Требование (кратко) | US | API | TC |
| -- | ------------------- | -- | --- | -- |
| FR-033 | Хранение ролей в `roles` и `user_roles` | US-007 | Backend/DB | TC-032, TC-033 |
| FR-034 | Назначение роли `user` при регистрации | US-007 | POST `/auth/register` + Backend/DB | TC-032 |
| FR-035 | Логирование каждой попытки входа | US-007 | POST `/auth/login` + Backend/DB | TC-034 |
| FR-036 | Аудит security-событий в `audit_logs` | US-007 | Backend/DB | TC-035 |

---

## BREQ → FR

| BREQ | FR |
| ---- | -- |
| BREQ-001 | FR-001 — FR-007 |
| BREQ-002 | FR-008 — FR-010, FR-014 |
| BREQ-003 | FR-011 — FR-021 |
| BREQ-004 | FR-025 — FR-030 |
| BREQ-005 | FR-016, FR-017 |
| BREQ-006 | FR-027, NFR-004 |
| BREQ-007 | FR-022 — FR-024, FR-030 |
| BREQ-008 | FR-033, FR-034 |
| BREQ-009 | FR-035, FR-036, NFR-009, NFR-011 |

---

## BR → FR

| BR | FR |
| -- | -- |
| BR-001 | FR-002, FR-007 |
| BR-002, BR-003 | FR-004, FR-028 |
| BR-004 | FR-014, FR-020, FR-032 |
| BR-005 | FR-009 |
| BR-006 | FR-017 |
| BR-007 | FR-028, FR-029 |
| BR-008 | FR-008, FR-010 |
| BR-009 | FR-018 — FR-020 |
| BR-010 | FR-023 |
| BR-011 | FR-030 |
| BR-012, BR-013 | FR-033, FR-034 |
| BR-014 | FR-035 |

---

## NFR → TC / чек-лист

| NFR | Проверка | Артефакт |
| --- | -------- | -------- |
| NFR-001 | password_hash в DDL, не в API | CL Security #1, DDL |
| NFR-002 | expires_in = 900 | API Reference, TC-004, TC-007 |
| NFR-003 | refresh_tokens в DDL | DDL, TC-007 |
| NFR-004 | TC-010 | TC-010, CL Security #3 |
| NFR-005 | Нагрузочный тест | CL NFR #1 (ручной) |
| NFR-006 | Логи email-сервиса | CL NFR #2 (ручной) |
| NFR-007 | HTTPS | CL Security #10 |
| NFR-008 | openapi.yaml | Файл OpenAPI |
| NFR-009 | Без пароля в логах | CL Security #2 |
| NFR-010 | Backend-валидация | TC-003, TC-011, CL NFR #4 |
| NFR-011 | audit_logs содержит action/metadata/created_at | TC-035, DDL |

CL = [чек-листы](../09-testing/checklists).

---

## Сводка User Stories

| US | Название | FR |
| -- | -------- | -- |
| US-001 | Регистрация | FR-001 — FR-007 |
| US-002 | Авторизация | FR-011 — FR-017 |
| US-003 | Восстановление пароля | FR-025 — FR-030 |
| US-004 | Подтверждение email | FR-008 — FR-010 |
| US-005 | Сессия (refresh, logout) | FR-018 — FR-024 |
| US-006 | Профиль | FR-031, FR-032 |
| US-007 | Роли и аудит безопасности | FR-033 — FR-036 |

---

## Связанные артефакты

- [Бизнес-требования](../04-requirements/business-requirements)
- [Функциональные требования](../04-requirements/functional)
- [Тест-кейсы](../09-testing/test-cases)
- [Чек-листы](../09-testing/checklists)

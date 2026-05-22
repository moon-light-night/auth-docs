# Список API endpoints

Сводная таблица endpoints. Подробное описание request/response — в [API Reference](./api-reference).

| Метод | Endpoint                       | Назначение                      | Аутентификация       |
| ----- | ------------------------------ | ------------------------------- | -------------------- |
| POST  | `/auth/register`               | Регистрация пользователя        | Не требуется         |
| POST  | `/auth/email/confirm`          | Подтверждение email             | Не требуется         |
| POST  | `/auth/login`                  | Вход в систему                  | Не требуется         |
| POST  | `/auth/refresh`                | Обновление access token         | Refresh token        |
| POST  | `/auth/logout`                 | Выход из системы                | Access token         |
| POST  | `/auth/password-reset/request` | Запрос восстановления пароля    | Не требуется         |
| POST  | `/auth/password-reset/confirm` | Подтверждение смены пароля      | Password reset token |
| GET   | `/users/me`                    | Получение текущего пользователя | Access token         |

## Артефакты этапа 3

- [API Reference](./api-reference) — request/response, коды ошибок, сроки токенов
- [OpenAPI YAML](./openapi/openapi.yaml) — машиночитаемая спецификация

## Связанные требования

- FR-001 — FR-032
- NFR-008

# OpenAPI-спецификация

Спецификация REST API Auth Service в формате OpenAPI 3.0 (NFR-008).

## Файл

[openapi.yaml](./openapi.yaml) — полное описание всех 8 endpoints.

## Содержание спецификации

| Раздел | Описание |
| ------ | -------- |
| `paths` | register, email/confirm, login, refresh, logout, password-reset, users/me |
| `components/schemas` | Request/response модели |
| `components/responses` | Стандартные ошибки |
| `securitySchemes` | Bearer JWT (access token) |
| `x-required-role` | Расширение OpenAPI для role-check на защищённых endpoints |

## Role-check в OpenAPI

Для операций с ролевым ограничением используется vendor extension:

```yaml
x-required-role: user
```

В текущей спецификации поле добавлено для:

- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /users/me`

Это поле не входит в стандарт OAS 3.0, но может использоваться:

- в API Gateway/policy-as-code для декларативной авторизации;
- в internal tooling для генерации проверок доступа;
- в тестовых пайплайнах для авто-проверки соответствия RBAC-матрице.

## Просмотр

- Импорт в [Swagger Editor](https://editor.swagger.io/)
- Импорт в Postman / Insomnia
- Локально: `npm run start` и см. [API Reference](../api-reference)

## Связанные артефакты

- [API Reference](../api-reference) — описание request/response на русском

## Связанные требования

- NFR-008
- FR-001 — FR-032

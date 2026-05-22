# US-006. Профиль текущего пользователя

**Как** авторизованный пользователь,
**я хочу** видеть данные своего профиля,
**чтобы** убедиться, что вошёл под правильным аккаунтом.

## Acceptance Criteria

### Успешное получение профиля

```gherkin
Scenario: Получение профиля с валидным access token
  Given пользователь со статусом "active"
  And имеет валидный access token
  When клиент отправляет GET /users/me
  Then система возвращает id, email, status и created_at
```

### Доступ без токена

```gherkin
Scenario: Запрос профиля без авторизации
  Given пользователь не передал access token
  When клиент отправляет GET /users/me
  Then система возвращает 401 UNAUTHORIZED
```

### Email не подтверждён

```gherkin
Scenario: Профиль при неподтверждённом email
  Given пользователь со статусом "email_pending"
  And теоретически имеет access token
  When клиент отправляет GET /users/me
  Then система возвращает 403 EMAIL_NOT_CONFIRMED
```

### Доступ для заблокированного пользователя

```gherkin
Scenario: Профиль при blocked-аккаунте
  Given пользователь со статусом "blocked"
  And имеет валидный access token
  When клиент отправляет GET /users/me
  Then система возвращает 403 ACCOUNT_BLOCKED
```

## Связанные требования

- FR-031, FR-032
- BR-004
- TC-025 — TC-028, TC-030

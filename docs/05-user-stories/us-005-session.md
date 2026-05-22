# US-005. Управление сессией (refresh и logout)

**Как** авторизованный пользователь,
**я хочу** обновлять access token и выходить из системы,
**чтобы** безопасно работать в приложении без повторного ввода пароля.

## Acceptance Criteria

### Обновление access token

```gherkin
Scenario: Успешное обновление access token
  Given пользователь вошёл в систему
  And имеет валидный refresh token
  When клиент отправляет POST /auth/refresh
  Then система возвращает новый access token
  And срок действия указан в expires_in
```

### Refresh после logout

```gherkin
Scenario: Refresh с отозванным token
  Given пользователь выполнил logout
  When клиент отправляет POST /auth/refresh со старым refresh token
  Then система возвращает ошибку REFRESH_TOKEN_REVOKED
```

### Refresh для заблокированного пользователя

```gherkin
Scenario: Refresh при blocked-аккаунте
  Given пользователь получил статус "blocked"
  When клиент отправляет POST /auth/refresh
  Then система возвращает 403 ACCOUNT_BLOCKED
```

### Выход из системы

```gherkin
Scenario: Успешный logout
  Given пользователь авторизован
  When пользователь нажимает "Выйти"
  And клиент отправляет POST /auth/logout с access и refresh token
  Then refresh token отзывается
  And сессия завершается
  And пользователь перенаправляется на страницу входа
```

## Связанные требования

- FR-018 — FR-024
- BR-009, BR-010
- TC-007, TC-008, TC-018, TC-019, TC-020, TC-021, TC-029

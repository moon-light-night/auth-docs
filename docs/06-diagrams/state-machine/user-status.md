# UML State Machine: жизненный цикл пользователя

Диаграмма описывает статусы учётной записи и переходы.

## Диаграмма состояний

```mermaid
stateDiagram-v2
    [*] --> email_pending: Регистрация FR-005

    email_pending --> active: Подтверждение email FR-009
    email_pending --> email_pending: Повторная отправка письма

    active --> blocked: 5 неудачных login FR-017
    active --> active: Успешный login, сброс счётчика

    blocked --> active: Разблокировка администратором

    note right of email_pending
        Login: 403 FR-014
        /users/me: 403 BR-004
    end note

    note right of active
        Login, refresh, logout, профиль
    end note

    note right of blocked
        Login: 403 FR-015
        Refresh: 403 ACCOUNT_BLOCKED
        см. политику ниже
    end note
```

## Политика при блокировке

| Действие | Поведение | Требование |
| -------- | --------- | ---------- |
| Login | Запрещён (`403 ACCOUNT_BLOCKED`) | FR-015 |
| `POST /auth/refresh` | Запрещён (`403 ACCOUNT_BLOCKED`) | FR-020, BR-004 |
| Существующий refresh token | Отзывается при установке `status=blocked` | FR-017, BR-006 |
| GET `/users/me` с валидным access | Запрещён (`403 ACCOUNT_BLOCKED`) | FR-032, BR-004 |

## Таблица состояний

| Статус | Описание | Допустимые действия |
| ------ | -------- | ------------------- |
| `email_pending` | Email не подтверждён | Confirm email; login запрещён |
| `active` | Аккаунт активен | Login, refresh, logout, профиль, reset password |
| `blocked` | Brute force (5 попыток) | Login, refresh и профиль запрещены |

## Таблица переходов

| Из | В | Событие | Требование |
| -- | - | ------- | ---------- |
| — | `email_pending` | Регистрация | FR-005 |
| `email_pending` | `active` | Confirm email | FR-008, FR-009 |
| `active` | `blocked` | `failed_login_attempts` ≥ 5 | FR-017, BR-006 |
| `active` | `active` | Успешный login | Сброс счётчика |
| `blocked` | `active` | Разблокировка администратором | Политика эксплуатации |

## Связанные артефакты

- [BPMN: login](../bpmn/login)
- [Use Case](../use-case) — UC9 Автоблокировка
- [ERD](../erd/data-model)

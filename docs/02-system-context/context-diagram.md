# Контекстная диаграмма

## 2.1. Контекстная диаграмма

```mermaid
flowchart LR
    User[Пользователь] --> FE[Frontend Web App]
    FE --> AUTH[Auth Service]
    AUTH --> DB[(Database)]
    AUTH --> EMAIL[External Email Service]
    AUTH --> TOKEN[Token Service]

    TOKEN --> AUTH
    EMAIL --> User
```

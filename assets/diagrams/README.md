# Внешние диаграммы (draw.io)

BPMN-процессы экспортированы в формат [diagrams.net / draw.io](https://app.diagrams.net/).

## Файлы

| Файл | Процесс | Страницы |
| ---- | ------- | -------- |
| [bpmn-registration.drawio](./bpmn-registration.drawio) | Регистрация пользователя | 1 |
| [bpmn-login.drawio](./bpmn-login.drawio) | Вход в систему | 1 |
| [bpmn-password-reset.drawio](./bpmn-password-reset.drawio) | Восстановление пароля | 2 (запрос + смена пароля) |

Копии для скачивания с сайта документации: `/diagrams/*.drawio` (каталог `static/diagrams/`).

## Как открыть

1. Перейти на [app.diagrams.net](https://app.diagrams.net/)
2. **File → Open from → Device** (или перетащить файл)
3. Выбрать `.drawio` файл из этого каталога

Либо в VS Code с расширением **Draw.io Integration**.

## Перегенерация

При изменении Mermaid-схем в `docs/06-diagrams/bpmn/`:

```bash
node scripts/generate-drawio-bpmn.mjs
```

## Другие форматы

| Формат | Назначение |
| ------ | ---------- |
| `.drawio` | Редактирование в diagrams.net |
| `.bpmn` | Camunda Modeler |
| `.png`, `.svg` | Экспорт из draw.io: File → Export as |

Inline Mermaid остаётся в `docs/06-diagrams/bpmn/*.md`.

-- Auth Service — PostgreSQL DDL (UP)
-- Соответствует ERD: docs/06-diagrams/erd/data-model.md
-- Требуется PostgreSQL 13+.
-- Скрипт идемпотентный: безопасно запускать повторно.

\ir migrations/001_precheck_and_types.up.sql
\ir migrations/002_users.up.sql
\ir migrations/003_sessions_and_tokens.up.sql
\ir migrations/004_users_updated_at_trigger.up.sql
\ir migrations/005_rbac_and_audit.up.sql

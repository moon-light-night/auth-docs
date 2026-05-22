-- Auth Service — PostgreSQL DDL (DOWN)
-- Откат схемы в порядке, обратном применению миграций.
-- Скрипт идемпотентный: безопасно запускать повторно.

\ir migrations/005_rbac_and_audit.down.sql
\ir migrations/004_users_updated_at_trigger.down.sql
\ir migrations/003_sessions_and_tokens.down.sql
\ir migrations/002_users.down.sql
\ir migrations/001_precheck_and_types.down.sql

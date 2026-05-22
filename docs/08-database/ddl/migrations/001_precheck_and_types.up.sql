-- 001_precheck_and_types.up.sql
-- Требуется PostgreSQL 13+

DO $$
BEGIN
    IF current_setting('server_version_num')::INTEGER < 130000 THEN
        RAISE EXCEPTION 'PostgreSQL 13+ is required. Current version: %',
            current_setting('server_version');
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_status') THEN
        CREATE TYPE user_status AS ENUM (
            'email_pending',
            'active',
            'blocked'
        );
    END IF;
END
$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'refresh_token_status') THEN
        CREATE TYPE refresh_token_status AS ENUM (
            'active',
            'revoked',
            'expired'
        );
    END IF;
END
$$;

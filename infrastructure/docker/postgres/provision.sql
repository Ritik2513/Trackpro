
\set ON_ERROR_STOP on

\getenv identity_password IDENTITY_DB_PASSWORD
\getenv commercial_password COMMERCIAL_DB_PASSWORD
\getenv tracking_password TRACKING_DB_PASSWORD
\getenv conversion_password CONVERSION_DB_PASSWORD
\getenv payout_password PAYOUT_DB_PASSWORD
\getenv analytics_password ANALYTICS_DB_PASSWORD

CREATE TEMP TABLE service_config (
    role_name TEXT PRIMARY KEY,
    database_name TEXT UNIQUE NOT NULL,
    role_password TEXT NOT NULL
);

INSERT INTO service_config
    (role_name, database_name, role_password)
VALUES
    ('identity_user', 'identity_db', :'identity_password'),
    ('commercial_user', 'commercial_db', :'commercial_password'),
    ('tracking_user', 'tracking_db', :'tracking_password'),
    ('conversion_user', 'conversion_db', :'conversion_password'),
    ('payout_user', 'payout_db', :'payout_password'),
    ('analytics_user', 'analytics_db', :'analytics_password');

-- Create missing service roles.
SELECT format(
    'CREATE ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L',
    role_name,
    role_password
)
FROM service_config
WHERE NOT EXISTS (
    SELECT 1
    FROM pg_roles
    WHERE rolname = service_config.role_name
)
\gexec

-- Reconcile existing roles and passwords.
SELECT format(
    'ALTER ROLE %I WITH LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L',
    role_name,
    role_password
)
FROM service_config
\gexec

-- Create missing service databases.
SELECT format(
    'CREATE DATABASE %I OWNER %I',
    database_name,
    role_name
)
FROM service_config
WHERE NOT EXISTS (
    SELECT 1
    FROM pg_database
    WHERE datname = service_config.database_name
)
\gexec

-- Ensure correct database ownership.
SELECT format(
    'ALTER DATABASE %I OWNER TO %I',
    database_name,
    role_name
)
FROM service_config
\gexec

-- Remove default public access.
SELECT format(
    'REVOKE ALL PRIVILEGES ON DATABASE %I FROM PUBLIC',
    database_name
)
FROM service_config
\gexec

-- Remove explicit privileges belonging to other service roles.
SELECT format(
    'REVOKE ALL PRIVILEGES ON DATABASE %I FROM %I',
    target.database_name,
    other.role_name
)
FROM service_config AS target
CROSS JOIN service_config AS other
WHERE target.role_name <> other.role_name
\gexec

-- Grant access to the designated service owner.
SELECT format(
    'GRANT CONNECT, CREATE, TEMPORARY ON DATABASE %I TO %I',
    database_name,
    role_name
)
FROM service_config
\gexec

DROP TABLE service_config;

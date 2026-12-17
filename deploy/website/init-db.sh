#!/bin/sh
# Sourced by the postgres entrypoint during the first initialization only.
(
    set -eu
    export WEBSITE_DB_PASSWORD="$(cat /run/secrets/db_app_password)"
    psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set=ON_ERROR_STOP=1 <<'SQL'
\getenv website_password WEBSITE_DB_PASSWORD
CREATE ROLE website_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE PASSWORD :'website_password';
ALTER DATABASE unimed_website OWNER TO website_app;
GRANT USAGE, CREATE ON SCHEMA public TO website_app;
SQL
)

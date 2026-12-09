# Serviço pdv-backup: pg_dump | age -> /backups, retenção GFS, restauração e verificação.
# Contexto de build = raiz do repositório:
#   docker build --file scripts/pdv-backup/Dockerfile --tag pdv-backup .
# O filtro de contexto é scripts/pdv-backup/Dockerfile.dockerignore (BuildKit); o .dockerignore da API não muda.
FROM node:24.23.0-bookworm-slim

# Cliente PostgreSQL 17 do repositório oficial PGDG (chave assinada) e age do Debian bookworm.
RUN set -eux; \
    apt-get update; \
    apt-get install -y --no-install-recommends ca-certificates curl gnupg age; \
    install -d -m 0755 /usr/share/keyrings; \
    curl -fsSL https://www.postgresql.org/media/keys/ACCC4CF8.asc | gpg --dearmor -o /usr/share/keyrings/postgresql-archive-keyring.gpg; \
    echo "deb [signed-by=/usr/share/keyrings/postgresql-archive-keyring.gpg] https://apt.postgresql.org/pub/repos/apt bookworm-pgdg main" > /etc/apt/sources.list.d/pgdg.list; \
    apt-get update; \
    apt-get install -y --no-install-recommends postgresql-client-17; \
    apt-get purge -y --auto-remove curl gnupg; \
    rm -rf /var/lib/apt/lists/*; \
    pg_dump --version; psql --version; age --version

WORKDIR /app
COPY scripts/pdv-backup/ ./scripts/pdv-backup/
COPY scripts/verificar-restauracao-r5.sql scripts/comparar-restauracao.mjs ./scripts/

RUN mkdir -p /backups && chown node:node /backups
ENV PDV_BACKUP_DIR=/backups
VOLUME /backups
USER node

# Primeiro backup roda na partida; o período de carência cobre dumps longos.
HEALTHCHECK --interval=60s --timeout=10s --start-period=15m --retries=3 \
    CMD ["node", "/app/scripts/pdv-backup/pdv-backup.mjs", "saude"]

CMD ["node", "/app/scripts/pdv-backup/pdv-backup.mjs", "agendar"]

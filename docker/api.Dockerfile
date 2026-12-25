FROM ghcr.io/astral-sh/uv:0.12.0 AS uv

FROM python:3.13.14-slim AS runtime

ENV PATH="/workspace/.venv/bin:$PATH" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy

COPY --from=uv /uv /uvx /bin/

WORKDIR /workspace

COPY pyproject.toml uv.lock ./
COPY apps/api/pyproject.toml apps/api/README.md ./apps/api/
COPY apps/api/src ./apps/api/src
COPY apps/api/alembic.ini ./apps/api/
COPY apps/api/migrations ./apps/api/migrations

RUN uv sync --frozen --no-dev --package studyhive-api

RUN addgroup --system --gid 10001 studyhive \
    && adduser --system --uid 10001 --ingroup studyhive studyhive \
    && mkdir -p /var/lib/studyhive/storage \
    && chown -R studyhive:studyhive /var/lib/studyhive

USER studyhive

EXPOSE 8000

CMD ["/bin/sh", "-ec", "if [ -n \"${PORT:-}\" ]; then alembic -c apps/api/alembic.ini upgrade head; fi; exec uvicorn studyhive.main:app --host 0.0.0.0 --port \"${PORT:-8000}\""]

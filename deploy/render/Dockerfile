# One container for the hosted site: nginx serves the built frontend and forwards /api/ to the Python process.
# The scheduled job runs the same image with a different command (render.yaml).
FROM node:24-alpine AS build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend ./
COPY shared /app/shared
RUN npm run build && rm -rf dist/practice-runtime

FROM python:3.13-slim
RUN apt-get update && apt-get install -y --no-install-recommends nginx-light && rm -rf /var/lib/apt/lists/* \
 && pip install --no-cache-dir uv==0.12.7 && useradd --uid 10001 --create-home app
WORKDIR /app/backend
COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --locked --no-dev --no-build --python 3.13
COPY backend/app ./app
COPY backend/alembic ./alembic
COPY backend/migrations ./migrations
COPY shared /app/shared
COPY --from=build /app/frontend/dist /usr/share/nginx/html
COPY deploy/render/nginx-main.conf /etc/nginx/nginx.conf
COPY deploy/nginx.conf /etc/nginx/site.conf
RUN sed -i 's#http://backend:8000#http://127.0.0.1:8000#' /etc/nginx/site.conf && grep -q 'proxy_pass http://127.0.0.1:8000;' /etc/nginx/site.conf
COPY deploy/render/start.py /app/start.py
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PYTHON_DOTENV_DISABLED=1 PATH="/app/backend/.venv/bin:$PATH"
USER 10001
EXPOSE 8080
CMD ["python", "/app/start.py"]

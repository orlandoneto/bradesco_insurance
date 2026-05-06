# =============================
# STAGE 1: FRONTEND BUILD
# =============================
FROM node:22-alpine AS frontend
WORKDIR /app

COPY client/package*.json ./
RUN npm ci && npm cache clean --force

COPY client/ ./
RUN npm run build


# =============================
# STAGE 2: PYTHON DEPENDENCIES
# =============================
FROM python:3.13-slim AS builder
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    default-libmysqlclient-dev \
    pkg-config \
    libffi-dev \
    libssl-dev \
    git \
 && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt


# =============================
# STAGE 3: BASE IMAGE PYTHON + CHROME
# =============================
FROM python:3.13-slim AS base
ENV PYTHONUNBUFFERED=1
WORKDIR /app

# instalar dependências do sistema
RUN apt-get update && apt-get install -y --no-install-recommends \
    wget curl unzip \
    default-mysql-client \
    fonts-liberation \
    libasound2 libatk-bridge2.0-0 libatk1.0-0 libatspi2.0-0 libcups2 \
    libdbus-1-3 libdrm2 libgbm1 libgtk-3-0 libnspr4 libnss3 libx11-6 libx11-xcb1 \
    libxcb1 libxcomposite1 libxdamage1 libxext6 libxfixes3 libxrandr2 libxrender1 \
    libxshmfence1 xdg-utils \
 && rm -rf /var/lib/apt/lists/* /tmp/*


# instalar Python requirements
COPY --from=builder /install /usr/local

ENV CHROME_VERSION=141.0.7390.54
RUN curl -Lo /tmp/chrome-linux64.zip https://storage.googleapis.com/chrome-for-testing-public/${CHROME_VERSION}/linux64/chrome-linux64.zip \
    && curl -Lo /tmp/chromedriver-linux64.zip https://storage.googleapis.com/chrome-for-testing-public/${CHROME_VERSION}/linux64/chromedriver-linux64.zip \
    && unzip /tmp/chrome-linux64.zip -d /opt/ \
    && unzip /tmp/chromedriver-linux64.zip -d /opt/ \
    && mv /opt/chrome-linux64 /opt/chrome \
    && mv /opt/chromedriver-linux64/chromedriver /usr/local/bin/chromedriver \
    && ln -s /opt/chrome/chrome /usr/local/bin/google-chrome \
    && chmod 755 /usr/local/bin/chromedriver /opt/chrome/chrome \
    && rm -rf /tmp/*.zip

# copiar código
COPY manage.py .
COPY entrypoint.sh .
COPY celery.sh .
COPY bradesco_insurance/ ./bradesco_insurance/
COPY core/ ./core/
COPY authentication/ ./authentication/
COPY utils/ ./utils/
COPY .env /app/

# criar usuário app e diretórios
RUN useradd -m app \
    && mkdir -p /app/static /app/celerybeat /app/driver /app/selenium \
    && chown app:app /app/static /app/celerybeat /app/driver /app/selenium \
    && chmod +x /app/entrypoint.sh \
    && chmod +x /app/celery.sh
USER app


# =============================
# STAGE 4: WEB
# =============================
FROM base AS web
COPY --from=frontend --chown=app:app /frontend ./frontend
ENTRYPOINT ["/app/entrypoint.sh"]
CMD ["gunicorn", "bradesco_insurance.wsgi:application", "--bind", "0.0.0.0:8000"]


# =============================
# STAGE 5: CELERY WORKER
# =============================
FROM base AS celery
ENTRYPOINT ["/app/celery.sh"]


# =============================
# STAGE 6: CELERY BEAT
# =============================
FROM base AS celery-beat
CMD ["celery", "-A", "bradesco_insurance", "beat", "--loglevel=info", "-s", "/app/celerybeat/celerybeat-schedule"]

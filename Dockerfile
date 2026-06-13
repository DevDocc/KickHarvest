# Kick Drop Miner Pro - 带 TLS 指纹伪装
FROM python:3.10-slim

LABEL org.opencontainers.image.title="Kick Drop Miner Pro"

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PORT=3200

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 3200

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:3200/api/health')" || exit 1

CMD ["gunicorn", "-w", "1", "-b", "0.0.0.0:3200", "--timeout", "120", "src.web.app:create_app()"]

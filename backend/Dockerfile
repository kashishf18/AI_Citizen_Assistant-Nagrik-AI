# ===========================================================================
# Nagrik AI — Backend Dockerfile
# Phase 1: Foundation & Setup
# ===========================================================================
#
# Build:   docker build -t nagrik-backend ./backend
# Run:     docker run -p 8000:8000 --env-file .env nagrik-backend
#
# Notes:
#   - Uses python:3.11-slim for a small image footprint.
#   - Dependencies are installed in a separate layer so rebuilds are fast
#     when only source code changes (Docker layer caching).
#   - For production, consider a multi-stage build that compiles wheels in a
#     "builder" stage and copies them here — left as a Phase 7 concern.

FROM python:3.11-slim

# Prevent Python from buffering stdout/stderr (important for Docker logs)
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Create a non-root user for security
RUN groupadd --system nagrik && useradd --system --gid nagrik nagrik

# Set working directory
WORKDIR /app

# Install system dependencies (add more here as needed in later phases)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies first (leverages Docker layer cache)
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# Copy application source
COPY app/ ./app/

# Switch to non-root user
USER nagrik

# Expose the application port
EXPOSE 8000

# Health check so docker-compose / Kubernetes knows when the app is ready
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8000/api/health || exit 1

# Start the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

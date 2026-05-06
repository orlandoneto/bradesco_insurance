#!/usr/bin/env bash
set -a
source .env
set +a

celery -A bradesco_insurance worker \
  --loglevel=INFO \
  --concurrency=4 \
  --max-memory-per-child=128000 \
  -Q celery \
  -n worker_general@%h &

celery -A bradesco_insurance worker \
  --loglevel=INFO \
  --concurrency=8 \
  --max-memory-per-child=1024000 \
  -Q proposal_queue \
  -n worker_proposal@%h &

celery -A bradesco_insurance worker \
  --loglevel=INFO \
  --concurrency=1 \
  --max-memory-per-child=1024000 \
  -Q digital_accept_queue \
  -n worker_digital_accept@%h

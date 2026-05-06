#!/bin/sh
set -e

# rodar migrations e coletar static
python manage.py migrate
python manage.py collectstatic --noinput --clear

# iniciar o Gunicorn com os argumentos passados
exec "$@"

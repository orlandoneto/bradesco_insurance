import os
from celery import Celery
from kombu import Exchange, Queue

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'bradesco_insurance.settings')

app = Celery('bradesco_insurance')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()

# === Exchanges ===
default_exchange = Exchange('default', type='direct')
proposal_exchange = Exchange('proposal_exchange', type='direct')
digital_accept_exchange = Exchange('digital_accept_exchange', type='direct')

# === Filas ===
app.conf.task_queues = (
    Queue('celery', default_exchange, routing_key='celery'),
    Queue('proposal_queue', proposal_exchange, routing_key='proposal'),
    Queue('digital_accept_queue', digital_accept_exchange, routing_key='digital_accept'),
)

# === Rotas ===
app.conf.task_routes = {

    "core.tasks.process_quotation": {"queue": "proposal_queue", "routing_key": "proposal"},
    "core.tasks.accept_quotation": {"queue": "digital_accept_queue", "routing_key": "digital_accept"},

    "core.tasks.check_pending_quotations": {"queue": "celery", "routing_key": "celery"},
    "core.tasks.check_pending_approvals": {"queue": "celery", "routing_key": "celery"},
}

# Padrões
app.conf.task_default_exchange_type = 'direct'
app.conf.task_default_queue = 'celery'
app.conf.task_default_routing_key = 'celery'

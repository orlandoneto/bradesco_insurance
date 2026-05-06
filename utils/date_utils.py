import datetime

from django.utils.timezone import now


def max_today_date():
    return now().replace(hour=23, minute=59, second=59, microsecond=999999)


def diff_months_today(d):
    today = datetime.date.today()
    delta_years = today.year - d.year
    delta_months = today.month - d.month
    return delta_years * 12 + delta_months

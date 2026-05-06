from pathlib import Path

from django.conf import settings
from django.contrib import admin
from django.http import FileResponse
from django.urls import path, include, re_path


def frontend_index(request):
    index_file = Path(settings.STATIC_ROOT) / "index.html"
    return FileResponse(open(index_file, "rb"))


urlpatterns = [
    path('admin/', admin.site.urls),
    path('v1/', include('core.urls')),
    path('v1/', include('authentication.urls')),
    re_path(r"^.*$", frontend_index, name="frontend"),  # captura qualquer URL não tratada
]

import traceback

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import exception_handler


def custom_exception_handler(exc, context):
    # Usa o handler padrão primeiro (gera Response do DRF se possível)
    response = exception_handler(exc, context)
    if response is not None:
        return response
    traceback.print_exc()
    if isinstance(exc, RuntimeError):
        return Response(dict(detail=str(exc)), status=status.HTTP_400_BAD_REQUEST)
    return Response(dict(detail=str(exc)), status=status.HTTP_500_INTERNAL_SERVER_ERROR)

from django.contrib import admin

# Register your models here.

from .models import (
    Usuario, Veiculo, LeituraKm, Manutencao, 
    ServicoDetalhe, PecaUsada, Alerta
)

admin.site.register(Usuario)
admin.site.register(Veiculo)
admin.site.register(LeituraKm)
admin.site.register(Manutencao)
admin.site.register(ServicoDetalhe)
admin.site.register(PecaUsada)
admin.site.register(Alerta)
from rest_framework.routers import DefaultRouter
from manutencao.api.viewset import (
    UsuarioViewSet, VeiculoViewSet, ManutencaoViewSet, 
    LeituraKmViewSet, AlertaViewSet
)

router = DefaultRouter()
router.register(r'usuarios', UsuarioViewSet)
router.register(r'veiculos', VeiculoViewSet)
router.register(r'manutencoes', ManutencaoViewSet)
router.register(r'leituras-km', LeituraKmViewSet)
router.register(r'alertas', AlertaViewSet)

urlpatterns = router.urls
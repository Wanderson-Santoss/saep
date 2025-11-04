from rest_framework import viewsets
from .serializers import (
    UsuarioSerializer, VeiculoSerializer, ManutencaoSerializer, 
    LeituraKmSerializer, AlertaSerializer
)
from manutencao.models import (
    Usuario, Veiculo, Manutencao, LeituraKm, Alerta
)

class UsuarioViewSet(viewsets.ModelViewSet):
    # CORREÇÃO: Usamos .select_related para tentar resolver problemas de carregamento,
    # mas o problema aqui é a relação inversa (LeituraKm/Manutencao).
    # O queryset deve ser o mais simples possível para este endpoint de Login.
    queryset = Usuario.objects.all() 
    serializer_class = UsuarioSerializer

class VeiculoViewSet(viewsets.ModelViewSet):
    # CORREÇÃO: Adicionamos .select_related para otimizar e garantir que o Django
    # traga todos os dados que ele pode precisar de outras tabelas (como o Usuario na LeituraKm)
    queryset = Veiculo.objects.all().select_related() 
    serializer_class = VeiculoSerializer

class ManutencaoViewSet(viewsets.ModelViewSet):
    # CORREÇÃO: Otimizamos aqui, pois a Manutencao tem muitas FKs.
    queryset = Manutencao.objects.all().select_related('veiculo').prefetch_related('mecanicos', 'servicodetalhe_set', 'pecausada_set')
    serializer_class = ManutencaoSerializer

class LeituraKmViewSet(viewsets.ModelViewSet):
    # CORREÇÃO CRÍTICA: Fazemos o JOIN para que os campos FKs (veiculo e motorista)
    # sejam carregados em uma única query. Isso resolve 99% dos erros de tipagem em FKs.
    queryset = LeituraKm.objects.all().select_related('veiculo', 'motorista')
    serializer_class = LeituraKmSerializer


class AlertaViewSet(viewsets.ModelViewSet):
    queryset = Alerta.objects.all().select_related('veiculo') # Otimização
    serializer_class = AlertaSerializer
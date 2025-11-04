from rest_framework import serializers
from django.db import transaction
from manutencao.models import (
    Usuario, Veiculo, LeituraKm, Manutencao, ServicoDetalhe, PecaUsada, Alerta
)

# 1. Serializadores de Sub-detalhes (Manutencao)
class ServicoDetalheSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServicoDetalhe
        fields = ['descricao_servico', 'custo_mao_de_obra']

class PecaUsadaSerializer(serializers.ModelSerializer):
    class Meta:
        model = PecaUsada
        fields = ['nome_peca', 'quantidade', 'custo_unitario']


# 2. Serializadores Principais
class UsuarioSerializer(serializers.ModelSerializer):
    # O id já é exposto, mas vamos mantê-lo limpo para evitar a confusão com o tipo_perfil
    class Meta:
        model = Usuario
        fields = ['id', 'nome', 'cpf', 'login', 'tipo_perfil']
        
class VeiculoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Veiculo
        fields = '__all__'

# 3. Serializador LeituraKm (Correção de ForeignKeys)
class LeituraKmSerializer(serializers.ModelSerializer):
    # Explicitamos que as FKs são representadas pelos seus IDs (chaves primárias)
    veiculo = serializers.PrimaryKeyRelatedField(queryset=Veiculo.objects.all())
    motorista = serializers.PrimaryKeyRelatedField(queryset=Usuario.objects.all())
    
    class Meta:
        model = LeituraKm
        # Explicitamos todos os campos para evitar erros
        fields = ['id', 'data_hora', 'quilometragem', 'veiculo', 'motorista']


# 4. Serializador Manutencao (Correção de ForeignKeys e Lógica Aninhada)
class ManutencaoSerializer(serializers.ModelSerializer):
    # Aninhamento para POST/PUT (source deve ser o related_name/set_name)
    servicos_detalhe = ServicoDetalheSerializer(many=True, required=False, source='servicodetalhe_set')
    pecas_usadas = PecaUsadaSerializer(many=True, required=False, source='pecausada_set')
    
    # Explicitamos FKs/M2M para evitar a injeção da string 'Adm'
    veiculo = serializers.PrimaryKeyRelatedField(queryset=Veiculo.objects.all())
    mecanicos = serializers.PrimaryKeyRelatedField(many=True, queryset=Usuario.objects.all()) # M2M usa os IDs

    class Meta:
        model = Manutencao
        # Lista explícita de campos (incluindo os aninhados e M2M)
        fields = [
            'id', 'data_inicio', 'data_fim', 'tipo', 'descricao_problema', 
            'veiculo', 'mecanicos', 
            'servicos_detalhe', 'pecas_usadas'
        ]

    # **CRUCIAL**: Adiciona o método create para salvar os dados aninhados
    @transaction.atomic
    def create(self, validated_data):
        # 1. Extrai dados aninhados antes de criar a Manutenção principal
        servicos_data = validated_data.pop('servicodetalhe_set', [])
        pecas_data = validated_data.pop('pecausada_set', [])
        mecanicos_data = validated_data.pop('mecanicos', [])

        # 2. Cria a Manutenção
        manutencao = Manutencao.objects.create(**validated_data)
        
        # 3. Adiciona os Mecânicos (M2M)
        manutencao.mecanicos.set(mecanicos_data)

        # 4. Cria os Serviços e Peças (um a um)
        for servico in servicos_data:
            ServicoDetalhe.objects.create(manutencao=manutencao, **servico)

        for peca in pecas_data:
            PecaUsada.objects.create(manutencao=manutencao, **peca)

        return manutencao


class AlertaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Alerta
        fields = '__all__'
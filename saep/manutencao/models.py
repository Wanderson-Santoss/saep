from django.db import models

class Usuario(models.Model):
    TIPOS_PERFIL = (
        ('Mtr', 'Motorista'),
        ('Mec', 'Mecânico'),
        ('Adm', 'Admin'),
    )
    nome = models.CharField(max_length=100)
    cpf = models.CharField(max_length=14, unique=True)
    login = models.CharField(max_length=50, unique=True)
    senha = models.CharField(max_length=255) 
    tipo_perfil = models.CharField(max_length=3, choices=TIPOS_PERFIL)

    def __str__(self):
        return self.nome


class Veiculo(models.Model):
    placa = models.CharField(max_length=10, unique=True)
    marca = models.CharField(max_length=50)
    modelo = models.CharField(max_length=50)
    ano = models.IntegerField()
    km_proxima_revisao = models.IntegerField()

    def __str__(self):
        return f"{self.placa} - {self.modelo}"


class LeituraKm(models.Model):
    data_hora = models.DateTimeField(auto_now_add=True)
    quilometragem = models.IntegerField()
    veiculo = models.ForeignKey(Veiculo, on_delete=models.CASCADE)
    # Acesso inverso automático: usuario.leiturakm_set
    motorista = models.ForeignKey(Usuario, on_delete=models.CASCADE) 

class Manutencao(models.Model):
    TIPO_MANUTENCAO = (
        ('PRE', 'Preventiva'),
        ('COR', 'Corretiva'),
    )
    data_inicio = models.DateField()
    data_fim = models.DateField(null=True, blank=True)
    tipo = models.CharField(max_length=3, choices=TIPO_MANUTENCAO)
    descricao_problema = models.TextField(null=True, blank=True)
    veiculo = models.ForeignKey(Veiculo, on_delete=models.CASCADE)
    
    # CORREÇÃO CRÍTICA: related_name único para resolver o erro de "clash".
    mecanicos = models.ManyToManyField(Usuario, related_name='manutencoes_envolvidas') 

    def __str__(self):
        return f"Manut. {self.tipo} em {self.veiculo.placa}"


class ServicoDetalhe(models.Model):
    descricao_servico = models.CharField(max_length=255)
    custo_mao_de_obra = models.DecimalField(max_digits=10, decimal_places=2)
    # Acesso inverso: manutencao.servicodetalhe_set
    manutencao = models.ForeignKey(Manutencao, on_delete=models.CASCADE) 

class PecaUsada(models.Model):
    nome_peca = models.CharField(max_length=100)
    quantidade = models.IntegerField()
    custo_unitario = models.DecimalField(max_digits=10, decimal_places=2)
    # Acesso inverso: manutencao.pecausada_set
    manutencao = models.ForeignKey(Manutencao, on_delete=models.CASCADE)


class Alerta(models.Model):
    STATUS_ALERTA = (
        ('ABT', 'Aberto'),
        ('RES', 'Resolvido'),
    )
    data_alerta = models.DateTimeField(auto_now_add=True)
    tipo_alerta = models.CharField(max_length=100)
    status = models.CharField(max_length=3, choices=STATUS_ALERTA)
    veiculo = models.ForeignKey(Veiculo, on_delete=models.CASCADE)
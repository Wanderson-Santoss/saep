// app-manutencao.js - Controle de Manutenção (Item 7)

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1/';
const MANUTENCAO_URL = API_BASE_URL + 'manutencao/';
const VEICULOS_URL = API_BASE_URL + 'veiculos/';
const USUARIOS_URL = API_BASE_URL + 'usuarios/'; // Para carregar os mecânicos

const form = document.getElementById('manutencaoForm');
const veiculoSelect = document.getElementById('veiculo_id');
const mecanicosSelect = document.getElementById('mecanicos');
const servicosContainer = document.getElementById('servicosContainer');
const pecasContainer = document.getElementById('pecasContainer');
const messageElement = document.getElementById('message');
const alertaPanel = document.getElementById('alertaPanel');

// Objeto global para gerenciar a aplicação de manutenção (para chamadas onclick)
const appManutencao = {
    // Inicializa a aplicação
    init: () => {
        // 1. Verificação de Acesso (apenas Adm e Mecânico)
        const profile = localStorage.getItem('userProfile');
        if (profile !== 'Adm' && profile !== 'Mec') {
            alert('Acesso negado. Somente Administradores e Mecânicos podem acessar o controle de manutenção.');
            window.location.href = 'principal.html';
            return;
        }

        // 2. Carrega dados obrigatórios
        appManutencao.loadVeiculos();
        appManutencao.loadMecanicos();
        appManutencao.loadAlertas();
        
        // 3. Adiciona listeners
        form.addEventListener('submit', appManutencao.handleSubmit);
        
        // 4. Garante que haja pelo menos um campo vazio
        appManutencao.addServiceRow();
        appManutencao.addPartRow();
    },

    // Exibe mensagens
    showMessage: (text, isError = true) => {
        messageElement.textContent = text;
        messageElement.style.color = isError ? '#cc0000' : 'green';
        setTimeout(() => messageElement.textContent = '', 7000);
    },

    // --- CARREGAMENTO DE DADOS (GET) ---

    // Carrega veículos para o dropdown
    loadVeiculos: async () => {
        try {
            const response = await fetch(VEICULOS_URL);
            const veiculos = await response.json();
            veiculoSelect.innerHTML = '<option value="">Selecione o Veículo</option>';
            veiculos.forEach(v => {
                const option = document.createElement('option');
                option.value = v.id;
                option.textContent = `${v.placa} - ${v.marca} ${v.modelo}`;
                veiculoSelect.appendChild(option);
            });
        } catch (error) {
            appManutencao.showMessage('Erro ao carregar lista de veículos.', true);
        }
    },

    // Carrega usuários (filtrando Mecânicos ou Admins para a lista de Mecânicos)
    loadMecanicos: async () => {
        try {
            const response = await fetch(USUARIOS_URL);
            const usuarios = await response.json();
            
            // Filtra perfis que podem ser mecânicos (Adm ou Mec)
            const mecanicos = usuarios.filter(u => u.tipo_perfil === 'Mec' || u.tipo_perfil === 'Adm');
            
            mecanicosSelect.innerHTML = '';
            mecanicos.forEach(u => {
                const option = document.createElement('option');
                option.value = u.id;
                option.textContent = `${u.nome} (${u.tipo_perfil})`;
                mecanicosSelect.appendChild(option);
            });
        } catch (error) {
            appManutencao.showMessage('Erro ao carregar lista de mecânicos.', true);
        }
    },
    
    // Carrega alertas de revisão
    loadAlertas: async () => {
        try {
            // Se você tiver um endpoint específico de alertas, use-o
            // Por enquanto, mostra uma mensagem mock ou chama o endpoint de Alertas
            alertaPanel.innerHTML = '<p>⚠️ **Alertas Mockados:** 3 Veículos próximos da Revisão (Implementar lógica de Alerta API).</p>';
        } catch (error) {
            alertaPanel.innerHTML = '<p>Erro ao carregar alertas.</p>';
        }
    },


    // --- GESTÃO DE LINHAS DINÂMICAS ---

    // Adiciona linha de serviço
    addServiceRow: () => {
        const index = servicosContainer.children.length;
        const row = document.createElement('div');
        row.className = 'item-row grid-3';
        row.innerHTML = `
            <input type="text" id="servico-descricao-${index}" placeholder="Descrição do Serviço" required>
            <input type="number" id="servico-custo-${index}" step="0.01" min="0" placeholder="Custo Mão de Obra" required>
            <button type="button" onclick="this.parentNode.remove()">Remover</button>
        `;
        servicosContainer.appendChild(row);
    },

    // Adiciona linha de peça
    addPartRow: () => {
        const index = pecasContainer.children.length;
        const row = document.createElement('div');
        row.className = 'item-row grid-3';
        row.innerHTML = `
            <input type="text" id="peca-nome-${index}" placeholder="Nome da Peça" required>
            <input type="number" id="peca-qtd-${index}" min="1" placeholder="Quantidade" required>
            <input type="number" id="peca-custo-uni-${index}" step="0.01" min="0" placeholder="Custo Unitário" required>
            <button type="button" onclick="this.parentNode.remove()">Remover</button>
        `;
        pecasContainer.appendChild(row);
    },

    // --- SUBMISSÃO (POST) ---

    // Função para coletar os dados aninhados de serviços
    getServicosData: () => {
        const servicos = [];
        const rows = servicosContainer.querySelectorAll('.item-row');
        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            if (inputs.length === 2 && inputs[0].value && inputs[1].value) {
                servicos.push({
                    descricao_servico: inputs[0].value,
                    custo_mao_de_obra: parseFloat(inputs[1].value)
                });
            }
        });
        return servicos;
    },

    // Função para coletar os dados aninhados de peças
    getPecasData: () => {
        const pecas = [];
        const rows = pecasContainer.querySelectorAll('.item-row');
        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            if (inputs.length === 3 && inputs[0].value && inputs[1].value && inputs[2].value) {
                pecas.push({
                    nome_peca: inputs[0].value,
                    quantidade: parseInt(inputs[1].value),
                    custo_unitario: parseFloat(inputs[2].value)
                });
            }
        });
        return pecas;
    },
    
    // Função principal de submissão
    handleSubmit: async (e) => {
        e.preventDefault();

        const selectedMecanicos = Array.from(mecanicosSelect.options)
                                     .filter(option => option.selected)
                                     .map(option => parseInt(option.value));

        const manutencaoData = {
            veiculo: parseInt(veiculoSelect.value),
            tipo: document.getElementById('tipo').value,
            data_inicio: document.getElementById('data_inicio').value,
            data_fim: document.getElementById('data_fim').value || null,
            descricao_problema: document.getElementById('descricao_problema').value,
            mecanicos: selectedMecanicos, // Lista de IDs de mecânicos
            
            // Dados Aninhados (Cruciais para o Item 7)
            servicodetalhe_set: appManutencao.getServicosData(),
            pecausada_set: appManutencao.getPecasData()
        };
        
        // Validação Mínima
        if (manutencaoData.mecanicos.length === 0) {
            appManutencao.showMessage('Selecione pelo menos um mecânico.', true);
            return;
        }
        if (manutencaoData.servicodetalhe_set.length === 0 && manutencaoData.pecausada_set.length === 0) {
            appManutencao.showMessage('Adicione pelo menos um Serviço OU uma Peça para registrar a manutenção.', true);
            return;
        }


        try {
            const response = await fetch(MANUTENCAO_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // Adicione o token se necessário
                },
                body: JSON.stringify(manutencaoData)
            });

            if (response.status === 400) {
                 const data = await response.json();
                 console.error('Erro de validação:', data);
                 appManutencao.showMessage('Erro de validação no formulário (Placa, Datas, Tipos). Verifique o console.', true);
                 return;
            }

            if (!response.ok) {
                throw new Error(`Falha ao registrar manutenção. Status: ${response.status}`);
            }

            appManutencao.showMessage('Ordem de Serviço registrada com sucesso!', false);
            appManutencao.resetForm();

        } catch (error) {
            console.error('Erro:', error);
            appManutencao.showMessage(error.message, true);
        }
    },
    
    // Limpa o formulário
    resetForm: () => {
        form.reset();
        servicosContainer.innerHTML = '';
        pecasContainer.innerHTML = '';
        appManutencao.addServiceRow();
        appManutencao.addPartRow();
    }
};

// Inicia a aplicação quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', appManutencao.init);
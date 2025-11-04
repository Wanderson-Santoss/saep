// app-veiculos.js - Versão Final e Corrigida

// Usaremos a mesma base URL da API
const API_BASE_URL = 'http://127.0.0.1:8000/api/v1/';
const VEICULOS_URL = API_BASE_URL + 'veiculos/';

const form = document.getElementById('veiculoForm');
const veiculosBody = document.getElementById('veiculosBody');
const messageElement = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const veiculoIdInput = document.getElementById('veiculoId');

// Função de Inicialização
document.addEventListener('DOMContentLoaded', () => {
    // 1. Verificar se o usuário está logado E se tem perfil de ADMIN
    const profile = localStorage.getItem('userProfile');
    const token = localStorage.getItem('userToken');

    // CORREÇÃO CRÍTICA: O perfil de Admin é 'Adm', e não 'Admin'
    if (profile !== 'Adm' || !token) { 
        alert('Acesso negado. Apenas Administradores podem cadastrar veículos.');
        window.location.href = 'index.html';
        return;
    }
    
    // 2. Carregar a lista de veículos
    loadVeiculos();
    
    // 3. Adicionar o listener para o formulário
    form.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', resetForm);
});

// Função para exibir mensagens
function showMessage(text, isError = true) {
    messageElement.textContent = text;
    messageElement.style.color = isError ? 'red' : 'green';
    setTimeout(() => messageElement.textContent = '', 5000);
}

// --- FUNÇÕES DE CRUD (C, R) ---

// Função para LISTAR Veículos (GET)
function loadVeiculos() {
    fetch(VEICULOS_URL)
        .then(response => {
            if (!response.ok) throw new Error('Falha ao carregar veículos.');
            return response.json();
        })
        .then(data => {
            renderVeiculos(data);
        })
        .catch(error => {
            console.error('Erro:', error);
            showMessage('Erro ao listar veículos. Verifique o servidor Django.', true);
        });
}

// Função para renderizar a tabela
function renderVeiculos(veiculos) {
    veiculosBody.innerHTML = '';
    veiculos.forEach(veiculo => {
        const row = veiculosBody.insertRow();
        row.innerHTML = `
            <td>${veiculo.placa}</td>
            <td>${veiculo.marca} / ${veiculo.modelo}</td>
            <td>${veiculo.ano}</td>
            <td>${veiculo.km_proxima_revisao} km</td>
            <td>
                <button class="btn-acao btn-edit" onclick="editVeiculo(${veiculo.id})">Editar</button>
                <button class="btn-acao btn-delete" onclick="deleteVeiculo(${veiculo.id})">Excluir</button>
            </td>
        `;
    });
}

// Função para ENVIAR o formulário (POST ou PUT/PATCH)
function handleSubmit(e) {
    e.preventDefault();

    const id = veiculoIdInput.value;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${VEICULOS_URL}${id}/` : VEICULOS_URL;
    
    // Tratamento para garantir que campos opcionais sejam nulos se vazios (capacidade_carga não existe no seu models, removido)
    const kmRevisao = document.getElementById('km_proxima_revisao').value;
    const ano = document.getElementById('ano').value;


    const veiculoData = {
        placa: document.getElementById('placa').value,
        marca: document.getElementById('marca').value,
        modelo: document.getElementById('modelo').value,
        ano: parseInt(ano), // Ano deve ser INTEGER
        km_proxima_revisao: parseInt(kmRevisao) // KM deve ser INTEGER
    };
    
    // O seu modelo não tem 'capacidade_carga'. Removi a referência.
    // Se você tiver um campo extra no HTML para 'capacidade_carga', adicione-o no objeto veiculoData
    // e no seu models.py

    // VALIDAÇÃO CRÍTICA: Garantir que a Km de Revisão e Ano são números
    if (isNaN(veiculoData.km_proxima_revisao) || veiculoData.km_proxima_revisao < 0 || isNaN(veiculoData.ano)) {
        showMessage('O Ano e a Km de Próxima Revisão devem ser números inteiros positivos.', true);
        return;
    }

    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
            // Adicione aqui o token de autorização se estiver usando (Bearer token)
            // 'Authorization': `Bearer ${localStorage.getItem('userToken')}` 
        },
        body: JSON.stringify(veiculoData)
    })
    .then(response => {
        if (response.status === 400) {
            // Lógica para tratar erros de validação do Django (ex: Placa duplicada)
            return response.json().then(data => {
                if (data.placa && data.placa.includes('must be unique')) {
                    throw new Error('Erro de validação: A placa já está cadastrada.');
                }
                // Se o erro for nos tipos (ex: ano/km não são inteiros), o DRF retorna erro 400
                if (data.ano || data.km_proxima_revisao) {
                    throw new Error('Erro de validação: Verifique se Ano e KM são números inteiros.');
                }
                throw new Error('Erro de validação no formulário.');
            });
        }
        if (!response.ok) {
            throw new Error(`Erro ${method} ao salvar veículo.`);
        }
        return response.json();
    })
    .then(() => {
        showMessage(`Veículo ${id ? 'atualizado' : 'cadastrado'} com sucesso!`, false);
        resetForm();
        loadVeiculos();
    })
    .catch(error => {
        console.error('Erro:', error);
        showMessage(error.message, true);
    });
}


// --- FUNÇÕES DE CRUD (U, D) ---

// Função para CARREGAR dados para edição (U)
function editVeiculo(id) {
    fetch(`${VEICULOS_URL}${id}/`)
        .then(response => response.json())
        .then(veiculo => {
            // Preenche o formulário
            veiculoIdInput.value = veiculo.id;
            document.getElementById('placa').value = veiculo.placa;
            document.getElementById('marca').value = veiculo.marca;
            document.getElementById('modelo').value = veiculo.modelo;
            document.getElementById('ano').value = veiculo.ano;
            // document.getElementById('capacidade_carga').value = veiculo.capacidade_carga; // Campo removido
            document.getElementById('km_proxima_revisao').value = veiculo.km_proxima_revisao;

            // Altera a UI para modo Edição
            submitBtn.textContent = 'Salvar Alterações';
            cancelBtn.style.display = 'inline';
            document.getElementById('placa').focus();
        })
        .catch(error => showMessage('Erro ao carregar dados para edição.', true));
}

// Função para EXCLUIR Veículo (D)
function deleteVeiculo(id) {
    if (!confirm('Tem certeza que deseja excluir este veículo? Esta ação é irreversível.')) {
        return;
    }

    fetch(`${VEICULOS_URL}${id}/`, {
        method: 'DELETE',
        headers: {
             // Adicione o token de autorização aqui
        }
    })
    .then(response => {
        if (response.status === 204) { // 204 No Content é sucesso para DELETE
            showMessage('Veículo excluído com sucesso!', false);
            loadVeiculos();
        } else {
            throw new Error('Falha ao excluir o veículo. Status: ' + response.status);
        }
    })
    .catch(error => {
        console.error('Erro:', error);
        showMessage(error.message, true);
    });
}

// Função para limpar o formulário e reverter para o modo Cadastro
function resetForm() {
    form.reset();
    veiculoIdInput.value = '';
    submitBtn.textContent = 'Cadastrar Veículo';
    cancelBtn.style.display = 'none';
}
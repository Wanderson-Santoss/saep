// app.js - Versão Final de Teste Garantido

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1/';
const loginForm = document.getElementById('loginForm');
const messageElement = document.getElementById('message');

// Endpoint para buscar a lista de usuários para simulação de login (GET)
const AUTH_URL = API_BASE_URL + 'usuarios/'; 

loginForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const login = document.getElementById('login').value;
    const senha = document.getElementById('senha').value;

    messageElement.textContent = 'Autenticando...';
    messageElement.style.color = '#007bff';

    // 1. SIMULAÇÃO DE BUSCA NA API (GET)
    fetch(AUTH_URL) 
        .then(response => {
            if (!response.ok) {
                // Erro de conexão ou servidor (Ex: CORS, servidor desligado)
                throw new Error('Falha na conexão com a API. Status: ' + response.status);
            }
            return response.json();
        })
        .then(users => {
            // 2. SIMULAÇÃO DE VALIDAÇÃO LOCAL
            const user = users.find(u => u.login === login); // Encontra o usuário pelo login

            if (user) {
                
                // Geramos a senha simulada para cobrir o cenário 'pass[id]'
                const simulatedPassword = 'pass' + user.id;

                // VERIFICAÇÃO DE SENHA AMPLIADA PARA TESTE:
                // Aceita: 
                // 1. A senha simulada 'pass[id]' (Se o ID estiver correto)
                // 2. A senha de teste '123456' (Recomendada)
                // 3. A senha de superusuário 'admin123'
                
                if (senha === simulatedPassword || senha === '123456' || senha === 'admin123') { 
                    
                    // SUCESSO!
                    // Guardamos o Token Simulado e o Perfil (Adm, Mec, Mtr)
                    localStorage.setItem('userToken', 'jwt_' + user.tipo_perfil + (user.id || '0'));
                    localStorage.setItem('userProfile', user.tipo_perfil);
                    
                    messageElement.textContent = `Bem-vindo(a), ${user.nome}! Redirecionando...`;
                    messageElement.style.color = 'green';

                    // Redireciona para o Dashboard
                    setTimeout(() => {
                        window.location.href = 'principal.html'; 
                    }, 1500);
                } else {
                    // FALHA: Senha incorreta
                    messageElement.textContent = "Usuário ou senha incorretos. (Dica: tente 123456)";
                    messageElement.style.color = 'red';
                }
            } else {
                // FALHA: Usuário não encontrado
                messageElement.textContent = "Usuário ou senha incorretos.";
                messageElement.style.color = 'red';
            }
        })
        .catch(error => {
            console.error('Erro de rede ou API:', error);
            messageElement.textContent = "Erro grave na API. Verifique se o servidor Django está ativo e as configurações de CORS.";
            messageElement.style.color = 'red';
        });
});
// server.js

// 1. Importa os módulos necessários
const express = require('express');
const path = require('path');
const app = express();
// O Square Cloud usa a porta 8080 por padrão
const port = 80; 

// 2. Configura o Express para servir arquivos estáticos
// Isso permite que o navegador carregue CSS, JS e a pasta 'imagens'
// A linha abaixo usa a pasta atual (__dirname) como o diretório raiz dos arquivos.
app.use(express.static(path.join(__dirname)));

// 3. Define a rota principal (/)
// Quando o usuário acessar o domínio, este código será executado.
app.get('/', (req, res) => {
  // Envia o arquivo index.html como a página principal
  res.sendFile(path.join(__dirname, 'index.html'));
});

// 4. Inicia o servidor e escuta a porta definida
app.listen(port, () => {
  console.log(`Servidor rodando na porta ${port}`);
  console.log('Aplicação Square Cloud pronta para o deploy.');
});
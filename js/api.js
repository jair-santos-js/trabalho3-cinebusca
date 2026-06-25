// js/api.js - Conexão e requisições assíncronas com o servidor OMDb (versão sem módulos)
const API_KEY = '442065f6';
const BASE_URL = `https://www.omdbapi.com/?apikey=${API_KEY}`;

// Função para buscar a lista geral de filmes (com suporte a filtro e paginação)
async function buscarFilmesNoServidor(nomeFilme, tipo = '', pagina = 1) {
    try {
        let url = `${BASE_URL}&s=${encodeURIComponent(nomeFilme)}&page=${pagina}`;
        if (tipo) {
            url += `&type=${encodeURIComponent(tipo)}`; // Filtro obrigatório de tipo (filme ou série)
        }

        const resposta = await fetch(url);
        const dados = await resposta.json();
        
        if (dados.Response === "True") {
            return {
                filmes: dados.Search,
                totalResultados: parseInt(dados.totalResults)
            };
        } else {
            return { filmes: [], totalResultados: 0 };
        }
    } catch (erro) {
        console.error("Erro na requisição de busca:", erro);
        return { filmes: [], totalResultados: 0 };
    }
}

// Função para buscar os detalhes profundos de um único filme (para o Modal)
async function obterDetalhesDoFilme(imdbID) {
    try {
        const resposta = await fetch(`${BASE_URL}&i=${encodeURIComponent(imdbID)}&plot=full`);
        return await resposta.json();
    } catch (erro) {
        console.error("Erro ao obter detalhes do filme:", erro);
        return null;
    }
}

// Expor no escopo global para uso pelos scripts simples
window.buscarFilmesNoServidor = buscarFilmesNoServidor;
window.obterDetalhesDoFilme = obterDetalhesDoFilme;


// js/storage.js - Gerenciamento do LocalStorage para Favoritos (versão sem módulos)

const STORAGE_KEY = 'cinebusca_favoritos';

// Busca a lista de filmes salvos no navegador
function obterFavoritos() {
    const favoritos = localStorage.getItem(STORAGE_KEY);
    return favoritos ? JSON.parse(favoritos) : [];
}

// Salva um filme na lista de favoritos
function salvarFavorito(filme) {
    const favoritos = obterFavoritos();
    // Evita duplicar o mesmo filme
    if (!favoritos.some(f => f.imdbID === filme.imdbID)) {
        favoritos.push(filme);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(favoritos));
        console.log(`Filme "${filme.Title}" adicionado aos favoritos.`);
    }
}

// Remove um filme da lista de favoritos
function removerFavorito(imdbID) {
    let favoritos = obterFavoritos();
    favoritos = favoritos.filter(f => f.imdbID !== imdbID);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favoritos));
    console.log("Filme removido dos favoritos.");
}

// Verifica se um filme específico já está favoritado
function ehFavorito(imdbID) {
    const favoritos = obterFavoritos();
    return favoritos.some(f => f.imdbID === imdbID);
}

// Expor funções no escopo global para uso por scripts não-modulares
window.obterFavoritos = obterFavoritos;
window.salvarFavorito = salvarFavorito;
window.removerFavorito = removerFavorito;
window.ehFavorito = ehFavorito;


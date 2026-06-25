// js/app.js - Controle de Interface, Eventos e Manipulação do DOM (versão sem módulos)

document.addEventListener('DOMContentLoaded', () => {
    // Seleção de Elementos do DOM
    const formBusca = document.getElementById('formBusca');
    const inputFilme = document.getElementById('inputFilme');
    const filtroTipo = document.getElementById('filtroTipo');
    const gridFilmes = document.getElementById('gridFilmes');
    const gridFavoritos = document.getElementById('gridFavoritos');
    const loading = document.getElementById('loading');
    
    // Elementos da Paginação
    const paginacao = document.getElementById('paginacao');
    const btnAnterior = document.getElementById('btnAnterior');
    const btnProximo = document.getElementById('btnProximo');
    const paginaAtualTxt = document.getElementById('paginaAtual');

    // Elementos do Modal
    const modal = document.getElementById('modalDetalhes');
    const conteudoModal = document.getElementById('conteudoModal');
    const fecharModalBtn = document.querySelector('.fechar-modal');

    // Estado da aplicação
    let termoAtual = '';
    let paginaAtual = 1;
    let totalPaginas = 1;

    // Detecta em qual página HTML o usuário está navegando
    const ehPaginaFavoritos = !!gridFavoritos;

    if (ehPaginaFavoritos) {
        renderizarFavoritos();
    }

    // Ouvinte do formulário de busca (index.html)
    if (formBusca) {
        formBusca.addEventListener('submit', (e) => {
            e.preventDefault();
            termoAtual = inputFilme.value.trim();
            paginaAtual = 1;
            realizarBusca();
        });

        if (filtroTipo) {
            filtroTipo.addEventListener('change', () => {
                if (termoAtual) {
                    paginaAtual = 1;
                    realizarBusca();
                }
            });
        }
    }

    // Função principal de busca e manipulação de interface
    async function realizarBusca() {
        // Exibe o Loading State exigido pelo roteiro
        if (loading) loading.classList.remove('loading-oculto');
        if (gridFilmes) gridFilmes.innerHTML = '';
        if (paginacao) paginacao.classList.add('paginacao-oculta');

        const tipo = filtroTipo ? filtroTipo.value : '';
        const resultado = await window.buscarFilmesNoServidor(termoAtual, tipo, paginaAtual);

        // Oculta o Loading State
        if (loading) loading.classList.add('loading-oculto');

        if (!resultado || resultado.filmes.length === 0) {
            if (gridFilmes) gridFilmes.innerHTML = `<p class="mensagem-inicial">Nenhum resultado encontrado para "${termoAtual}".</p>`;
            return;
        }

        // Criação dinâmica de elementos no DOM para cada filme
        resultado.filmes.forEach(filme => {
            const card = document.createElement('div');
            card.classList.add('card-filme');
            
            // Tratamento caso o filme não possua imagem de pôster
            const poster = filme.Poster !== 'N/A' ? filme.Poster : 'https://via.placeholder.com/400x560?text=Sem+Imagem';

            card.innerHTML = `
                <img src="${poster}" alt="${filme.Title}" loading="lazy">
                <div class="card-info">
                    <h3>${filme.Title}</h3>
                    <p>📅 Ano: ${filme.Year}</p>
                </div>
            `;

            // Evento para abrir detalhes ao clicar no Card
            card.addEventListener('click', () => abrirModalDetalhes(filme.imdbID));
            if (gridFilmes) gridFilmes.appendChild(card);
        });

        // Configuração da Paginação Obrigatória
        totalPaginas = Math.ceil(resultado.totalResultados / 10) || 1;
        if (paginaAtualTxt) paginaAtualTxt.textContent = `Página ${paginaAtual} de ${totalPaginas}`;
        if (paginacao) paginacao.classList.remove('paginacao-oculta');
        
        if (btnAnterior) btnAnterior.disabled = paginaAtual === 1;
        if (btnProximo) btnProximo.disabled = paginaAtual === totalPaginas;
    }

    // Paginação: Botão Avançar
    if (btnProximo) {
        btnProximo.addEventListener('click', () => {
            if (paginaAtual < totalPaginas) {
                paginaAtual++;
                realizarBusca();
            }
        });
    }
    // Botão Voltar
    if (btnAnterior) {
        btnAnterior.addEventListener('click', () => {
            if (paginaAtual > 1) {
                paginaAtual--;
                realizarBusca();
            }
        });
    }

    // Funcionalidade do Modal de Detalhes Completo
    async function abrirModalDetalhes(imdbID) {
        if (conteudoModal) conteudoModal.innerHTML = '<p>Carregando detalhes... ⏳</p>';
        if (modal) modal.classList.add('show');

        const detalhes = await window.obterDetalhesDoFilme(imdbID);
        if (!detalhes) {
            if (conteudoModal) conteudoModal.innerHTML = '<p>Erro ao carregar os dados.</p>';
            return;
        }

        const jaSalvo = window.ehFavorito(imdbID);
        const textoBotao = jaSalvo ? 'Remover dos Favoritos ❌' : 'Adicionar aos Favoritos ❤️';
        const poster = detalhes.Poster !== 'N/A' ? detalhes.Poster : 'https://via.placeholder.com/400x560?text=Sem+Imagem';

        if (conteudoModal) conteudoModal.innerHTML = `
            <div class="modal-detalhes-layout">
                <img src="${poster}" alt="${detalhes.Title}">
                <div class="modal-textos">
                    <h2>${detalhes.Title}</h2>
                    <p><strong>Sinopse:</strong> ${detalhes.Plot}</p>
                    <p><strong>Gênero:</strong> ${detalhes.Genre}</p>
                    <p><strong>Nota IMDb:</strong> ⭐ ${detalhes.imdbRating}</p>
                    <p><strong>Atores:</strong> ${detalhes.Actors}</p>
                    <button id="btnAcaoFavorito" class="btn-fav">${textoBotao}</button>
                </div>
            </div>
        `;

        // Lógica de favoritar dentro do modal usando o storage.js
        const btnAcao = document.getElementById('btnAcaoFavorito');
        if (btnAcao) {
            btnAcao.addEventListener('click', function() {
                if (window.ehFavorito(imdbID)) {
                    window.removerFavorito(imdbID);
                    this.textContent = 'Adicionar aos Favoritos ❤️';
                } else {
                    window.salvarFavorito({
                        Title: detalhes.Title,
                        Year: detalhes.Year,
                        Poster: detalhes.Poster,
                        imdbID: imdbID
                    });
                    this.textContent = 'Remover dos Favoritos ❌';
                }
                if (ehPaginaFavoritos) renderizarFavoritos();
            });
        }
    }

    // Lista os favoritos salvos no LocalStorage (favoritos.html)
    function renderizarFavoritos() {
        if (!gridFavoritos) return;
        gridFavoritos.innerHTML = '';
        const favoritos = window.obterFavoritos();

        if (!favoritos || favoritos.length === 0) {
            gridFavoritos.innerHTML = '<p class="mensagem-inicial">Você ainda não salvou nenhum filme nos favoritos.</p>';
            return;
        }

        favoritos.forEach(filme => {
            const card = document.createElement('div');
            card.classList.add('card-filme');
            card.innerHTML = `
                <img src="${filme.Poster}" alt="${filme.Title}">
                <div class="card-info">
                    <h3>${filme.Title}</h3>
                    <p>📅 Ano: ${filme.Year}</p>
                </div>
            `;
            card.addEventListener('click', () => abrirModalDetalhes(filme.imdbID));
            gridFavoritos.appendChild(card);
        });
    }

    // Fechar Modal
    if (fecharModalBtn) {
        fecharModalBtn.addEventListener('click', () => {
            if (modal) modal.classList.remove('show');
        });
        window.addEventListener('click', (e) => {
            if (e.target === modal && modal) modal.classList.remove('show');
        });
    }
});

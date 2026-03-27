let libraryData = JSON.parse(localStorage.getItem('my_notion_library')) || [];
let wishlistData = JSON.parse(localStorage.getItem('notion_wishlist_data')) || [];

document.addEventListener('DOMContentLoaded', () => {
    updateUI();
    renderWishlist();
});

// Função robusta para extrair o mês
function extrairMes(dataCompleta) {
    if (!dataCompleta) return "Sem Data";
    
    const meses = [
        "janeiro", "fevereiro", "março", "abril", "maio", "junho",
        "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"
    ];
    
    const dataLower = dataCompleta.toLowerCase();
    const mesEncontrado = meses.find(mes => dataLower.includes(mes));
    
    // Se achar o mês, retorna com a primeira letra maiúscula. Se não, retorna "Outros"
    return mesEncontrado ? mesEncontrado.charAt(0).toUpperCase() + mesEncontrado.slice(1) : "Outros";
}

function addTableBook() {
    const nome = prompt("Nome do Livro:");
    if (!nome) return;

    const data = prompt("Data da leitura (ex: 01 de janeiro de 2026):", "01 de janeiro de 2026");
    const autor = prompt("Autor(a):");
    const saga = prompt("Saga? (Sim/Não):", "Não");
    const capa = prompt("URL da Imagem da Capa:", "https://");
    const link = prompt("URL do Link:");

    libraryData.push({
        nome,
        data: data || "Sem Data", 
        mesAgrupador: extrairMes(data || ""), 
        autor: autor || "Desconhecido",
        saga: saga || "Não",
        capa: capa || "https://via.placeholder.com/200x300?text=Sem+Capa",
        link: link || "#"
    });

    saveAndRefresh();
}

function renderGallery(mode = 'all') {
    const grid = document.getElementById('book-grid');
    if (!grid) return;
    grid.innerHTML = '';

    if (mode === 'all') {
        libraryData.forEach((book, index) => {
            grid.appendChild(createCard(book, index));
        });
    } else {
        // Pega os meses únicos e remove qualquer "undefined" ou nulo por segurança
        const mesesExistentes = [...new Set(libraryData.map(b => b.mesAgrupador || "Outros"))];
        
        mesesExistentes.forEach(mes => {
            const tituloMes = document.createElement('div');
            tituloMes.className = 'month-title';
            tituloMes.innerText = mes;
            grid.appendChild(tituloMes);

            libraryData.filter(b => (b.mesAgrupador || "Outros") === mes).forEach(book => {
                grid.appendChild(createCard(book, libraryData.indexOf(book)));
            });
        });
    }
}

function renderTable() {
    const tbody = document.getElementById('reading-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    libraryData.forEach((book, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight: 500;">${book.nome}</td>
            <td>${book.data}</td>
            <td><span class="badge badge-yellow">${book.autor}</span></td>
            <td><span class="badge ${book.saga.toLowerCase() === 'sim' ? 'badge-green' : 'badge-red'}">${book.saga}</span></td>
            <td><a href="${book.link}" target="_blank" style="color: #2383e2; text-decoration: none;">Link</a></td>
            <td><button onclick="deleteBook(${index})" style="background:none; border:none; color:#ff4d4d; cursor:pointer">✕</button></td>
        `;
        tbody.appendChild(tr);
    });
}

function createCard(book, index) {
    const card = document.createElement('div');
    card.className = 'book-card';
    card.innerHTML = `
        <button class="btn-delete-card" onclick="deleteBook(${index})">✕</button>
        <div class="card-cover">
            <img src="${book.capa}" onerror="this.src='https://via.placeholder.com/200x300?text=Capa+Indisponível'">
        </div>
        <div class="card-title">${book.nome}</div>
    `;
    return card;
}

function filterGallery(mode) {
    document.getElementById('tab-all').classList.toggle('active', mode === 'all');
    document.getElementById('tab-month').classList.toggle('active', mode === 'month');
    renderGallery(mode);
}

function saveAndRefresh() {
    localStorage.setItem('my_notion_library', JSON.stringify(libraryData));
    const currentMode = document.getElementById('tab-month').classList.contains('active') ? 'month' : 'all';
    renderTable();
    renderGallery(currentMode);
}

function deleteBook(index) {
    if (confirm(`Remover "${libraryData[index].nome}"?`)) {
        libraryData.splice(index, 1);
        saveAndRefresh();
    }
}

// --- Funções da Wishlist (Mantenha as mesmas) ---
function renderWishlist() {
    const container = document.getElementById('wishlist-container');
    if (!container) return;
    container.innerHTML = '';
    wishlistData.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.innerHTML = `
            <input type="checkbox" id="wish-${index}" ${item.done ? 'checked' : ''} onchange="toggleWish(${index})">
            <label for="wish-${index}"><span>${item.text}</span></label>
            <button onclick="deleteWish(${index})" style="margin-left: auto; background:none; border:none; color:#555; cursor:pointer">✕</button>
        `;
        container.appendChild(div);
    });
}
function addWishlistItem() {
    const text = prompt("Livro para a lista de desejos:");
    if (text) { wishlistData.push({ text, done: false }); saveWishlist(); }
}
function toggleWish(index) {
    wishlistData[index].done = !wishlistData[index].done;
    saveWishlist();
}
function deleteWish(index) {
    wishlistData.splice(index, 1);
    saveWishlist();
}
function saveWishlist() {
    localStorage.setItem('notion_wishlist_data', JSON.stringify(wishlistData));
    renderWishlist();
}



// --- RENDERIZAÇÃO DA TABELA COM EDIÇÃO ---
function renderTable() {
    const tbody = document.getElementById('reading-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    libraryData.forEach((book, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td contenteditable="true" onblur="updateCell(${index}, 'nome', this)">${book.nome}</td>
            <td contenteditable="true" onblur="updateCell(${index}, 'data', this)">${book.data}</td>
            <td contenteditable="true" onblur="updateCell(${index}, 'autor', this)">${book.autor}</td>
            <td contenteditable="true" onblur="updateCell(${index}, 'saga', this)">${book.saga}</td>
            <td contenteditable="true" onblur="updateCell(${index}, 'link', this)">${book.link}</td>
            <td><button onclick="deleteBook(${index})" style="background:none; border:none; color:#ff4d4d; cursor:pointer">✕</button></td>
        `;
        tbody.appendChild(tr);
    });
}

// --- FUNÇÃO PARA SALVAR A EDIÇÃO ---
function updateCell(index, campo, elemento) {
    const novoValor = elemento.innerText.trim();
    
    // Atualiza o dado no array principal
    libraryData[index][campo] = novoValor;
    
    // Se o campo editado for a data, precisamos atualizar o mesAgrupador para a galeria
    if (campo === 'data') {
        libraryData[index].mesAgrupador = extrairMes(novoValor);
    }
    
    // Salva no LocalStorage e atualiza a Galeria (sem renderizar a tabela de novo para não perder o foco)
    localStorage.setItem('my_notion_library', JSON.stringify(libraryData));
    renderGallery(document.getElementById('tab-month').classList.contains('active') ? 'month' : 'all');
}
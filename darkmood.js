// --- LÓGICA DE TEMA (CLARO/ESCURO) ---

// Verifica se o usuário já tinha uma preferência salva
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    document.getElementById('theme-btn').innerText = '☀️';
}

function toggleTheme() {
    const body = document.body;
    const btn = document.getElementById('theme-btn');
    
    body.classList.toggle('dark-mode');
    
    if (body.classList.contains('dark-mode')) {
        localStorage.setItem('theme', 'dark');
        btn.innerText = '☀️';
    } else {
        localStorage.setItem('theme', 'light');
        btn.innerText = '🌙';
    }
}

// ... (Mantenha o restante das suas funções addTableBook, renderGallery, etc abaixo)
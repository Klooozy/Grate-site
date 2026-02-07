// API URL (поменяйте на ваш)
const API_URL = 'http://localhost:3000/api';

// Глобальные переменные
let currentUser = null;

// Загрузка пользователя из localStorage
function loadUser() {
    const userData = localStorage.getItem('user');
    if (userData) {
        currentUser = JSON.parse(userData);
        updateUIForLoggedInUser();
    }
}

// Обновление UI для авторизованного пользователя
function updateUIForLoggedInUser() {
    const userInfo = document.getElementById('userInfo');
    const authButtons = document.getElementById('authButtons');
    const createAdBtn = document.getElementById('createAdBtn');
    const userName = document.getElementById('userName');
    
    if (currentUser) {
        // Показываем информацию о пользователе
        if (userInfo) userInfo.style.display = 'flex';
        if (authButtons) authButtons.style.display = 'none';
        if (createAdBtn) createAdBtn.style.display = 'inline-flex';
        if (userName) userName.textContent = currentUser.name || currentUser.phone;
    } else {
        // Показываем кнопки авторизации
        if (userInfo) userInfo.style.display = 'none';
        if (authButtons) authButtons.style.display = 'flex';
        if (createAdBtn) createAdBtn.style.display = 'none';
    }
}

// Выход из системы
function logout() {
    localStorage.removeItem('user');
    currentUser = null;
    updateUIForLoggedInUser();
    window.location.href = 'index.html';
}

// Загрузка объявлений
async function loadAds() {
    const adsContainer = document.getElementById('adsContainer');
    const noAdsMessage = document.getElementById('noAdsMessage');
    const loadingMessage = document.getElementById('loadingMessage');
    
    if (loadingMessage) loadingMessage.style.display = 'block';
    
    try {
        const response = await fetch(`${API_URL}/ads`);
        if (!response.ok) throw new Error('Ошибка загрузки объявлений');
        
        const ads = await response.json();
        
        if (loadingMessage) loadingMessage.style.display = 'none';
        
        if (ads.length === 0) {
            if (noAdsMessage) noAdsMessage.style.display = 'block';
            if (adsContainer) adsContainer.innerHTML = '';
            return;
        }
        
        if (noAdsMessage) noAdsMessage.style.display = 'none';
        if (adsContainer) renderAds(ads, adsContainer);
    } catch (error) {
        console.error('Ошибка:', error);
        if (loadingMessage) loadingMessage.style.display = 'none';
        if (adsContainer) {
            adsContainer.innerHTML = `
                <div class="error-message">
                    <p>Не удалось загрузить объявления. Попробуйте позже.</p>
                </div>
            `;
        }
    }
}

// Отображение объявлений
function renderAds(ads, container) {
    container.innerHTML = '';
    
    ads.forEach(ad => {
        const adElement = document.createElement('div');
        adElement.className = 'ad-card';
        adElement.innerHTML = `
            <img src="${ad.main_image || 'https://via.placeholder.com/400x300?text=No+Image'}" 
                 alt="${ad.title}" 
                 class="ad-image"
                 onerror="this.src='https://via.placeholder.com/400x300?text=No+Image'">
            <div class="ad-info">
                <h3 class="ad-title">${ad.title}</h3>
                ${ad.price ? `<p class="ad-price">${parseFloat(ad.price).toLocaleString('ru-RU')} ₽</p>` : ''}
                <p class="ad-description">${ad.description.substring(0, 100)}...</p>
                <p class="ad-location">
                    <i class="fas fa-map-marker-alt"></i> ${ad.location}
                </p>
                <p class="ad-date">
                    <i class="far fa-clock"></i> ${new Date(ad.created_at).toLocaleDateString('ru-RU')}
                </p>
            </div>
        `;
        
        adElement.addEventListener('click', () => {
            window.location.href = `item.html?id=${ad.id}`;
        });
        
        container.appendChild(adElement);
    });
}

// Поиск объявлений
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput?.value.trim();
    
    if (searchTerm) {
        localStorage.setItem('searchQuery', searchTerm);
        window.location.href = `search.html?q=${encodeURIComponent(searchTerm)}`;
    }
}

// Обработчик Enter в поле поиска
document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
        
        // Автозаполнение поиска
        const savedQuery = localStorage.getItem('searchQuery');
        if (savedQuery) {
            searchInput.value = savedQuery;
        }
    }
    
    // Загружаем данные
    loadUser();
    if (window.location.pathname.endsWith('index.html') || 
        window.location.pathname === '/') {
        loadAds();
    }
});
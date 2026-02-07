const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', async () => {
    // Получаем поисковый запрос из URL
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('q');
    
    if (!searchQuery) {
        window.location.href = 'index.html';
        return;
    }
    
    await performSearch(searchQuery);
    setupSearch();
});

// Выполнение поиска
async function performSearch(query) {
    const searchResults = document.getElementById('searchResults');
    const searchResultsTitle = document.getElementById('searchResultsTitle');
    const noResultsMessage = document.getElementById('noResultsMessage');
    const loadingMessage = document.getElementById('loadingMessage');
    
    // Обновляем заголовок
    searchResultsTitle.textContent = `Результаты поиска: "${query}"`;
    
    // Показываем индикатор загрузки
    if (loadingMessage) loadingMessage.style.display = 'block';
    if (noResultsMessage) noResultsMessage.style.display = 'none';
    if (searchResults) searchResults.innerHTML = '';
    
    try {
        const response = await fetch(`${API_URL}/ads/search/${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error('Ошибка поиска');
        
        const ads = await response.json();
        
        if (loadingMessage) loadingMessage.style.display = 'none';
        
        if (ads.length === 0) {
            if (noResultsMessage) noResultsMessage.style.display = 'block';
            return;
        }
        
        renderSearchResults(ads);
    } catch (error) {
        console.error('Ошибка:', error);
        if (loadingMessage) loadingMessage.style.display = 'none';
        if (searchResults) {
            searchResults.innerHTML = `
                <div class="error-message">
                    <p>Ошибка при поиске объявлений. Попробуйте позже.</p>
                </div>
            `;
        }
    }
}

// Отображение результатов поиска
function renderSearchResults(ads) {
    const searchResults = document.getElementById('searchResults');
    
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
        
        searchResults.appendChild(adElement);
    });
}

// Настройка поиска
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        // Автозаполнение поиска
        const urlParams = new URLSearchParams(window.location.search);
        const searchQuery = urlParams.get('q');
        if (searchQuery) {
            searchInput.value = decodeURIComponent(searchQuery);
            localStorage.setItem('searchQuery', decodeURIComponent(searchQuery));
        }
        
        // Обработчик Enter
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearchFromInput();
            }
        });
    }
}

// Поиск из поля ввода
function performSearchFromInput() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput?.value.trim();
    
    if (searchTerm) {
        window.location.href = `search.html?q=${encodeURIComponent(searchTerm)}`;
    }
}

// Глобальная функция для кнопки поиска
function performSearch() {
    performSearchFromInput();
}
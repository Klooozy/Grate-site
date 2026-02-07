const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', async () => {
    // Получаем ID объявления из URL
    const urlParams = new URLSearchParams(window.location.search);
    const adId = urlParams.get('id');
    
    if (!adId) {
        window.location.href = 'index.html';
        return;
    }
    
    await loadAd(adId);
    setupSearch();
});

// Загрузка данных объявления
async function loadAd(adId) {
    const loadingIndicator = document.createElement('div');
    loadingIndicator.className = 'loading-message';
    loadingIndicator.innerHTML = `
        <div class="spinner"></div>
        <p>Загрузка объявления...</p>
    `;
    
    document.querySelector('.item-detail').appendChild(loadingIndicator);
    
    try {
        const response = await fetch(`${API_URL}/ads/${adId}`);
        if (!response.ok) throw new Error('Объявление не найдено');
        
        const ad = await response.json();
        renderAd(ad);
    } catch (error) {
        console.error('Ошибка:', error);
        document.querySelector('.item-detail').innerHTML = `
            <div class="error-message">
                <h3>Объявление не найдено</h3>
                <p>${error.message}</p>
                <button onclick="window.location.href='index.html'" class="btn btn-primary">
                    <i class="fas fa-arrow-left"></i> Вернуться на главную
                </button>
            </div>
        `;
    } finally {
        loadingIndicator.remove();
    }
}

// Отображение данных объявления
function renderAd(ad) {
    // Заполняем основные поля
    document.getElementById('itemTitle').textContent = ad.title;
    document.getElementById('itemDescription').textContent = ad.description;
    document.getElementById('itemLocation').textContent = ad.location;
    document.getElementById('itemCategory').textContent = ad.category || 'Не указана';
    document.getElementById('itemContact').textContent = ad.user_name 
        ? `${ad.user_name} (${ad.user_phone})` 
        : ad.user_phone;
    document.getElementById('itemDate').textContent = new Date(ad.created_at).toLocaleString('ru-RU');
    
    // Цена
    const priceElement = document.getElementById('itemPrice');
    if (ad.price) {
        priceElement.textContent = `${parseFloat(ad.price).toLocaleString('ru-RU')} ₽`;
        priceElement.style.display = 'block';
    } else {
        priceElement.style.display = 'none';
    }
    
    // Изображения
    renderImages(ad.images || []);
}

// Отображение изображений
function renderImages(images) {
    const mainImage = document.getElementById('mainImage');
    const thumbnailsContainer = document.getElementById('thumbnails');
    
    if (images.length === 0) {
        // Если нет изображений, используем заглушку
        mainImage.src = 'https://via.placeholder.com/800x600?text=No+Image';
        thumbnailsContainer.innerHTML = '';
        return;
    }
    
    // Основное изображение (первое или помеченное как основное)
    const mainImg = images.find(img => img.is_main) || images[0];
    mainImage.src = mainImg.image_url;
    mainImage.alt = 'Основное фото товара';
    
    // Миниатюры
    thumbnailsContainer.innerHTML = '';
    images.forEach((img, index) => {
        const thumbnail = document.createElement('div');
        thumbnail.className = `thumbnail ${img.id === mainImg.id ? 'active' : ''}`;
        thumbnail.innerHTML = `<img src="${img.image_url}" alt="Фото ${index + 1}">`;
        
        thumbnail.addEventListener('click', () => {
            // Меняем основное изображение
            mainImage.src = img.image_url;
            
            // Обновляем активную миниатюру
            document.querySelectorAll('.thumbnail').forEach(t => t.classList.remove('active'));
            thumbnail.classList.add('active');
        });
        
        thumbnailsContainer.appendChild(thumbnail);
    });
}

// Настройка поиска
function setupSearch() {
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        // Автозаполнение поиска
        const savedQuery = localStorage.getItem('searchQuery');
        if (savedQuery) {
            searchInput.value = savedQuery;
        }
        
        // Обработчик Enter
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
}

// Поиск
function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchTerm = searchInput?.value.trim();
    
    if (searchTerm) {
        localStorage.setItem('searchQuery', searchTerm);
        window.location.href = `search.html?q=${encodeURIComponent(searchTerm)}`;
    }
}
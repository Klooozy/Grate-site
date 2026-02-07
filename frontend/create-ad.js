const API_URL = 'http://localhost:3000/api';

let selectedFiles = [];

document.addEventListener('DOMContentLoaded', () => {
    const createAdForm = document.getElementById('createAdForm');
    const fileInput = document.getElementById('images');
    const fileList = document.getElementById('fileList');
    const submitBtn = document.getElementById('submitBtn');
    
    // Проверяем авторизацию
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    
    // Обработка выбора файлов
    if (fileInput) {
        fileInput.addEventListener('change', handleFileSelect);
    }
    
    // Обработка отправки формы
    if (createAdForm) {
        createAdForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (!validateForm()) {
                return;
            }
            
            try {
                // Показываем индикатор загрузки
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Публикация...';
                
                // Собираем данные формы
                const formData = new FormData();
                formData.append('userId', user.id);
                formData.append('title', document.getElementById('title').value);
                formData.append('description', document.getElementById('description').value);
                formData.append('price', document.getElementById('price').value || '0');
                formData.append('location', document.getElementById('location').value);
                formData.append('category', document.getElementById('category').value);
                
                // Добавляем файлы
                selectedFiles.forEach((file, index) => {
                    if (index < 5) { // Ограничиваем 5 файлами
                        formData.append('images', file);
                    }
                });
                
                // Отправляем запрос
                const response = await fetch(`${API_URL}/ads`, {
                    method: 'POST',
                    body: formData
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    showMessage('Объявление успешно опубликовано!', 'success');
                    
                    // Перенаправляем на главную через 2 секунды
                    setTimeout(() => {
                        window.location.href = 'index.html';
                    }, 2000);
                } else {
                    showMessage(data.error || 'Ошибка при публикации', 'error');
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Опубликовать';
                }
            } catch (error) {
                console.error('Ошибка:', error);
                showMessage('Ошибка соединения с сервером', 'error');
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Опубликовать';
            }
        });
    }
});

// Обработка выбора файлов
function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    const fileList = document.getElementById('fileList');
    
    // Очищаем предыдущий список
    selectedFiles = [];
    fileList.innerHTML = '';
    
    // Ограничиваем количество файлов (максимум 5)
    const limitedFiles = files.slice(0, 5);
    
    limitedFiles.forEach((file, index) => {
        // Проверяем тип файла
        if (!file.type.match('image.*')) {
            showMessage(`Файл "${file.name}" не является изображением`, 'error');
            return;
        }
        
        // Проверяем размер файла (максимум 10MB)
        if (file.size > 10 * 1024 * 1024) {
            showMessage(`Файл "${file.name}" слишком большой (макс. 10MB)`, 'error');
            return;
        }
        
        selectedFiles.push(file);
        
        // Создаем элемент списка файлов
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <span>${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            <button type="button" onclick="removeFile(${index})">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        fileList.appendChild(fileItem);
    });
}

// Удаление файла
function removeFile(index) {
    selectedFiles.splice(index, 1);
    
    // Обновляем список файлов
    const fileList = document.getElementById('fileList');
    fileList.innerHTML = '';
    
    selectedFiles.forEach((file, i) => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <span>${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)</span>
            <button type="button" onclick="removeFile(${i})">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        fileList.appendChild(fileItem);
    });
}

// Валидация формы
function validateForm() {
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('description').value.trim();
    const location = document.getElementById('location').value.trim();
    
    if (!title || title.length < 5) {
        showMessage('Название должно содержать не менее 5 символов', 'error');
        return false;
    }
    
    if (!description || description.length < 20) {
        showMessage('Описание должно содержать не менее 20 символов', 'error');
        return false;
    }
    
    if (!location || location.length < 3) {
        showMessage('Укажите местоположение', 'error');
        return false;
    }
    
    return true;
}

// Показать сообщение
function showMessage(text, type) {
    const messageDiv = document.getElementById('message');
    if (messageDiv) {
        messageDiv.textContent = text;
        messageDiv.className = `message ${type}`;
        messageDiv.style.display = 'block';
        
        // Автоматически скрываем через 5 секунд
        setTimeout(() => {
            messageDiv.style.display = 'none';
        }, 5000);
    }
}
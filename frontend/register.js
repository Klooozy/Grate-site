const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    const registerBtn = document.getElementById('registerBtn');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const passwordError = document.getElementById('passwordError');
    const confirmPasswordError = document.getElementById('confirmPasswordError');
    
    // Валидация пароля в реальном времени
    if (passwordInput && confirmPasswordInput) {
        confirmPasswordInput.addEventListener('input', validatePassword);
        passwordInput.addEventListener('input', validatePassword);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const phone = document.getElementById('phone').value.trim();
            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = passwordInput.value.trim();
            const confirmPassword = confirmPasswordInput.value.trim();
            
            // Валидация
            if (!phone || !password || !confirmPassword) {
                showMessage('Заполните все обязательные поля', 'error');
                return;
            }
            
            if (!validatePassword()) {
                return;
            }
            
            try {
                // Показываем индикатор загрузки
                registerBtn.disabled = true;
                registerBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Регистрация...';
                
                // Отправляем запрос на сервер
                const response = await fetch(`${API_URL}/register`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ 
                        phone, 
                        password, 
                        name: name || null, 
                        email: email || null 
                    }),
                });
                
                const data = await response.json();
                
                if (response.ok) {
                    showMessage('Регистрация успешна! Теперь вы можете войти.', 'success');
                    
                    // Очищаем форму
                    registerForm.reset();
                    
                    // Перенаправляем на страницу входа через 2 секунды
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 2000);
                } else {
                    showMessage(data.error || 'Ошибка регистрации', 'error');
                }
            } catch (error) {
                console.error('Ошибка:', error);
                showMessage('Ошибка соединения с сервером', 'error');
            } finally {
                registerBtn.disabled = false;
                registerBtn.innerHTML = '<i class="fas fa-user-plus"></i> Зарегистрироваться';
            }
        });
    }
});

// Валидация пароля
function validatePassword() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const passwordError = document.getElementById('passwordError');
    const confirmPasswordError = document.getElementById('confirmPasswordError');
    
    let isValid = true;
    
    // Очищаем предыдущие ошибки
    if (passwordError) passwordError.textContent = '';
    if (confirmPasswordError) confirmPasswordError.textContent = '';
    
    // Проверка длины пароля
    if (password.length > 0 && password.length < 6) {
        if (passwordError) {
            passwordError.textContent = 'Пароль должен содержать не менее 6 символов';
        }
        isValid = false;
    }
    
    // Проверка совпадения паролей
    if (password && confirmPassword && password !== confirmPassword) {
        if (confirmPasswordError) {
            confirmPasswordError.textContent = 'Пароли не совпадают';
        }
        isValid = false;
    }
    
    return isValid;
}

// Функция для показа сообщений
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
-- Создание базы данных
CREATE DATABASE grate_marketplace;

-- Подключение к базе данных
\c grate_marketplace;

-- Таблица пользователей
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    email VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица объявлений
CREATE TABLE advertisements (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2),
    location VARCHAR(200) NOT NULL,
    category VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица изображений объявлений
CREATE TABLE advertisement_images (
    id SERIAL PRIMARY KEY,
    advertisement_id INTEGER REFERENCES advertisements(id) ON DELETE CASCADE,
    image_url VARCHAR(500) NOT NULL,
    is_main BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Индексы для ускорения поиска
CREATE INDEX idx_ads_user_id ON advertisements(user_id);
CREATE INDEX idx_ads_title ON advertisements(title);
CREATE INDEX idx_ads_category ON advertisements(category);
CREATE INDEX idx_ads_status ON advertisements(status);
CREATE INDEX idx_users_phone ON users(phone);
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const fileUpload = require('express-fileupload');
const db = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({
    createParentPath: true,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
}));

// Папка для загрузки файлов
app.use('/uploads', express.static('uploads'));

// Проверка соединения с БД
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT NOW()');
        res.json({ status: 'OK', database: 'connected' });
    } catch (error) {
        res.status(500).json({ status: 'ERROR', database: 'disconnected' });
    }
});

// Регистрация пользователя
app.post('/api/register', async (req, res) => {
    const { phone, password, name, email } = req.body;

    if (!phone || !password) {
        return res.status(400).json({ error: 'Телефон и пароль обязательны' });
    }

    try {
        // Проверяем, существует ли пользователь
        const existingUser = await db.query(
            'SELECT id FROM users WHERE phone = $1',
            [phone]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: 'Пользователь с таким телефоном уже существует' });
        }

        // Хешируем пароль
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        // Создаем пользователя
        const result = await db.query(
            'INSERT INTO users (phone, password_hash, name, email) VALUES ($1, $2, $3, $4) RETURNING id, phone, name, email, created_at',
            [phone, passwordHash, name, email]
        );

        res.status(201).json({
            message: 'Пользователь успешно зарегистрирован',
            user: result.rows[0]
        });
    } catch (error) {
        console.error('Ошибка регистрации:', error);
        res.status(500).json({ error: 'Ошибка сервера при регистрации' });
    }
});

// Авторизация пользователя
app.post('/api/login', async (req, res) => {
    const { phone, password } = req.body;

    if (!phone || !password) {
        return res.status(400).json({ error: 'Телефон и пароль обязательны' });
    }

    try {
        // Ищем пользователя
        const result = await db.query(
            'SELECT id, phone, password_hash, name, email FROM users WHERE phone = $1',
            [phone]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Неверный телефон или пароль' });
        }

        const user = result.rows[0];

        // Проверяем пароль
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Неверный телефон или пароль' });
        }

        // Убираем хеш пароля из ответа
        delete user.password_hash;

        res.json({
            message: 'Авторизация успешна',
            user: user
        });
    } catch (error) {
        console.error('Ошибка авторизации:', error);
        res.status(500).json({ error: 'Ошибка сервера при авторизации' });
    }
});

// Получение всех объявлений
app.get('/api/ads', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                a.*,
                u.phone as user_phone,
                u.name as user_name,
                ai.image_url as main_image
            FROM advertisements a
            LEFT JOIN users u ON a.user_id = u.id
            LEFT JOIN advertisement_images ai ON a.id = ai.advertisement_id AND ai.is_main = true
            WHERE a.status = 'active'
            ORDER BY a.created_at DESC
        `);

        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения объявлений:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Получение объявления по ID
app.get('/api/ads/:id', async (req, res) => {
    try {
        const adId = req.params.id;

        // Получаем основную информацию об объявлении
        const adResult = await db.query(`
            SELECT 
                a.*,
                u.phone as user_phone,
                u.name as user_name
            FROM advertisements a
            LEFT JOIN users u ON a.user_id = u.id
            WHERE a.id = $1 AND a.status = 'active'
        `, [adId]);

        if (adResult.rows.length === 0) {
            return res.status(404).json({ error: 'Объявление не найдено' });
        }

        // Получаем изображения объявления
        const imagesResult = await db.query(
            'SELECT id, image_url, is_main FROM advertisement_images WHERE advertisement_id = $1 ORDER BY is_main DESC',
            [adId]
        );

        const ad = adResult.rows[0];
        ad.images = imagesResult.rows;

        res.json(ad);
    } catch (error) {
        console.error('Ошибка получения объявления:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Поиск объявлений
app.get('/api/ads/search/:query', async (req, res) => {
    try {
        const query = `%${req.params.query}%`;
        
        const result = await db.query(`
            SELECT 
                a.*,
                u.phone as user_phone,
                u.name as user_name,
                ai.image_url as main_image
            FROM advertisements a
            LEFT JOIN users u ON a.user_id = u.id
            LEFT JOIN advertisement_images ai ON a.id = ai.advertisement_id AND ai.is_main = true
            WHERE a.status = 'active' 
            AND (a.title ILIKE $1 OR a.description ILIKE $1 OR a.category ILIKE $1)
            ORDER BY a.created_at DESC
        `, [query]);

        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка поиска объявлений:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Создание нового объявления
app.post('/api/ads', async (req, res) => {
    const { userId, title, description, price, location, category } = req.body;

    if (!userId || !title || !description || !location) {
        return res.status(400).json({ error: 'Заполните обязательные поля' });
    }

    try {
        // Создаем объявление
        const result = await db.query(
            `INSERT INTO advertisements 
             (user_id, title, description, price, location, category) 
             VALUES ($1, $2, $3, $4, $5, $6) 
             RETURNING *`,
            [userId, title, description, price, location, category]
        );

        const newAd = result.rows[0];

        // Обработка изображений
        if (req.files && req.files.images) {
            const images = Array.isArray(req.files.images) 
                ? req.files.images 
                : [req.files.images];

            for (let i = 0; i < Math.min(images.length, 5); i++) {
                const image = images[i];
                const imageName = `${Date.now()}_${image.name}`;
                const imagePath = `uploads/${imageName}`;

                // Сохраняем файл
                await image.mv(imagePath);

                // Сохраняем в БД
                await db.query(
                    'INSERT INTO advertisement_images (advertisement_id, image_url, is_main) VALUES ($1, $2, $3)',
                    [newAd.id, `/uploads/${imageName}`, i === 0]
                );
            }
        }

        res.status(201).json({
            message: 'Объявление успешно создано',
            ad: newAd
        });
    } catch (error) {
        console.error('Ошибка создания объявления:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Получение пользователя по ID
app.get('/api/users/:id', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT id, phone, name, email, created_at FROM users WHERE id = $1',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка получения пользователя:', error);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

// Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
    console.log(`API доступен по адресу: http://localhost:${PORT}`);
});
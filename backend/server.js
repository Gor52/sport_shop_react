const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { Pool } = require('pg');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const pool = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

pool.on('connect', () => {
    console.log('Подключение к PostgreSQL установлено');
});

pool.on('error', (err) => {
    console.error('Ошибка подключения к PostgreSQL:', err);
});

async function initializeSystemRoles() {
    try {
        const adminCheck = await pool.query(
            "SELECT * FROM user_roles WHERE title = 'admin'"
        );
        
        if (adminCheck.rows.length === 0) {
            await pool.query(
                "INSERT INTO user_roles (title) VALUES ('admin')"
            );
            console.log('Системная роль "admin" создана');
        } else {
            console.log('Системная роль "admin" уже существует');
        }
        
        const userCheck = await pool.query(
            "SELECT * FROM user_roles WHERE title = 'user'"
        );
        
        if (userCheck.rows.length === 0) {
            await pool.query(
                "INSERT INTO user_roles (title) VALUES ('user')"
            );
            console.log('Системная роль "user" создана');
        } else {
            console.log('Системная роль "user" уже существует');
        }
    } catch (error) {
        console.error('Ошибка при инициализации системных ролей:', error);
    }
}

initializeSystemRoles();

app.get('/api/test', (req, res) => {
    res.json({ message: 'API работает!', timestamp: new Date() });
});

app.get('/api/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() as current_time');
        res.json({ 
            message: 'Подключение к БД работает!',
            current_time: result.rows[0].current_time
        });
    } catch (error) {
        console.error('Ошибка теста БД:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/user-roles/initialize', async (req, res) => {
    try {
        await initializeSystemRoles();
        const result = await pool.query('SELECT * FROM user_roles ORDER BY id_role');
        res.json({ 
            message: 'Системные роли инициализированы',
            roles: result.rows 
        });
    } catch (error) {
        console.error('Ошибка инициализации ролей:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/user-roles', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM user_roles ORDER BY id_role');
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса user_roles:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/manufacturers', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM manufacturers ORDER BY id_manufacturer');
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса manufacturers:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/manufacturers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM manufacturers WHERE id_manufacturer = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Производитель не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка запроса производителя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/manufacturers', async (req, res) => {
    try {
        const { title } = req.body;
        
        if (!title) {
            return res.status(400).json({ error: 'Название производителя обязательно' });
        }
        
        const result = await pool.query(
            'INSERT INTO manufacturers (title) VALUES ($1) RETURNING *',
            [title]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания производителя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/manufacturers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title } = req.body;
        
        if (!title) {
            return res.status(400).json({ error: 'Название производителя обязательно' });
        }
        
        const result = await pool.query(
            'UPDATE manufacturers SET title = $1 WHERE id_manufacturer = $2 RETURNING *',
            [title, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Производитель не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления производителя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/manufacturers/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM manufacturers WHERE id_manufacturer = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Производитель не найден' });
        }
        
        res.json({ message: 'Производитель удален', deleted: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления производителя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/categories', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM categories ORDER BY id_category');
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса categories:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM categories WHERE id_category = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка запроса категории:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/categories', async (req, res) => {
    try {
        const { title } = req.body;
        
        if (!title) {
            return res.status(400).json({ error: 'Название категории обязательно' });
        }
        
        const result = await pool.query(
            'INSERT INTO categories (title) VALUES ($1) RETURNING *',
            [title]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания категории:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title } = req.body;
        
        if (!title) {
            return res.status(400).json({ error: 'Название категории обязательно' });
        }
        
        const result = await pool.query(
            'UPDATE categories SET title = $1 WHERE id_category = $2 RETURNING *',
            [title, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления категории:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/categories/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM categories WHERE id_category = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Категория не найдена' });
        }
        
        res.json({ message: 'Категория удалена', deleted: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления категории:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/payment-types', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM payment_types ORDER BY id_payment_type');
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса payment_types:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/payment-types/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM payment_types WHERE id_payment_type = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Тип оплаты не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка запроса типа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/payment-types', async (req, res) => {
    try {
        const { title } = req.body;
        
        if (!title) {
            return res.status(400).json({ error: 'Название типа оплаты обязательно' });
        }
        
        const result = await pool.query(
            'INSERT INTO payment_types (title) VALUES ($1) RETURNING *',
            [title]
        );
        
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка создания типа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/payment-types/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title } = req.body;
        
        if (!title) {
            return res.status(400).json({ error: 'Название типа оплаты обязательно' });
        }
        
        const result = await pool.query(
            'UPDATE payment_types SET title = $1 WHERE id_payment_type = $2 RETURNING *',
            [title, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Тип оплаты не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления типа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/payment-types/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM payment_types WHERE id_payment_type = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Тип оплаты не найден' });
        }
        
        res.json({ message: 'Тип оплаты удален', deleted: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления типа оплаты:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { login: userLogin, password } = req.body;
        
        if (!userLogin || !password) {
            return res.status(400).json({ error: 'Логин и пароль обязательны' });
        }
        
        const result = await pool.query(`
            SELECT u.*, ur.title as role_title 
            FROM users u 
            LEFT JOIN user_roles ur ON u.role_id = ur.id_role 
            WHERE u.login = $1 OR u.email = $1
        `, [userLogin]);
        
        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Неверный логин или пароль' });
        }
        
        const user = result.rows[0];
        
        if (user.user_password !== password) {
            return res.status(401).json({ error: 'Неверный логин или пароль' });
        }
        
        delete user.user_password;
        
        res.json({
            user: {
                id: user.id_user,
                id_user: user.id_user,
                name: `${user.first_name} ${user.last_name}`,
                login: user.login,
                email: user.email,
                phone_number: user.phone_number,
                default_address: user.default_address,
                personal_discount: parseInt(user.personal_discount) || 0,
                role_id: user.role_id,
                role_title: user.role_title
            }
        });
    } catch (error) {
        console.error('Ошибка авторизации:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/auth/register', async (req, res) => {
    try {
        const { 
            last_name, 
            first_name, 
            middle_name, 
            login, 
            password, 
            email,
            phone_number
        } = req.body;
        
        if (!last_name || !first_name || !login || !password || !email) {
            return res.status(400).json({ error: 'Все обязательные поля должны быть заполнены' });
        }
        
        const existingUser = await pool.query(
            'SELECT * FROM users WHERE login = $1 OR email = $2 OR (phone_number IS NOT NULL AND phone_number = $3)',
            [login, email, phone_number || null]
        );
        
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ error: 'Пользователь с таким логином, email или телефоном уже существует' });
        }
        
        const roleResult = await pool.query(
            "SELECT id_role FROM user_roles WHERE title = 'user' LIMIT 1"
        );
        
        if (roleResult.rows.length === 0) {
            return res.status(500).json({ error: 'Роль "user" не найдена в системе' });
        }
        
        const userRoleId = roleResult.rows[0].id_role;
        
        const result = await pool.query(
            `INSERT INTO users 
            (last_name, first_name, middle_name, login, user_password, email, phone_number, personal_discount, role_id) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [last_name, first_name, middle_name || null, login, password, email, phone_number || null, 0, userRoleId]
        );
        
        const newUser = result.rows[0];
        
        const roleInfo = await pool.query(
            'SELECT title FROM user_roles WHERE id_role = $1',
            [userRoleId]
        );
        
        delete newUser.user_password;
        
        res.status(201).json({
            user: {
                id: newUser.id_user,
                id_user: newUser.id_user,
                name: `${newUser.first_name} ${newUser.last_name}`,
                login: newUser.login,
                email: newUser.email,
                phone_number: newUser.phone_number,
                default_address: newUser.default_address,
                personal_discount: parseInt(newUser.personal_discount) || 0,
                role_id: newUser.role_id,
                role_title: roleInfo.rows[0].title
            }
        });
    } catch (error) {
        console.error('Ошибка регистрации:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/users', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT u.*, ur.title as role_title 
            FROM users u 
            LEFT JOIN user_roles ur ON u.role_id = ur.id_role 
            ORDER BY u.id_user
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса users:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT u.*, ur.title as role_title 
            FROM users u 
            LEFT JOIN user_roles ur ON u.role_id = ur.id_role 
            WHERE u.id_user = $1
        `, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка запроса пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/users', async (req, res) => {
    try {
        const { 
            last_name, 
            first_name, 
            middle_name, 
            login, 
            user_password, 
            email,
            phone_number,
            default_address,
            personal_discount, 
            role_id 
        } = req.body;
        
        if (!last_name || !first_name || !login || !user_password || !email || !role_id) {
            return res.status(400).json({ error: 'Все обязательные поля должны быть заполнены' });
        }
        
        const result = await pool.query(
            `INSERT INTO users 
            (last_name, first_name, middle_name, login, user_password, email, phone_number, default_address, personal_discount, role_id) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id_user`,
            [last_name, first_name, middle_name, login, user_password, email, phone_number || null, default_address || null, personal_discount || 0, role_id]
        );
        
        const userId = result.rows[0].id_user;
        
        const fullResult = await pool.query(`
            SELECT u.*, ur.title as role_title 
            FROM users u 
            LEFT JOIN user_roles ur ON u.role_id = ur.id_role 
            WHERE u.id_user = $1
        `, [userId]);
        
        res.status(201).json(fullResult.rows[0]);
    } catch (error) {
        console.error('Ошибка создания пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            last_name, 
            first_name, 
            middle_name, 
            login, 
            user_password, 
            email,
            phone_number,
            default_address,
            personal_discount, 
            role_id 
        } = req.body;
        
        if (!last_name || !first_name || !login || !email || !role_id) {
            return res.status(400).json({ error: 'Все обязательные поля должны быть заполнены' });
        }
        
        let query, params;
        
        if (user_password) {
            query = `
                UPDATE users 
                SET last_name = $1, first_name = $2, middle_name = $3, login = $4, 
                    user_password = $5, email = $6, phone_number = $7, default_address = $8, 
                    personal_discount = $9, role_id = $10 
                WHERE id_user = $11 RETURNING id_user
            `;
            params = [last_name, first_name, middle_name, login, user_password, email, phone_number || null, default_address || null, personal_discount, role_id, id];
        } else {
            query = `
                UPDATE users 
                SET last_name = $1, first_name = $2, middle_name = $3, login = $4, 
                    email = $5, phone_number = $6, default_address = $7, 
                    personal_discount = $8, role_id = $9 
                WHERE id_user = $10 RETURNING id_user
            `;
            params = [last_name, first_name, middle_name, login, email, phone_number || null, default_address || null, personal_discount, role_id, id];
        }
        
        const result = await pool.query(query, params);
        
        if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Пользователь не найден' });
            }
            
            const fullResult = await pool.query(`
            SELECT u.*, ur.title as role_title 
            FROM users u 
            LEFT JOIN user_roles ur ON u.role_id = ur.id_role 
            WHERE u.id_user = $1
        `, [id]);
        
        res.json(fullResult.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM users WHERE id_user = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
        }
        
        res.json({ message: 'Пользователь удален', deleted: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                p.*,
                c.title as category_title,
                m.title as manufacturer_title
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id_category
            LEFT JOIN manufacturers m ON p.manufacturer_id = m.id_manufacturer
            ORDER BY p.id_product
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса products:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT 
                p.*,
                c.title as category_title,
                m.title as manufacturer_title
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id_category
            LEFT JOIN manufacturers m ON p.manufacturer_id = m.id_manufacturer
            WHERE p.id_product = $1
        `, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка запроса товара:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/products', async (req, res) => {
    try {
        const { 
            product_name, 
            category_id, 
            manufacturer_id, 
            discount, 
            price, 
            product_image 
        } = req.body;
        
        if (!product_name || !category_id || !manufacturer_id || !price) {
            return res.status(400).json({ error: 'Все обязательные поля должны быть заполнены' });
        }
        
        const result = await pool.query(
            `INSERT INTO products 
            (product_name, category_id, manufacturer_id, discount, price, product_image) 
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING id_product`,
            [product_name, category_id, manufacturer_id, discount || 0, price, product_image]
        );
        
        const productId = result.rows[0].id_product;
        
        const fullResult = await pool.query(`
            SELECT 
                p.*,
                c.title as category_title,
                m.title as manufacturer_title
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id_category
            LEFT JOIN manufacturers m ON p.manufacturer_id = m.id_manufacturer
            WHERE p.id_product = $1
        `, [productId]);
        
        res.status(201).json(fullResult.rows[0]);
    } catch (error) {
        console.error('Ошибка создания товара:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            product_name, 
            category_id, 
            manufacturer_id, 
            discount, 
            price, 
            product_image 
        } = req.body;
        
        if (!product_name || !category_id || !manufacturer_id || !price) {
            return res.status(400).json({ error: 'Все обязательные поля должны быть заполнены' });
        }
        
        const result = await pool.query(
            `UPDATE products 
            SET product_name = $1, category_id = $2, manufacturer_id = $3, 
                discount = $4, price = $5, product_image = $6 
            WHERE id_product = $7 RETURNING id_product`,
            [product_name, category_id, manufacturer_id, discount, price, product_image, id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        const fullResult = await pool.query(`
            SELECT 
                p.*,
                c.title as category_title,
                m.title as manufacturer_title
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id_category
            LEFT JOIN manufacturers m ON p.manufacturer_id = m.id_manufacturer
            WHERE p.id_product = $1
        `, [id]);
        
        res.json(fullResult.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления товара:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/products/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM products WHERE id_product = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар не найден' });
        }
        
        res.json({ message: 'Товар удален', deleted: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления товара:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/orders', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                o.*,
                u.first_name || ' ' || u.last_name as user_name,
                pt.title as payment_type_title
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id_user
            LEFT JOIN payment_types pt ON o.payment_type_id = pt.id_payment_type
            ORDER BY o.order_date DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса orders:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/orders/user/:user_id', async (req, res) => {
    try {
        const { user_id } = req.params;
        const result = await pool.query(`
            SELECT 
                o.*,
                pt.title as payment_type_title
            FROM orders o
            LEFT JOIN payment_types pt ON o.payment_type_id = pt.id_payment_type
            WHERE o.user_id = $1
            ORDER BY o.order_date DESC
        `, [user_id]);
        
        const ordersWithProducts = await Promise.all(
            result.rows.map(async (order) => {
                const productsResult = await pool.query(`
                    SELECT 
                        op.*,
                        p.product_name,
                        p.product_image,
                        p.price as product_price,
                        c.title as category_title,
                        m.title as manufacturer_title
                    FROM order_products op
                    LEFT JOIN products p ON op.product_id = p.id_product
                    LEFT JOIN categories c ON p.category_id = c.id_category
                    LEFT JOIN manufacturers m ON p.manufacturer_id = m.id_manufacturer
                    WHERE op.order_id = $1
                `, [order.id_order]);
                
                return {
                    ...order,
                    products: productsResult.rows
                };
            })
        );
        
        res.json(ordersWithProducts);
    } catch (error) {
        console.error('Ошибка запроса заказов пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query(`
            SELECT 
                o.*,
                u.first_name || ' ' || u.last_name as user_name,
                pt.title as payment_type_title
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id_user
            LEFT JOIN payment_types pt ON o.payment_type_id = pt.id_payment_type
            WHERE o.id_order = $1
        `, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }
        
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Ошибка запроса заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/orders', async (req, res) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        const { 
            user_id, 
            payment_type_id, 
            order_date, 
            delivery_address,
            order_status,
            order_comment,
            total_cost,
            products // Массив товаров из корзины [{product_id, quantity}]
        } = req.body;
        
        if (!user_id || !payment_type_id || !total_cost || !delivery_address) {
            await client.query('ROLLBACK');
            return res.status(400).json({ error: 'Все обязательные поля должны быть заполнены' });
        }
        
        const orderResult = await client.query(
            `INSERT INTO orders 
            (user_id, payment_type_id, order_date, delivery_address, order_status, order_comment, total_cost) 
            VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [
                user_id, 
                payment_type_id, 
                order_date || new Date(), 
                delivery_address,
                order_status || 'новый',
                order_comment || null,
                total_cost
            ]
        );
        
        const order = orderResult.rows[0];
        const orderId = order.id_order;
        
        if (products && products.length > 0) {
            for (const product of products) {
                await client.query(
                    `INSERT INTO order_products (order_id, product_id, quantity)
                    VALUES ($1, $2, $3)`,
                    [orderId, product.product_id, product.quantity]
                );
            }
            
            await client.query(
                'DELETE FROM cart WHERE user_id = $1',
                [user_id]
            );
        }
        
        await client.query('COMMIT');
        
        const fullOrderResult = await client.query(`
            SELECT 
                o.*,
                u.first_name || ' ' || u.last_name as user_name,
                pt.title as payment_type_title
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id_user
            LEFT JOIN payment_types pt ON o.payment_type_id = pt.id_payment_type
            WHERE o.id_order = $1
        `, [orderId]);
        
        res.status(201).json(fullOrderResult.rows[0]);
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Ошибка создания заказа:', error);
        res.status(500).json({ error: error.message });
    } finally {
        client.release();
    }
});

app.put('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            user_id, 
            payment_type_id, 
            order_date, 
            delivery_address,
            order_status,
            order_comment,
            total_cost 
        } = req.body;
        
        if (!user_id || !payment_type_id || !total_cost || !delivery_address) {
            return res.status(400).json({ error: 'Все обязательные поля должны быть заполнены' });
        }
        
        const result = await pool.query(
            `UPDATE orders 
            SET user_id = $1, payment_type_id = $2, order_date = $3, delivery_address = $4, order_status = $5, order_comment = $6, total_cost = $7 
            WHERE id_order = $8 RETURNING id_order`,
            [user_id, payment_type_id, order_date, delivery_address, order_status || 'новый', order_comment || null, total_cost, id]
        );
        
        if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Заказ не найден' });
            }
            
            const fullResult = await pool.query(`
            SELECT 
                o.*,
                u.first_name || ' ' || u.last_name as user_name,
                pt.title as payment_type_title
            FROM orders o
            LEFT JOIN users u ON o.user_id = u.id_user
            LEFT JOIN payment_types pt ON o.payment_type_id = pt.id_payment_type
            WHERE o.id_order = $1
        `, [id]);
        
        res.json(fullResult.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/orders/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM orders WHERE id_order = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Заказ не найден' });
        }
        
        res.json({ message: 'Заказ удален', deleted: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления заказа:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/cart/:user_id', async (req, res) => {
    try {
        const { user_id } = req.params;
        const result = await pool.query(`
            SELECT 
                c.*,
                p.product_name,
                p.product_image,
                (c.price * c.quantity) as total_price
            FROM cart c
            LEFT JOIN products p ON c.product_id = p.id_product
            WHERE c.user_id = $1
            ORDER BY c.id_cart_item
        `, [user_id]);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/cart', async (req, res) => {
    try {
        const { user_id, product_id, quantity, price } = req.body;
        
        if (!user_id || !product_id || !quantity || !price) {
            return res.status(400).json({ error: 'Все поля обязательны' });
        }
        
        const result = await pool.query(
            `INSERT INTO cart (user_id, product_id, quantity, price) 
            VALUES ($1, $2, $3, $4) 
            ON CONFLICT (user_id, product_id) 
            DO UPDATE SET quantity = EXCLUDED.quantity, price = EXCLUDED.price
            RETURNING user_id, product_id`,
            [user_id, product_id, quantity, price]
        );
        
        const fullResult = await pool.query(`
            SELECT 
                c.*,
                p.product_name,
                p.product_image,
                (c.price * c.quantity) as total_price
            FROM cart c
            LEFT JOIN products p ON c.product_id = p.id_product
            WHERE c.user_id = $1 AND c.product_id = $2
        `, [user_id, product_id]);
        
        res.status(201).json(fullResult.rows[0]);
    } catch (error) {
        console.error('Ошибка добавления в корзину:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/cart/:user_id/:product_id', async (req, res) => {
    try {
        const { user_id, product_id } = req.params;
        const { quantity, price } = req.body;
        
        if (!quantity || !price) {
            return res.status(400).json({ error: 'Количество и цена обязательны' });
        }
        
        const result = await pool.query(
            `UPDATE cart 
            SET quantity = $1, price = $2 
            WHERE user_id = $3 AND product_id = $4 
            RETURNING user_id, product_id`,
            [quantity, price, user_id, product_id]
        );
        
        if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Товар в корзине не найден' });
            }
            
            const fullResult = await pool.query(`
            SELECT 
                c.*,
                p.product_name,
                p.product_image,
                (c.price * c.quantity) as total_price
            FROM cart c
            LEFT JOIN products p ON c.product_id = p.id_product
            WHERE c.user_id = $1 AND c.product_id = $2
        `, [user_id, product_id]);
        
        res.json(fullResult.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/cart/:user_id/:product_id', async (req, res) => {
    try {
        const { user_id, product_id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM cart WHERE user_id = $1 AND product_id = $2 RETURNING *',
            [user_id, product_id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Товар в корзине не найден' });
        }
        
        res.json({ message: 'Товар удален из корзины', deleted: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления из корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/cart/:user_id', async (req, res) => {
    try {
        const { user_id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM cart WHERE user_id = $1 RETURNING *',
            [user_id]
        );
        
        res.json({ message: 'Корзина очищена', deleted_count: result.rows.length });
    } catch (error) {
        console.error('Ошибка очистки корзины:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/reviews', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT 
                r.*,
                u.first_name || ' ' || u.last_name as user_name,
                p.product_name
            FROM reviews r
            LEFT JOIN users u ON r.user_id = u.id_user
            LEFT JOIN products p ON r.product_id = p.id_product
            ORDER BY r.review_date DESC
        `);
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса reviews:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/reviews/product/:product_id', async (req, res) => {
    try {
        const { product_id } = req.params;
        const result = await pool.query(`
            SELECT 
                r.*,
                u.first_name || ' ' || u.last_name as user_name
            FROM reviews r
            LEFT JOIN users u ON r.user_id = u.id_user
            WHERE r.product_id = $1
            ORDER BY r.review_date DESC
        `, [product_id]);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса отзывов:', error);
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/reviews/user/:user_id', async (req, res) => {
    try {
        const { user_id } = req.params;
        const result = await pool.query(`
            SELECT 
                r.*,
                p.product_name
            FROM reviews r
            LEFT JOIN products p ON r.product_id = p.id_product
            WHERE r.user_id = $1
            ORDER BY r.review_date DESC
        `, [user_id]);
        
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка запроса отзывов пользователя:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/reviews', async (req, res) => {
    try {
        const { product_id, user_id, rating, comment } = req.body;
        
        if (!product_id || !user_id || !rating) {
            return res.status(400).json({ error: 'Product ID, User ID и Rating обязательны' });
        }
        
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating должен быть от 1 до 5' });
        }
        
        const result = await pool.query(
            `INSERT INTO reviews (product_id, user_id, rating, comment) 
            VALUES ($1, $2, $3, $4) RETURNING id_review`,
            [product_id, user_id, rating, comment]
        );
        
        const reviewId = result.rows[0].id_review;
        
        const fullResult = await pool.query(`
            SELECT 
                r.*,
                u.first_name || ' ' || u.last_name as user_name
            FROM reviews r
            LEFT JOIN users u ON r.user_id = u.id_user
            WHERE r.id_review = $1
        `, [reviewId]);
        
        res.status(201).json(fullResult.rows[0]);
    } catch (error) {
        console.error('Ошибка создания отзыва:', error);
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/reviews/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;
        
        if (!rating) {
            return res.status(400).json({ error: 'Rating обязателен' });
        }
        
        if (rating < 1 || rating > 5) {
            return res.status(400).json({ error: 'Rating должен быть от 1 до 5' });
        }
        
        const result = await pool.query(
            `UPDATE reviews 
            SET rating = $1, comment = $2, review_date = CURRENT_DATE 
            WHERE id_review = $3 RETURNING id_review`,
            [rating, comment, id]
        );
        
        if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Отзыв не найден' });
            }
            
            const fullResult = await pool.query(`
            SELECT 
                r.*,
                u.first_name || ' ' || u.last_name as user_name
            FROM reviews r
            LEFT JOIN users u ON r.user_id = u.id_user
            WHERE r.id_review = $1
        `, [id]);
        
        res.json(fullResult.rows[0]);
    } catch (error) {
        console.error('Ошибка обновления отзыва:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/reviews/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        const result = await pool.query(
            'DELETE FROM reviews WHERE id_review = $1 RETURNING *',
            [id]
        );
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Отзыв не найден' });
        }
        
        res.json({ message: 'Отзыв удален', deleted: result.rows[0] });
    } catch (error) {
        console.error('Ошибка удаления отзыва:', error);
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log('Доступные endpoints:');
    console.log(`- Тест API: http://localhost:${PORT}/api/test`);
    console.log(`- Тест БД: http://localhost:${PORT}/api/test-db`);
    console.log(`- Пользователи: http://localhost:${PORT}/api/users`);
    console.log(`- Товары: http://localhost:${PORT}/api/products`);
    console.log(`- Заказы: http://localhost:${PORT}/api/orders`);
    console.log(`- Категории: http://localhost:${PORT}/api/categories`);
    console.log(`- Производители: http://localhost:${PORT}/api/manufacturers`);
    console.log(`- Роли: http://localhost:${PORT}/api/user-roles`);
    console.log(`- Типы оплаты: http://localhost:${PORT}/api/payment-types`);
    console.log(`- Корзина: http://localhost:${PORT}/api/cart/{user_id}`);
    console.log(`- Отзывы: http://localhost:${PORT}/api/reviews`);
});
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const sequelize = require('./db');
const { User, Topic, Message } = require('./models');  // для associations
const authRouter = require('./routes/auth');
const topicsRouter = require('./routes/topics');
const messagesRouter = require('./routes/messages');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Статические файлы (фронтенд)
app.use(express.static(path.join(__dirname, 'public')));
// Загруженные файлы (аватары)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api', (req, res) => res.json({ message: 'Mini Forum API работает!' }));

app.use('/api/auth', authRouter);
app.use('/api/topics', topicsRouter);
app.use('/api', messagesRouter);  // /api/:topicId/messages и /api/messages/:id

app.use(errorHandler);  // всегда после маршрутов

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await sequelize.authenticate();
    console.log('Подключение к PostgreSQL успешно');
    await sequelize.sync({ alter: true });
    console.log('Таблицы синхронизированы');
    // Создаём админа по умолчанию если нет
    const admin = await User.findOne({ where: { role: 'admin' } });
    if (!admin) {
      const bcrypt = require('bcrypt');
      const hash = await bcrypt.hash('admin123', 10);
      await User.create({
        username: 'admin',
        email: 'admin@forum.local',
        passwordHash: hash,
        role: 'admin'
      });
      console.log('Создан администратор: admin@forum.local / admin123');
    }
    app.listen(PORT, () => console.log('Сервер запущен на порту ' + PORT));
  } catch (e) {
    console.error('Ошибка подключения к БД:', e.message);
    process.exit(1);
  }
}

start();
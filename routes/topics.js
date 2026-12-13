const router = require('express').Router();
const { Topic, User, Message } = require('../models');
const auth = require('../middleware/auth');

// Список всех тем (публичный)
router.get('/', async (req, res) => {
  try {
    const topics = await Topic.findAll({
      include: [
        { model: User, attributes: ['id', 'username', 'avatarUrl'] },
        { model: Message, attributes: ['id'] }  // для подсчёта сообщений
      ],
      order: [['createdAt', 'DESC']]
    });
    const result = topics.map(t => ({
      ...t.toJSON(),
      messagesCount: t.Messages ? t.Messages.length : 0,
      Messages: undefined
    }));
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Одна тема с сообщениями
router.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id должен быть числом' });
    const topic = await Topic.findByPk(id, {
      include: [
        { model: User, attributes: ['id', 'username', 'avatarUrl'] },
        {
          model: Message,
          include: [{ model: User, attributes: ['id', 'username', 'avatarUrl'] }],
          order: [['createdAt', 'ASC']]
        }
      ]
    });
    if (!topic) return res.status(404).json({ error: 'Тема не найдена' });
    res.json(topic);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Создать тему (требуется авторизация)
router.post('/', auth, async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ error: 'Поле title обязательно' });
    const topic = await Topic.create({ title, description, userId: req.user.id });
    res.status(201).json(topic);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Обновить тему (владелец или админ)
router.put('/:id', auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id должен быть числом' });
    const topic = await Topic.findByPk(id);
    if (!topic) return res.status(404).json({ error: 'Тема не найдена' });
    if (topic.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Нет прав на редактирование' });
    }
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ error: 'Поле title обязательно' });
    await topic.update({ title, description });
    res.json(topic);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Удалить тему (владелец или админ)
router.delete('/:id', auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id должен быть числом' });
    const topic = await Topic.findByPk(id);
    if (!topic) return res.status(404).json({ error: 'Тема не найдена' });
    if (topic.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Нет прав на удаление' });
    }
    await topic.destroy();
    res.json({ message: 'Тема удалена' });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;
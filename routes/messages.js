const router = require('express').Router();
const { Message, Topic } = require('../models');
const auth = require('../middleware/auth');

// Добавить сообщение в тему
router.post('/:topicId/messages', auth, async (req, res) => {
  try {
    const topicId = Number(req.params.topicId);
    if (!Number.isInteger(topicId)) return res.status(400).json({ error: 'topicId должен быть числом' });
    const { content } = req.body;
    if (!content || content.trim().length === 0) return res.status(400).json({ error: 'content обязателен' });

    const topic = await Topic.findByPk(topicId);
    if (!topic) return res.status(404).json({ error: 'Тема не найдена' });

    const message = await Message.create({ content, topicId, userId: req.user.id });
    res.status(201).json(message);
  } catch (e) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Удалить сообщение (владелец или админ)
router.delete('/messages/:id', auth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'id должен быть числом' });
    const message = await Message.findByPk(id);
    if (!message) return res.status(404).json({ error: 'Сообщение не найдено' });
    if (message.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Нет прав на удаление' });
    }
    await message.destroy();
    res.json({ message: 'Сообщение удалено' });
  } catch (e) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;
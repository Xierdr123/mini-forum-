const User = require('./User');
const Topic = require('./Topic');
const Message = require('./Message');

// Associations (минимум 3 связанные таблицы с внешними ключами)
User.hasMany(Topic, { foreignKey: 'userId', onDelete: 'CASCADE' });
Topic.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Message, { foreignKey: 'userId', onDelete: 'CASCADE' });
Message.belongsTo(User, { foreignKey: 'userId' });

Topic.hasMany(Message, { foreignKey: 'topicId', onDelete: 'CASCADE' });
Message.belongsTo(Topic, { foreignKey: 'topicId' });

module.exports = { User, Topic, Message };
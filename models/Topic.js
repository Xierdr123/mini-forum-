const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Topic = sequelize.define('Topic', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  title: { type: DataTypes.STRING(200), allowNull: false },
  description: { type: DataTypes.TEXT },
  userId: { type: DataTypes.INTEGER, allowNull: false }
}, {
  tableName: 'topics',
  timestamps: true
});

module.exports = Topic;
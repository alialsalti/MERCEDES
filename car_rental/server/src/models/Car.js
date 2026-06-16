const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Car = sequelize.define('Car', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  dealerId: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  tagline: {
    type: DataTypes.STRING,
  },
  price: {
    type: DataTypes.STRING,
  },
  range: {
    type: DataTypes.STRING,
  },
  power: {
    type: DataTypes.STRING,
  },
  acc: {
    type: DataTypes.STRING,
  },
  image: {
    type: DataTypes.TEXT,
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  status: {
    type: DataTypes.ENUM('in_stock', 'in_transit', 'pre_order'),
    defaultValue: 'in_stock',
  },
  isFeatured: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  }
}, {
  tableName: 'cars',
  timestamps: false,
});

module.exports = Car;

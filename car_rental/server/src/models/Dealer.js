const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Dealer = sequelize.define('Dealer', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false,
  },
}, {
  tableName: 'dealers',
  timestamps: false,
});

module.exports = Dealer;

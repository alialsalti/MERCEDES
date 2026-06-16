const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Favourite = sequelize.define(
  'Favourite',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    carId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    carName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    carPrice: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    carImage: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'favourites',
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['userId', 'carId'],
      },
    ],
  }
);

module.exports = Favourite;

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const UserPreference = sequelize.define('UserPreference', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    category: {
      type: DataTypes.STRING,
      allowNull: false,
      comment: 'e.g., technology, politics, sports, health, science, business, investment, finance, stocks, cryptocurrency, real-estate, personal-finance, economy',
    },
    weight: {
      type: DataTypes.FLOAT,
      defaultValue: 1.0,
      comment: 'Higher weight = higher priority for this category',
    },
  }, {
    tableName: 'user_preferences',
  });

  return UserPreference;
};





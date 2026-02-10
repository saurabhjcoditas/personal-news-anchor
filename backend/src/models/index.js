const { Sequelize } = require('sequelize');
const path = require('path');
const fs = require('fs');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Ensure data directory exists for SQLite
if (dbConfig.dialect === 'sqlite') {
  const dataDir = path.dirname(dbConfig.storage);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

let sequelize;
if (dbConfig.dialect === 'sqlite') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbConfig.storage,
    logging: dbConfig.logging,
    define: dbConfig.define,
  });
} else {
  sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    {
      host: dbConfig.host,
      port: dbConfig.port,
      dialect: dbConfig.dialect,
      logging: dbConfig.logging,
      define: dbConfig.define,
    }
  );
}

// Import models
const User = require('./User')(sequelize);
const Article = require('./Article')(sequelize);
const UserPreference = require('./UserPreference')(sequelize);
const Broadcast = require('./Broadcast')(sequelize);
const BroadcastSegment = require('./BroadcastSegment')(sequelize);

// ─── Associations ───
User.hasMany(UserPreference, { foreignKey: 'user_id', as: 'preferences' });
UserPreference.belongsTo(User, { foreignKey: 'user_id' });

User.hasMany(Broadcast, { foreignKey: 'user_id', as: 'broadcasts' });
Broadcast.belongsTo(User, { foreignKey: 'user_id' });

Broadcast.hasMany(BroadcastSegment, { foreignKey: 'broadcast_id', as: 'segments' });
BroadcastSegment.belongsTo(Broadcast, { foreignKey: 'broadcast_id' });

BroadcastSegment.belongsTo(Article, { foreignKey: 'article_id' });
Article.hasMany(BroadcastSegment, { foreignKey: 'article_id' });

module.exports = {
  sequelize,
  Sequelize,
  User,
  Article,
  UserPreference,
  Broadcast,
  BroadcastSegment,
};

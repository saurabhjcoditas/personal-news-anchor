/**
 * Database Sync — Creates tables from Sequelize models
 * Run: npm run db:sync
 */
require('dotenv').config();
const { sequelize } = require('../models');

async function sync() {
  try {
    console.log('🔄 Syncing database schema...');
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Sync failed:', error);
    process.exit(1);
  }
}

sync();






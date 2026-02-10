/**
 * Migration: Add password column to users table
 * Run: node src/seeders/addPasswordColumn.js
 */
require('dotenv').config();
const { sequelize } = require('../models');
const path = require('path');

async function addPasswordColumn() {
  try {
    console.log('🔄 Adding password column to users table...');
    
    const dbPath = path.join(__dirname, '../../data/news_anchor.sqlite');
    
    // Check if column already exists
    const [results] = await sequelize.query(`
      SELECT sql FROM sqlite_master 
      WHERE type='table' AND name='users'
    `);
    
    if (results.length > 0 && results[0].sql.includes('password')) {
      console.log('✅ Password column already exists');
      process.exit(0);
    }
    
    // Add password column
    await sequelize.query(`
      ALTER TABLE users 
      ADD COLUMN password VARCHAR(255) NULL
    `);
    
    console.log('✅ Password column added successfully!');
    process.exit(0);
  } catch (error) {
    if (error.message.includes('duplicate column name') || error.message.includes('already exists')) {
      console.log('✅ Password column already exists');
      process.exit(0);
    }
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

addPasswordColumn();



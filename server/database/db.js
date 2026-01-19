const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs-extra');

// Vercel环境使用/tmp目录，本地使用data目录
const dbPath = process.env.VERCEL 
  ? '/tmp/invoices.db'
  : path.join(__dirname, '../../data/invoices.db');
const dbDir = path.dirname(dbPath);

// 确保数据目录存在
fs.ensureDirSync(dbDir);

let db = null;

function getDb() {
  if (!db) {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('数据库连接错误:', err);
      } else {
        console.log('已连接到SQLite数据库');
      }
    });
  }
  return db;
}

function initDatabase() {
  return new Promise((resolve, reject) => {
    const database = getDb();
    
    database.serialize(() => {
      database.run(`
        CREATE TABLE IF NOT EXISTS invoices (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          filename TEXT NOT NULL,
          original_filename TEXT NOT NULL,
          amount REAL,
          company_name TEXT,
          invoice_date TEXT,
          upload_date TEXT DEFAULT CURRENT_TIMESTAMP,
          file_path TEXT NOT NULL,
          file_size INTEGER,
          extracted_text TEXT,
          status TEXT DEFAULT 'processed'
        )
      `, (err) => {
        if (err) {
          reject(err);
        } else {
          console.log('数据库表已创建/已存在');
          resolve();
        }
      });
    });
  });
}

function closeDatabase() {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) {
          reject(err);
        } else {
          console.log('数据库连接已关闭');
          db = null;
          resolve();
        }
      });
    } else {
      resolve();
    }
  });
}

module.exports = {
  getDb,
  initDatabase,
  closeDatabase
};

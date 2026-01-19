// Vercel Serverless Function入口
// 这个文件用于Vercel部署，将Express应用导出为serverless function

// 设置VERCEL环境变量
process.env.VERCEL = 'true';

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const uploadRoutes = require('../server/routes/upload');
const invoiceRoutes = require('../server/routes/invoices');
const { initDatabase } = require('../server/database/db');

const app = express();

// 确保上传目录存在（在/tmp目录，因为Vercel只允许写入/tmp）
const uploadsDir = '/tmp/uploads';
fs.ensureDirSync(uploadsDir);

// 初始化数据库（在serverless环境中）
initDatabase().catch(err => {
  console.error('数据库初始化失败:', err);
});

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务 - 提供/tmp/uploads中的文件
app.use('/uploads', express.static(uploadsDir));

// 路由
app.use('/api/upload', uploadRoutes);
app.use('/api/invoices', invoiceRoutes);

// 导出为serverless function
module.exports = app;

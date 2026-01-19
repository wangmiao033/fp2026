const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs-extra');
const uploadRoutes = require('./routes/upload');
const invoiceRoutes = require('./routes/invoices');
const { initDatabase } = require('./database/db');

const app = express();
const PORT = process.env.PORT || 5000;

// 确保上传目录存在
const uploadsDir = path.join(__dirname, '../uploads');
fs.ensureDirSync(uploadsDir);

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 静态文件服务
app.use('/uploads', express.static(uploadsDir));

// 路由
app.use('/api/upload', uploadRoutes);
app.use('/api/invoices', invoiceRoutes);

// 生产环境：提供前端静态文件
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build/index.html'));
  });
}

// 初始化数据库
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('数据库初始化失败:', err);
});

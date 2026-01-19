const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const { getDb } = require('../database/db');
const { extractInvoiceInfo } = require('../utils/pdfParser');

const router = express.Router();

// 配置multer用于文件上传
// Vercel环境使用/tmp目录，本地使用uploads目录
const getUploadsDir = () => {
  return process.env.VERCEL 
    ? '/tmp/uploads'
    : path.join(__dirname, '../../uploads');
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = getUploadsDir();
    fs.ensureDirSync(uploadsDir);
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // 保留原始文件名，添加时间戳避免冲突
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}_${timestamp}${ext}`);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB限制
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('只允许上传PDF文件'));
    }
  }
});

// 单文件上传
router.post('/single', upload.single('invoice'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' });
    }

    const filePath = req.file.path;
    const originalFilename = req.file.originalname;
    const fileSize = req.file.size;

    // 提取发票信息
    const extractedInfo = await extractInvoiceInfo(filePath, originalFilename);

    // 保存到数据库
    const db = getDb();
    const invoice = await new Promise((resolve, reject) => {
      db.run(
        `INSERT INTO invoices (filename, original_filename, amount, company_name, invoice_date, file_path, file_size, extracted_text)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.file.filename,
          originalFilename,
          extractedInfo.amount,
          extractedInfo.company_name,
          extractedInfo.invoice_date,
          filePath,
          fileSize,
          extractedInfo.extracted_text || null
        ],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({
              id: this.lastID,
              filename: req.file.filename,
              original_filename: originalFilename,
              amount: extractedInfo.amount,
              company_name: extractedInfo.company_name,
              invoice_date: extractedInfo.invoice_date,
              file_size: fileSize,
              upload_date: new Date().toISOString()
            });
          }
        }
      );
    });

    res.json({
      success: true,
      message: '发票上传成功',
      invoice: invoice
    });
  } catch (error) {
    console.error('上传错误:', error);
    res.status(500).json({ error: error.message || '上传失败' });
  }
});

// 多文件上传
router.post('/multiple', upload.array('invoices', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: '没有上传文件' });
    }

    const results = [];

    for (const file of req.files) {
      try {
        const filePath = file.path;
        const originalFilename = file.originalname;
        const fileSize = file.size;

        // 提取发票信息
        const extractedInfo = await extractInvoiceInfo(filePath, originalFilename);

        // 保存到数据库
        const db = getDb();
        const invoice = await new Promise((resolve, reject) => {
          db.run(
            `INSERT INTO invoices (filename, original_filename, amount, company_name, invoice_date, file_path, file_size, extracted_text)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              file.filename,
              originalFilename,
              extractedInfo.amount,
              extractedInfo.company_name,
              extractedInfo.invoice_date,
              filePath,
              fileSize,
              extractedInfo.extracted_text || null
            ],
            function(err) {
              if (err) {
                reject(err);
              } else {
                resolve({
                  id: this.lastID,
                  filename: file.filename,
                  original_filename: originalFilename,
                  amount: extractedInfo.amount,
                  company_name: extractedInfo.company_name,
                  invoice_date: extractedInfo.invoice_date,
                  file_size: fileSize,
                  upload_date: new Date().toISOString()
                });
              }
            }
          );
        });

        results.push({ success: true, invoice });
      } catch (error) {
        results.push({ success: false, filename: file.originalname, error: error.message });
      }
    }

    res.json({
      success: true,
      message: `处理了 ${req.files.length} 个文件`,
      results: results
    });
  } catch (error) {
    console.error('批量上传错误:', error);
    res.status(500).json({ error: error.message || '批量上传失败' });
  }
});

module.exports = router;

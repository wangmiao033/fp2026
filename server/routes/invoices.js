const express = require('express');
const { getDb } = require('../database/db');
const path = require('path');

const router = express.Router();

// 获取所有发票
router.get('/', (req, res) => {
  const db = getDb();
  const { page = 1, limit = 50, search = '', sortBy = 'upload_date', order = 'DESC' } = req.query;

  let query = 'SELECT * FROM invoices WHERE 1=1';
  const params = [];

  // 搜索功能
  if (search) {
    query += ' AND (original_filename LIKE ? OR company_name LIKE ? OR amount LIKE ?)';
    const searchTerm = `%${search}%`;
    params.push(searchTerm, searchTerm, searchTerm);
  }

  // 排序
  const validSortColumns = ['upload_date', 'invoice_date', 'amount', 'company_name'];
  const sortColumn = validSortColumns.includes(sortBy) ? sortBy : 'upload_date';
  const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
  query += ` ORDER BY ${sortColumn} ${sortOrder}`;

  // 分页
  const offset = (parseInt(page) - 1) * parseInt(limit);
  query += ' LIMIT ? OFFSET ?';
  params.push(parseInt(limit), offset);

  db.all(query, params, (err, invoices) => {
    if (err) {
      console.error('查询错误:', err);
      return res.status(500).json({ error: '查询失败' });
    }

    // 获取总数
    let countQuery = 'SELECT COUNT(*) as total FROM invoices WHERE 1=1';
    const countParams = [];
    if (search) {
      countQuery += ' AND (original_filename LIKE ? OR company_name LIKE ? OR amount LIKE ?)';
      const searchTerm = `%${search}%`;
      countParams.push(searchTerm, searchTerm, searchTerm);
    }

    db.get(countQuery, countParams, (err, result) => {
      if (err) {
        return res.status(500).json({ error: '查询总数失败' });
      }

      res.json({
        invoices: invoices.map(invoice => ({
          ...invoice,
          file_url: `/uploads/${invoice.filename}`
        })),
        total: result.total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(result.total / parseInt(limit))
      });
    });
  });
});

// 获取单个发票
router.get('/:id', (req, res) => {
  const db = getDb();
  db.get('SELECT * FROM invoices WHERE id = ?', [req.params.id], (err, invoice) => {
    if (err) {
      return res.status(500).json({ error: '查询失败' });
    }
    if (!invoice) {
      return res.status(404).json({ error: '发票不存在' });
    }
    res.json({
      ...invoice,
      file_url: `/uploads/${invoice.filename}`
    });
  });
});

// 删除发票
router.delete('/:id', (req, res) => {
  const db = getDb();
  const fs = require('fs-extra');

  // 先获取文件信息
  db.get('SELECT * FROM invoices WHERE id = ?', [req.params.id], (err, invoice) => {
    if (err) {
      return res.status(500).json({ error: '查询失败' });
    }
    if (!invoice) {
      return res.status(404).json({ error: '发票不存在' });
    }

    // 删除文件
    if (invoice.file_path) {
      fs.remove(invoice.file_path).catch(err => {
        console.error('删除文件失败:', err);
      });
    }

    // 删除数据库记录
    db.run('DELETE FROM invoices WHERE id = ?', [req.params.id], (err) => {
      if (err) {
        return res.status(500).json({ error: '删除失败' });
      }
      res.json({ success: true, message: '发票已删除' });
    });
  });
});

// 更新发票信息
router.put('/:id', (req, res) => {
  const db = getDb();
  const { amount, company_name, invoice_date } = req.body;

  db.run(
    'UPDATE invoices SET amount = ?, company_name = ?, invoice_date = ? WHERE id = ?',
    [amount, company_name, invoice_date, req.params.id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: '更新失败' });
      }
      res.json({ success: true, message: '发票信息已更新' });
    }
  );
});

// 获取统计信息
router.get('/stats/summary', (req, res) => {
  const db = getDb();
  
  db.all(`
    SELECT 
      COUNT(*) as total_count,
      SUM(amount) as total_amount,
      AVG(amount) as avg_amount,
      MIN(amount) as min_amount,
      MAX(amount) as max_amount
    FROM invoices
    WHERE amount IS NOT NULL
  `, [], (err, result) => {
    if (err) {
      return res.status(500).json({ error: '查询统计失败' });
    }
    res.json(result[0] || {});
  });
});

module.exports = router;

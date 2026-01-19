import React, { useState, useEffect } from 'react';
import './App.css';
import InvoiceUpload from './components/InvoiceUpload';
import InvoiceList from './components/InvoiceList';
import StatsPanel from './components/StatsPanel';

function App() {
  const [invoices, setInvoices] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('upload_date');
  const [sortOrder, setSortOrder] = useState('DESC');

  // 加载发票列表
  const loadInvoices = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `/api/invoices?search=${encodeURIComponent(searchTerm)}&sortBy=${sortBy}&order=${sortOrder}`
      );
      const data = await response.json();
      setInvoices(data.invoices || []);
    } catch (error) {
      console.error('加载发票失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 加载统计信息
  const loadStats = async () => {
    try {
      const response = await fetch('/api/invoices/stats/summary');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('加载统计失败:', error);
    }
  };

  useEffect(() => {
    loadInvoices();
    loadStats();
  }, [searchTerm, sortBy, sortOrder]);

  const handleUploadSuccess = () => {
    loadInvoices();
    loadStats();
  };

  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这张发票吗？')) {
      try {
        await fetch(`/api/invoices/${id}`, { method: 'DELETE' });
        loadInvoices();
        loadStats();
      } catch (error) {
        console.error('删除失败:', error);
        alert('删除失败');
      }
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>📄 发票整理系统</h1>
        <p>内部使用 - 自动识别和整理发票</p>
      </header>

      <div className="app-container">
        <div className="left-panel">
          <InvoiceUpload onUploadSuccess={handleUploadSuccess} />
          <StatsPanel stats={stats} />
        </div>

        <div className="right-panel">
          <div className="list-controls">
            <input
              type="text"
              placeholder="搜索发票（公司名称、金额、文件名）..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <div className="sort-controls">
              <label>
                排序:
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="upload_date">上传日期</option>
                  <option value="invoice_date">发票日期</option>
                  <option value="amount">金额</option>
                  <option value="company_name">公司名称</option>
                </select>
              </label>
              <label>
                顺序:
                <select
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                >
                  <option value="DESC">降序</option>
                  <option value="ASC">升序</option>
                </select>
              </label>
            </div>
          </div>

          <InvoiceList
            invoices={invoices}
            loading={loading}
            onDelete={handleDelete}
          />
        </div>
      </div>
    </div>
  );
}

export default App;

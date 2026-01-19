import React from 'react';
import './InvoiceList.css';

function InvoiceList({ invoices, loading, onDelete }) {
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN');
  };

  const formatAmount = (amount) => {
    if (!amount) return '-';
    return `¥${parseFloat(amount).toFixed(2)}`;
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '-';
    return (bytes / 1024).toFixed(1) + ' KB';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>加载中...</p>
      </div>
    );
  }

  if (invoices.length === 0) {
    return (
      <div className="empty-container">
        <div className="empty-icon">📋</div>
        <p>暂无发票记录</p>
        <p className="empty-hint">上传PDF发票文件开始使用</p>
      </div>
    );
  }

  return (
    <div className="invoice-list">
      <div className="list-header">
        <div className="header-item">文件名</div>
        <div className="header-item">公司名称</div>
        <div className="header-item">金额</div>
        <div className="header-item">发票日期</div>
        <div className="header-item">上传日期</div>
        <div className="header-item">大小</div>
        <div className="header-item actions">操作</div>
      </div>

      <div className="list-body">
        {invoices.map((invoice) => (
          <div key={invoice.id} className="invoice-item">
            <div className="item-cell filename">
              <a
                href={`/api${invoice.file_url}`}
                target="_blank"
                rel="noopener noreferrer"
                className="file-link"
              >
                📄 {invoice.original_filename}
              </a>
            </div>
            <div className="item-cell company">
              {invoice.company_name || '-'}
            </div>
            <div className="item-cell amount">
              {formatAmount(invoice.amount)}
            </div>
            <div className="item-cell date">
              {formatDate(invoice.invoice_date)}
            </div>
            <div className="item-cell date">
              {formatDate(invoice.upload_date)}
            </div>
            <div className="item-cell size">
              {formatFileSize(invoice.file_size)}
            </div>
            <div className="item-cell actions">
              <button
                onClick={() => onDelete(invoice.id)}
                className="delete-button"
                title="删除"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default InvoiceList;

import React from 'react';
import './StatsPanel.css';

function StatsPanel({ stats }) {
  if (!stats) {
    return (
      <div className="stats-panel">
        <h2>📊 统计信息</h2>
        <div className="stats-loading">加载中...</div>
      </div>
    );
  }

  return (
    <div className="stats-panel">
      <h2>📊 统计信息</h2>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">发票总数</div>
          <div className="stat-value">{stats.total_count || 0}</div>
        </div>
        <div className="stat-card highlight">
          <div className="stat-label">总金额</div>
          <div className="stat-value">
            ¥{parseFloat(stats.total_amount || 0).toFixed(2)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">平均金额</div>
          <div className="stat-value">
            ¥{parseFloat(stats.avg_amount || 0).toFixed(2)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">最高金额</div>
          <div className="stat-value">
            ¥{parseFloat(stats.max_amount || 0).toFixed(2)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">最低金额</div>
          <div className="stat-value">
            ¥{parseFloat(stats.min_amount || 0).toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}

export default StatsPanel;

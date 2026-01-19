import React, { useState } from 'react';
import './InvoiceUpload.css';
import axios from 'axios';

function InvoiceUpload({ onUploadSuccess }) {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
    setMessage('');
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setMessage('请选择要上传的文件');
      return;
    }

    setUploading(true);
    setProgress(0);
    setMessage('');

    const formData = new FormData();
    files.forEach((file) => {
      formData.append('invoices', file);
    });

    try {
      const response = await axios.post('/api/upload/multiple', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percentCompleted);
        },
      });

      if (response.data.success) {
        setMessage(`✅ 成功上传 ${files.length} 个文件`);
        setFiles([]);
        // 重置文件输入
        document.getElementById('file-input').value = '';
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      }
    } catch (error) {
      console.error('上传错误:', error);
      setMessage(
        `❌ 上传失败: ${error.response?.data?.error || error.message}`
      );
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      (file) => file.type === 'application/pdf'
    );
    if (droppedFiles.length > 0) {
      setFiles(droppedFiles);
      setMessage('');
    } else {
      setMessage('请只上传PDF文件');
    }
  };

  return (
    <div className="upload-container">
      <h2>📤 上传发票</h2>
      <div
        className="upload-area"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="upload-icon">📄</div>
        <p>拖拽PDF文件到这里，或点击选择文件</p>
        <input
          id="file-input"
          type="file"
          accept=".pdf,application/pdf"
          multiple
          onChange={handleFileChange}
          className="file-input"
        />
        {files.length > 0 && (
          <div className="file-list">
            <p>已选择 {files.length} 个文件：</p>
            <ul>
              {files.map((file, index) => (
                <li key={index}>{file.name}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {uploading && (
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={uploading || files.length === 0}
        className="upload-button"
      >
        {uploading ? '上传中...' : '开始上传'}
      </button>

      {message && (
        <div
          className={`message ${message.includes('成功') ? 'success' : 'error'}`}
        >
          {message}
        </div>
      )}
    </div>
  );
}

export default InvoiceUpload;

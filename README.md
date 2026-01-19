# 发票整理系统

一个内部使用的发票整理网站，支持自动上传、识别和整理PDF发票。

## 功能特性

- 📤 **批量上传**：支持拖拽上传多个PDF发票文件
- 🤖 **自动识别**：从文件名和PDF内容中自动提取发票信息（金额、公司名称、日期）
- 📊 **数据统计**：显示发票总数、总金额、平均金额等统计信息
- 🔍 **搜索排序**：支持按公司名称、金额、日期等搜索和排序
- 💾 **数据存储**：使用SQLite数据库存储发票信息
- 🎨 **现代UI**：美观易用的界面设计

## 技术栈

- **后端**：Node.js + Express
- **前端**：React
- **数据库**：SQLite
- **PDF解析**：pdf-parse

## 安装步骤

### 1. 安装后端依赖

```bash
npm install
```

### 2. 安装前端依赖

```bash
cd client
npm install
cd ..
```

## 运行项目

### 开发模式（同时运行前后端）

```bash
npm run dev
```

### 分别运行

**后端服务器：**
```bash
npm run server
```

**前端开发服务器：**
```bash
npm run client
```

访问 http://localhost:3000 查看前端界面

后端API运行在 http://localhost:5000

## 生产部署

### 1. 构建前端

```bash
cd client
npm run build
cd ..
```

### 2. 设置环境变量

```bash
NODE_ENV=production
```

### 3. 启动服务器

```bash
npm start
```

## 使用说明

1. **上传发票**：在左侧上传区域拖拽或选择PDF文件
2. **自动识别**：系统会自动从文件名和PDF内容中提取信息
3. **查看列表**：右侧显示所有发票，支持搜索和排序
4. **查看详情**：点击文件名可以查看/下载PDF
5. **删除发票**：点击删除按钮可以删除不需要的发票

## 发票信息提取规则

系统会按以下顺序提取信息：

1. **从文件名提取**：匹配格式 `其他-{金额}元-{公司名称}-{日期}-发票.pdf`
2. **从PDF内容提取**：如果文件名信息不完整，会解析PDF文本内容提取金额、公司名称和日期

## 项目结构

```
fp2026/
├── server/              # 后端代码
│   ├── index.js        # 服务器入口
│   ├── database/       # 数据库相关
│   ├── routes/         # API路由
│   └── utils/          # 工具函数（PDF解析等）
├── client/             # 前端代码
│   ├── src/
│   │   ├── components/ # React组件
│   │   └── App.js     # 主应用
│   └── public/
├── uploads/            # 上传文件存储目录
├── data/               # 数据库文件目录
└── package.json
```

## API接口

- `POST /api/upload/single` - 上传单个文件
- `POST /api/upload/multiple` - 批量上传文件
- `GET /api/invoices` - 获取发票列表（支持搜索和排序）
- `GET /api/invoices/:id` - 获取单个发票详情
- `DELETE /api/invoices/:id` - 删除发票
- `PUT /api/invoices/:id` - 更新发票信息
- `GET /api/invoices/stats/summary` - 获取统计信息

## 注意事项

- 仅支持PDF格式文件
- 单个文件大小限制：10MB
- 数据库文件存储在 `data/invoices.db`
- 上传的文件存储在 `uploads/` 目录

## 许可证

内部使用

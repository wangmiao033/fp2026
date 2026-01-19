# Vercel 部署说明

## 重要提示

⚠️ **Vercel Serverless 环境限制**：

1. **文件存储**：Vercel的serverless函数使用只读文件系统，只能写入`/tmp`目录
2. **数据持久化**：SQLite数据库和上传的文件存储在`/tmp`目录，**每次函数调用后可能被清除**
3. **建议**：对于生产环境，建议使用：
   - 数据库：PostgreSQL (Vercel Postgres) 或 MongoDB Atlas
   - 文件存储：AWS S3、Cloudinary 或 Vercel Blob Storage

## 当前配置

- ✅ 已配置自动安装client依赖
- ✅ API路由已适配serverless环境
- ✅ 数据库和文件使用`/tmp`目录（临时存储）

## 部署步骤

1. **推送代码到GitHub**
   ```bash
   git add .
   git commit -m "配置Vercel部署"
   git push
   ```

2. **在Vercel中导入项目**
   - 登录 Vercel
   - 点击 "New Project"
   - 导入你的GitHub仓库
   - Vercel会自动检测配置

3. **环境变量**（可选）
   - 如果需要，可以在Vercel项目设置中添加环境变量

## 构建配置

- **构建命令**：`npm install && cd client && npm install && npm run build && cd ..`
- **输出目录**：`client/build`
- **安装命令**：`npm install`

## 已知限制

1. **数据不持久**：`/tmp`目录中的数据在函数调用之间可能不持久
2. **文件大小限制**：Vercel有10MB的函数大小限制
3. **执行时间限制**：函数执行时间限制为10秒（Hobby计划）或60秒（Pro计划）

## 改进建议

### 使用Vercel Postgres（推荐）

```javascript
// 替换SQLite为PostgreSQL
const { createClient } = require('@vercel/postgres');
```

### 使用Vercel Blob Storage（推荐）

```javascript
// 替换本地文件存储为Blob Storage
const { put, get } = require('@vercel/blob');
```

## 本地开发

本地开发不受这些限制影响，可以正常使用SQLite和本地文件存储。

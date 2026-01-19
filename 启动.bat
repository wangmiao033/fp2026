@echo off
chcp 65001 >nul
echo 正在启动发票整理系统...
echo.

echo 检查依赖...
if not exist "node_modules" (
    echo 安装后端依赖...
    call npm install
)

if not exist "client\node_modules" (
    echo 安装前端依赖...
    cd client
    call npm install
    cd ..
)

echo.
echo 启动服务器...
echo 前端地址: http://localhost:3000
echo 后端API: http://localhost:5000
echo.
echo 按 Ctrl+C 停止服务器
echo.

call npm run dev

pause

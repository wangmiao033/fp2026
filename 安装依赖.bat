@echo off
chcp 65001 >nul
echo 正在安装项目依赖...
echo.

echo [1/2] 安装后端依赖...
call npm install

echo.
echo [2/2] 安装前端依赖...
cd client
call npm install
cd ..

echo.
echo 依赖安装完成！
echo.
echo 运行 "启动.bat" 来启动服务器
echo.
pause

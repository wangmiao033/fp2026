@echo off
chcp 65001 >nul
echo.
echo ===== 自动提交并推送到 GitHub =====
echo.

cd /d "%~dp0"

REM 检查是否有更改
git status --porcelain >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误：不是 git 仓库
    pause
    exit /b 1
)

REM 获取当前时间作为提交信息
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c-%%a-%%b)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (set mytime=%%a%%b)

set commit_msg=自动更新 %mydate% %mytime%

REM 添加所有更改
echo [1/3] 添加更改...
git add .

REM 提交
echo [2/3] 提交更改...
git commit -m "%commit_msg%"

if %errorlevel% neq 0 (
    echo 没有新的更改或提交失败
    pause
    exit /b 1
)

REM 推送
echo [3/3] 推送到 GitHub...
git push origin main

if %errorlevel% equ 0 (
    echo.
    echo ✓ 上传成功！
    echo.
) else (
    echo.
    echo ✗ 上传失败，请检查网络连接
    echo.
)

pause

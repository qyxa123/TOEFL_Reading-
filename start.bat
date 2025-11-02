@echo off
chcp 65001 >nul
echo ========================================
echo   📚 托福阅读逐句学习应用
echo ========================================
echo.
echo 正在启动本地服务器...
echo.
echo 应用将在浏览器中打开: http://localhost:8000
echo.
echo 按 Ctrl+C 停止服务器
echo.

REM 检查Python是否安装
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ 错误: 未找到Python
    echo.
    echo 请安装Python 3.x:
    echo https://www.python.org/downloads/
    echo.
    pause
    exit /b 1
)

REM 启动HTTP服务器
python -m http.server 8000

pause


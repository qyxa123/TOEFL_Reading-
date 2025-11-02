#!/bin/bash

# 托福阅读逐句学习应用 - 启动脚本

clear
echo "========================================"
echo "  📚 托福阅读逐句学习应用"
echo "========================================"
echo ""
echo "🚀 正在启动本地服务器..."
echo ""
echo "📍 应用地址: http://localhost:8000"
echo "⚠️  请确保两个docx文件在同一目录下"
echo ""
echo "按 Ctrl+C 停止服务器"
echo ""

# 检查Python3是否可用
if command -v python3 &> /dev/null; then
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    python -m http.server 8000
else
    echo "❌ 错误：未找到Python"
    echo ""
    echo "请安装Python 3.x:"
    echo "  Mac: brew install python3"
    echo "  Linux: sudo apt-get install python3"
    echo ""
    echo "或使用以下方式启动："
    echo "  Node.js: npx http-server -p 8000"
    exit 1
fi


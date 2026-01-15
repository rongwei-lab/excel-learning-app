#!/bin/bash

echo "======================================"
echo "  Excel 函数学习应用 - 启动脚本"
echo "======================================"
echo ""

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ 错误: 未检测到 Docker，请先安装 Docker"
    exit 1
fi

# 检查 Docker Compose 是否安装
if ! command -v docker-compose &> /dev/null; then
    echo "❌ 错误: 未检测到 Docker Compose，请先安装 Docker Compose"
    exit 1
fi

echo "✅ Docker 环境检查通过"
echo ""

# 停止并删除旧容器
echo "🧹 清理旧容器..."
docker-compose down

echo ""
echo "🚀 启动服务..."
echo ""

# 启动服务
docker-compose up -d

echo ""
echo "⏳ 等待服务启动..."
sleep 10

echo ""
echo "======================================"
echo "  服务启动完成！"
echo "======================================"
echo ""
echo "📱 前端地址: http://localhost:8080"
echo "🔌 后端 API: http://localhost:3000"
echo "🗄️  MySQL: localhost:3306"
echo ""
echo "查看日志: docker-compose logs -f"
echo "停止服务: docker-compose down"
echo ""
echo "======================================"

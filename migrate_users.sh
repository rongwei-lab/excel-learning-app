#!/bin/bash

echo "========================================"
echo "  用户账号系统 - 数据库迁移脚本"
echo "========================================"
echo ""

# 检查 Docker 是否运行
if ! docker ps > /dev/null 2>&1; then
    echo "❌ 错误: Docker 未运行，请先启动 Docker"
    exit 1
fi

# 检查 MySQL 容器是否存在
CONTAINER_NAME="excel_functions_mysql"
if ! docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "❌ 错误: MySQL 容器不存在"
    echo "请先运行: docker-compose up -d"
    exit 1
fi

# 检查容器是否运行
if ! docker ps --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "⚠️  MySQL 容器未运行，正在启动..."
    docker-compose up -d mysql
    echo "⏳ 等待 MySQL 启动..."
    sleep 15
fi

echo "📊 开始执行数据库迁移..."
echo ""

# 执行迁移脚本
docker exec -i ${CONTAINER_NAME} mysql -uroot -proot_password excel_functions < database/add_users_table.sql

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ 数据库迁移成功！"
    echo ""
    echo "🔄 重启后端服务..."
    docker-compose restart backend
    
    echo ""
    echo "========================================"
    echo "  迁移完成！"
    echo "========================================"
    echo ""
    echo "📝 下一步操作："
    echo "1. 清除浏览器缓存或强制刷新（Ctrl+F5）"
    echo "2. 访问应用并注册新账号"
    echo "3. 开始使用个人练习功能"
    echo ""
    echo "📖 详细说明请查看: 用户账号系统说明.md"
    echo ""
else
    echo ""
    echo "❌ 数据库迁移失败"
    echo ""
    echo "可能的原因："
    echo "1. 数据库密码不正确（默认: root_password）"
    echo "2. 数据库名称不正确（默认: excel_functions）"
    echo "3. 迁移脚本已经执行过"
    echo ""
    echo "请检查错误信息并手动执行迁移"
    exit 1
fi

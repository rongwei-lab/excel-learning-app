#!/bin/bash

# Excel 函数学习应用 - 快速修复脚本
# 使用方法: bash quick-fix.sh

echo "======================================"
echo "  Excel 函数学习应用 - 快速修复工具"
echo "======================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}此脚本将尝试自动修复常见问题${NC}"
echo ""

# 1. 检查并安装后端依赖
echo -e "${YELLOW}[1/5] 检查后端依赖...${NC}"
if [ -d "backend" ]; then
    cd backend
    if [ ! -d "node_modules" ]; then
        echo "正在安装后端依赖..."
        npm install --registry=https://registry.npmmirror.com
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✓ 后端依赖安装成功${NC}"
        else
            echo -e "${RED}✗ 后端依赖安装失败${NC}"
        fi
    else
        echo -e "${GREEN}✓ 后端依赖已安装${NC}"
    fi
    cd ..
else
    echo -e "${RED}✗ 未找到 backend 目录${NC}"
fi

echo ""

# 2. 检查 .env 文件
echo -e "${YELLOW}[2/5] 检查环境配置...${NC}"
if [ ! -f "backend/.env" ]; then
    echo "创建 .env 文件模板..."
    cat > backend/.env << 'EOF'
DB_HOST=127.0.0.1
DB_USER=excel_user
DB_PASSWORD=excel_pass123
DB_NAME=excel_functions
PORT=3000
ADMIN_SECRET=Sorl1111
EOF
    echo -e "${YELLOW}⚠ 已创建 .env 模板，请根据实际情况修改数据库配置${NC}"
else
    echo -e "${GREEN}✓ .env 文件已存在${NC}"
fi

echo ""

# 3. 重启后端服务
echo -e "${YELLOW}[3/5] 重启后端服务...${NC}"
if command -v pm2 &> /dev/null; then
    # 检查是否已有进程
    if pm2 list | grep -q "excel-backend"; then
        echo "重启现有进程..."
        pm2 restart excel-backend
    else
        echo "启动新进程..."
        cd backend
        pm2 start server.js --name excel-backend
        cd ..
    fi
    
    # 等待服务启动
    sleep 2
    
    # 检查状态
    if pm2 list | grep "excel-backend" | grep -q "online"; then
        echo -e "${GREEN}✓ 后端服务启动成功${NC}"
    else
        echo -e "${RED}✗ 后端服务启动失败，请查看日志: pm2 logs excel-backend${NC}"
    fi
else
    echo -e "${YELLOW}⚠ 未安装 PM2，尝试直接启动...${NC}"
    cd backend
    node server.js &
    BACKEND_PID=$!
    echo "后端服务 PID: $BACKEND_PID"
    cd ..
fi

echo ""

# 4. 测试 API 连接
echo -e "${YELLOW}[4/5] 测试 API 连接...${NC}"
sleep 2  # 等待服务完全启动

if command -v curl &> /dev/null; then
    # 测试健康检查
    HEALTH_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health)
    if [ "$HEALTH_CHECK" = "200" ]; then
        echo -e "${GREEN}✓ 健康检查通过 (HTTP $HEALTH_CHECK)${NC}"
    else
        echo -e "${RED}✗ 健康检查失败 (HTTP $HEALTH_CHECK)${NC}"
    fi
    
    # 测试函数列表
    FUNCTIONS_CHECK=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/functions)
    if [ "$FUNCTIONS_CHECK" = "200" ]; then
        echo -e "${GREEN}✓ 函数列表接口正常 (HTTP $FUNCTIONS_CHECK)${NC}"
    else
        echo -e "${RED}✗ 函数列表接口异常 (HTTP $FUNCTIONS_CHECK)${NC}"
    fi
else
    echo -e "${YELLOW}⚠ 未安装 curl，跳过 API 测试${NC}"
fi

echo ""

# 5. 生成 Nginx 配置建议
echo -e "${YELLOW}[5/5] 生成 Nginx 配置建议...${NC}"

cat > nginx-config-suggestion.txt << 'EOF'
# Nginx 配置建议
# 请将以下配置添加到你的 Nginx 站点配置文件中

server {
    listen 80;
    server_name 你的域名;
    
    # 前端静态文件目录
    root /www/wwwroot/excel-app/frontend;
    index index.html;
    
    # 静态文件
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API 反向代理（关键配置）
    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # 健康检查
    location /health {
        proxy_pass http://127.0.0.1:3000/health;
        proxy_set_header Host $host;
    }
    
    # 日志
    access_log /www/wwwlogs/excel-app-access.log;
    error_log /www/wwwlogs/excel-app-error.log;
}

# 配置完成后，请执行以下命令重启 Nginx:
# nginx -t          # 测试配置
# nginx -s reload   # 重新加载配置
EOF

echo -e "${GREEN}✓ Nginx 配置建议已保存到: nginx-config-suggestion.txt${NC}"

echo ""
echo "======================================"
echo "  修复完成"
echo "======================================"
echo ""
echo "后续步骤："
echo ""
echo "1. 检查数据库配置"
echo "   编辑 backend/.env 文件，确保数据库连接信息正确"
echo ""
echo "2. 配置 Nginx 反向代理"
echo "   参考 nginx-config-suggestion.txt 文件中的配置"
echo ""
echo "3. 上传调试页面到服务器"
echo "   将 frontend/debug-pagination.html 上传到服务器"
echo "   访问 http://你的域名/debug-pagination.html 进行测试"
echo ""
echo "4. 查看详细排查指南"
echo "   阅读 分页问题排查与修复指南.md"
echo ""
echo "5. 查看后端日志"
echo "   执行: pm2 logs excel-backend"
echo ""
echo -e "${BLUE}如果问题仍未解决，请运行诊断脚本: bash diagnose.sh${NC}"
echo ""

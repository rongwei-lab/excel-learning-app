#!/bin/bash

# Excel 函数学习应用 - 分页问题诊断脚本
# 使用方法: bash diagnose.sh

echo "======================================"
echo "  Excel 函数学习应用 - 问题诊断工具"
echo "======================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查项计数
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0

# 检查函数
check() {
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))
    echo -n "[$TOTAL_CHECKS] $1 ... "
}

pass() {
    PASSED_CHECKS=$((PASSED_CHECKS + 1))
    echo -e "${GREEN}✓ 通过${NC}"
    if [ ! -z "$1" ]; then
        echo "    详情: $1"
    fi
}

fail() {
    FAILED_CHECKS=$((FAILED_CHECKS + 1))
    echo -e "${RED}✗ 失败${NC}"
    if [ ! -z "$1" ]; then
        echo "    错误: $1"
    fi
}

warn() {
    echo -e "${YELLOW}⚠ 警告${NC}"
    if [ ! -z "$1" ]; then
        echo "    提示: $1"
    fi
}

echo "开始诊断..."
echo ""

# 1. 检查 Node.js
check "检查 Node.js 是否安装"
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    pass "版本: $NODE_VERSION"
else
    fail "未安装 Node.js"
fi

# 2. 检查 npm
check "检查 npm 是否安装"
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    pass "版本: $NPM_VERSION"
else
    fail "未安装 npm"
fi

# 3. 检查 PM2
check "检查 PM2 是否安装"
if command -v pm2 &> /dev/null; then
    PM2_VERSION=$(pm2 -v)
    pass "版本: $PM2_VERSION"
else
    warn "未安装 PM2，建议安装: npm install -g pm2"
fi

# 4. 检查 Nginx
check "检查 Nginx 是否安装"
if command -v nginx &> /dev/null; then
    NGINX_VERSION=$(nginx -v 2>&1 | cut -d'/' -f2)
    pass "版本: $NGINX_VERSION"
else
    warn "未检测到 Nginx"
fi

# 5. 检查 MySQL
check "检查 MySQL 是否运行"
if command -v mysql &> /dev/null; then
    if pgrep -x mysqld > /dev/null; then
        pass "MySQL 正在运行"
    else
        fail "MySQL 未运行"
    fi
else
    warn "未检测到 MySQL 命令行工具"
fi

echo ""
echo "======================================"
echo "  后端服务检查"
echo "======================================"
echo ""

# 6. 检查后端目录
check "检查后端目录是否存在"
if [ -d "backend" ]; then
    pass "后端目录存在"
else
    fail "后端目录不存在"
    exit 1
fi

# 7. 检查后端依赖
check "检查后端依赖是否安装"
if [ -d "backend/node_modules" ]; then
    pass "依赖已安装"
else
    fail "依赖未安装，请运行: cd backend && npm install"
fi

# 8. 检查 .env 文件
check "检查 .env 配置文件"
if [ -f "backend/.env" ]; then
    pass ".env 文件存在"
    
    # 检查必要的环境变量
    echo "    检查环境变量配置:"
    
    if grep -q "DB_HOST=" backend/.env; then
        echo "      ✓ DB_HOST 已配置"
    else
        echo "      ✗ DB_HOST 未配置"
    fi
    
    if grep -q "DB_USER=" backend/.env; then
        echo "      ✓ DB_USER 已配置"
    else
        echo "      ✗ DB_USER 未配置"
    fi
    
    if grep -q "DB_PASSWORD=" backend/.env; then
        echo "      ✓ DB_PASSWORD 已配置"
    else
        echo "      ✗ DB_PASSWORD 未配置"
    fi
    
    if grep -q "DB_NAME=" backend/.env; then
        echo "      ✓ DB_NAME 已配置"
    else
        echo "      ✗ DB_NAME 未配置"
    fi
else
    fail ".env 文件不存在"
fi

# 9. 检查 PM2 进程
check "检查后端服务是否运行"
if command -v pm2 &> /dev/null; then
    if pm2 list | grep -q "excel-backend"; then
        STATUS=$(pm2 list | grep "excel-backend" | awk '{print $10}')
        if [ "$STATUS" = "online" ]; then
            pass "后端服务正在运行"
        else
            fail "后端服务状态异常: $STATUS"
        fi
    else
        fail "未找到 excel-backend 进程"
    fi
else
    warn "无法检查 PM2 进程"
fi

# 10. 检查后端端口
check "检查后端端口 3000 是否监听"
if command -v lsof &> /dev/null; then
    if lsof -i :3000 &> /dev/null; then
        pass "端口 3000 正在监听"
    else
        fail "端口 3000 未监听"
    fi
elif command -v netstat &> /dev/null; then
    if netstat -tuln | grep -q ":3000"; then
        pass "端口 3000 正在监听"
    else
        fail "端口 3000 未监听"
    fi
else
    warn "无法检查端口状态"
fi

echo ""
echo "======================================"
echo "  前端服务检查"
echo "======================================"
echo ""

# 11. 检查前端目录
check "检查前端目录是否存在"
if [ -d "frontend" ]; then
    pass "前端目录存在"
else
    fail "前端目录不存在"
fi

# 12. 检查前端文件
check "检查前端核心文件"
MISSING_FILES=()
if [ ! -f "frontend/index.html" ]; then
    MISSING_FILES+=("index.html")
fi
if [ ! -f "frontend/js/app.js" ]; then
    MISSING_FILES+=("js/app.js")
fi
if [ ! -f "frontend/js/search.js" ]; then
    MISSING_FILES+=("js/search.js")
fi
if [ ! -f "frontend/css/style.css" ]; then
    MISSING_FILES+=("css/style.css")
fi

if [ ${#MISSING_FILES[@]} -eq 0 ]; then
    pass "所有核心文件存在"
else
    fail "缺少文件: ${MISSING_FILES[*]}"
fi

echo ""
echo "======================================"
echo "  API 连接测试"
echo "======================================"
echo ""

# 13. 测试健康检查接口
check "测试健康检查接口 /health"
if command -v curl &> /dev/null; then
    HEALTH_RESPONSE=$(curl -s http://localhost:3000/health)
    if [ $? -eq 0 ]; then
        if echo "$HEALTH_RESPONSE" | grep -q "ok"; then
            pass "健康检查成功"
        else
            fail "健康检查返回异常: $HEALTH_RESPONSE"
        fi
    else
        fail "无法连接到后端服务"
    fi
else
    warn "未安装 curl，无法测试 API"
fi

# 14. 测试函数列表接口
check "测试函数列表接口 /api/functions"
if command -v curl &> /dev/null; then
    FUNCTIONS_RESPONSE=$(curl -s http://localhost:3000/api/functions)
    if [ $? -eq 0 ]; then
        if echo "$FUNCTIONS_RESPONSE" | grep -q "success"; then
            # 尝试提取数据数量
            COUNT=$(echo "$FUNCTIONS_RESPONSE" | grep -o '"data":\[' | wc -l)
            if [ $COUNT -gt 0 ]; then
                pass "函数列表接口正常"
            else
                warn "接口返回但数据为空"
            fi
        else
            fail "接口返回错误: $FUNCTIONS_RESPONSE"
        fi
    else
        fail "无法连接到函数列表接口"
    fi
else
    warn "未安装 curl，无法测试 API"
fi

echo ""
echo "======================================"
echo "  诊断总结"
echo "======================================"
echo ""
echo "总检查项: $TOTAL_CHECKS"
echo -e "${GREEN}通过: $PASSED_CHECKS${NC}"
echo -e "${RED}失败: $FAILED_CHECKS${NC}"
echo ""

if [ $FAILED_CHECKS -eq 0 ]; then
    echo -e "${GREEN}✓ 所有检查项通过！${NC}"
    echo ""
    echo "如果分页仍然有问题，请："
    echo "1. 访问 http://你的域名/debug-pagination.html 进行详细测试"
    echo "2. 检查浏览器控制台是否有错误"
    echo "3. 检查 Nginx 反向代理配置"
else
    echo -e "${RED}✗ 发现 $FAILED_CHECKS 个问题，请根据上述提示进行修复${NC}"
    echo ""
    echo "常见解决方案："
    echo "1. 后端服务未运行: cd backend && pm2 start server.js --name excel-backend"
    echo "2. 依赖未安装: cd backend && npm install"
    echo "3. 数据库配置错误: 检查 backend/.env 文件"
    echo "4. 端口被占用: 检查是否有其他服务占用 3000 端口"
fi

echo ""
echo "详细排查指南请查看: 分页问题排查与修复指南.md"
echo ""

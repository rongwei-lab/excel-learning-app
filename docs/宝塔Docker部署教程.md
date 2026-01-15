# Excel 函数学习应用 - 宝塔 Docker 部署完整教程

> 🐳 使用 Docker Compose 一键部署，环境隔离更好，部署更快速！

## 📋 目录

- [部署优势](#部署优势)
- [前置准备](#前置准备)
- [快速部署](#快速部署)
- [详细步骤](#详细步骤)
- [配置说明](#配置说明)
- [访问应用](#访问应用)
- [常见问题](#常见问题)
- [管理命令](#管理命令)
- [数据备份](#数据备份)
- [故障排查](#故障排查)

---

## 🎯 部署优势

使用 Docker 部署相比传统部署有以下优势：

✅ **一键部署** - 无需手动安装 Node.js、MySQL 等环境  
✅ **环境隔离** - 不会污染服务器环境，多个项目互不影响  
✅ **快速回滚** - 出问题可以快速回到之前的版本  
✅ **易于迁移** - 可以轻松迁移到其他服务器  
✅ **自动重启** - 服务崩溃或服务器重启后自动恢复  

---

## 📦 前置准备

### 1. 服务器要求

- **操作系统**：Linux (CentOS 7+, Ubuntu 18.04+, Debian 9+)
- **内存**：建议 2GB 以上
- **磁盘空间**：建议 10GB 以上
- **已安装宝塔面板**：版本 7.0 以上

### 2. 安装 Docker

#### 方法 A：通过宝塔面板安装（推荐）

1. 登录宝塔面板
2. 进入【软件商店】
3. 搜索 **"Docker 管理器"**
4. 点击【安装】

安装完成后，宝塔会自动安装 Docker 和 Docker Compose。

#### 方法 B：命令行安装

如果宝塔面板没有 Docker 管理器，可以手动安装：

```bash
# CentOS/RHEL
curl -fsSL https://get.docker.com | bash -s docker
systemctl start docker
systemctl enable docker

# 安装 Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.24.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose
```

#### 验证安装

```bash
docker --version
docker-compose --version
```

应该看到类似输出：
```
Docker version 24.0.7, build afdd53b
Docker Compose version v2.24.0
```

### 3. 准备项目文件

将整个项目文件夹打包上传到服务器，或使用 Git 克隆：

```bash
# 方法 1：上传压缩包
# 在本地压缩整个项目文件夹，然后通过宝塔面板上传

# 方法 2：使用 Git（如果项目在 Git 仓库）
cd /www/wwwroot
git clone <你的仓库地址> excel-app
```

确保上传后的目录结构如下：

```
/www/wwwroot/excel-app/
├── backend/              # 后端代码
├── frontend/             # 前端代码
├── database/             # 数据库初始化脚本
├── docker-compose.yml    # Docker 编排配置
├── Dockerfile            # 后端镜像构建文件
├── nginx.conf            # Nginx 配置
└── README.md
```

---

## 🚀 快速部署

如果你已经完成前置准备，可以直接执行以下命令一键部署：

```bash
# 1. 进入项目目录
cd /www/wwwroot/excel-app

# 2. 启动所有服务
docker-compose up -d

# 3. 查看服务状态
docker-compose ps

# 4. 查看日志（可选）
docker-compose logs -f
```

等待 2-3 分钟，服务启动完成后，访问 `http://服务器IP:8080` 即可！

---

## 📖 详细步骤

### 步骤 1：上传项目文件

1. 登录宝塔面板
2. 进入【文件】管理
3. 进入 `/www/wwwroot` 目录
4. 创建文件夹 `excel-app`
5. 上传项目文件到该目录

或者使用 SSH 连接服务器：

```bash
cd /www/wwwroot
# 如果是压缩包
unzip excel-app.zip
# 或者使用 Git
git clone <仓库地址> excel-app
```

### 步骤 2：检查配置文件

#### 2.1 检查 docker-compose.yml

打开 `docker-compose.yml` 文件，检查端口配置：

```yaml
services:
  mysql:
    ports:
      - "3306:3306"  # MySQL 端口，如果冲突可改为 3307:3306
  
  backend:
    ports:
      - "3000:3000"  # 后端 API 端口
  
  frontend:
    ports:
      - "8080:80"    # 前端访问端口，可改为其他端口如 8888:80
```

**端口冲突处理：**

如果服务器已经安装了 MySQL（如宝塔自带的 MySQL），3306 端口会冲突。有两种解决方案：

**方案 A：修改 Docker MySQL 端口（推荐）**

```yaml
mysql:
  ports:
    - "3307:3306"  # 改为 3307
```

**方案 B：停止宝塔 MySQL**

```bash
# 如果不需要宝塔的 MySQL，可以停止它
systemctl stop mysqld
systemctl disable mysqld
```

#### 2.2 检查数据库初始化脚本

确保 `database` 目录下有以下文件：

- `init.sql` - 数据库结构
- `seed.sql` - 初始数据

如果没有，需要准备这些文件。如果你有 `full_backup.sql`，可以这样处理：

```bash
cd /www/wwwroot/excel-app/database

# 将 full_backup.sql 拆分为两个文件
# 或者直接重命名
cp ../full_backup.sql ./init.sql
touch seed.sql  # 创建空的 seed.sql
```

#### 2.3 修改管理员密码（可选）

编辑 `docker-compose.yml`，修改环境变量：

```yaml
backend:
  environment:
    ADMIN_SECRET: "你的管理员密码"  # 默认是 Sorl1111
```

### 步骤 3：启动服务

```bash
cd /www/wwwroot/excel-app

# 构建并启动所有服务
docker-compose up -d --build
```

**参数说明：**
- `up` - 启动服务
- `-d` - 后台运行
- `--build` - 重新构建镜像（首次部署或代码更新时使用）

### 步骤 4：查看启动状态

```bash
# 查看容器状态
docker-compose ps
```

正常情况下应该看到：

```
NAME                          STATUS          PORTS
excel_functions_backend       Up 2 minutes    0.0.0.0:3000->3000/tcp
excel_functions_db            Up 2 minutes    0.0.0.0:3306->3306/tcp
excel_functions_frontend      Up 2 minutes    0.0.0.0:8080->80/tcp
```

所有容器的 STATUS 都应该是 `Up`。

### 步骤 5：查看日志

```bash
# 查看所有服务日志
docker-compose logs

# 实时查看日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs backend
docker-compose logs mysql
docker-compose logs frontend
```

**正常启动的日志应该包含：**

```
backend    | ╔════════════════════════════════════════╗
backend    | ║   Excel 函数学习应用后端服务已启动    ║
backend    | ╠════════════════════════════════════════╣
backend    | ║  端口: 3000                            ║
backend    | ╚════════════════════════════════════════╝
```

### 步骤 6：验证数据库

```bash
# 进入 MySQL 容器
docker exec -it excel_functions_db mysql -uexcel_user -pexcel_pass123 excel_functions

# 在 MySQL 中执行
SHOW TABLES;
SELECT COUNT(*) FROM excel_functions;
```

应该能看到数据表和数据。

---

## 🌐 访问应用

### 直接访问（测试）

访问 `http://服务器IP:8080`

例如：`http://123.45.67.89:8080`

### 通过域名访问（生产环境推荐）

#### 方法 A：宝塔反向代理（推荐）

1. 在宝塔面板中创建网站：
   - 【网站】→【添加站点】
   - 域名：填写你的域名（如 `demo.com`）
   - PHP 版本：选择【纯静态】
   - 提交

2. 配置反向代理：
   - 点击站点设置 → 【反向代理】
   - 点击【添加反向代理】
   - **代理名称**：`excel-app`
   - **目标 URL**：`http://127.0.0.1:8080`
   - **发送域名**：`$host`
   - 提交

3. 配置 SSL（可选但推荐）：
   - 点击站点设置 → 【SSL】
   - 选择【Let's Encrypt】
   - 申请免费证书

现在可以通过 `https://你的域名` 访问应用！

#### 方法 B：修改 Docker 端口为 80

如果你不想使用反向代理，可以直接让 Docker 监听 80 端口：

1. 编辑 `docker-compose.yml`：

```yaml
frontend:
  ports:
    - "80:80"  # 改为 80 端口
```

2. 重启服务：

```bash
docker-compose down
docker-compose up -d
```

**注意：** 如果宝塔的 Nginx 占用了 80 端口，需要先停止：

```bash
systemctl stop nginx
systemctl disable nginx
```

---

## ⚙️ 配置说明

### 环境变量配置

所有配置都在 `docker-compose.yml` 中：

```yaml
backend:
  environment:
    NODE_ENV: production          # 运行环境
    DB_HOST: mysql                # 数据库主机（容器名）
    DB_PORT: 3306                 # 数据库端口
    DB_NAME: excel_functions      # 数据库名
    DB_USER: excel_user           # 数据库用户
    DB_PASSWORD: excel_pass123    # 数据库密码
    PORT: 3000                    # 后端端口
    ADMIN_SECRET: Sorl1111        # 管理员密码
```

### 数据库配置

```yaml
mysql:
  environment:
    MYSQL_ROOT_PASSWORD: root123456      # root 密码
    MYSQL_DATABASE: excel_functions      # 数据库名
    MYSQL_USER: excel_user               # 普通用户
    MYSQL_PASSWORD: excel_pass123        # 普通用户密码
```

**安全建议：** 生产环境请修改默认密码！

### 端口映射

| 服务 | 容器内端口 | 宿主机端口 | 说明 |
|------|-----------|-----------|------|
| frontend | 80 | 8080 | 前端访问端口 |
| backend | 3000 | 3000 | 后端 API 端口 |
| mysql | 3306 | 3306 | 数据库端口 |

---

## 🔧 管理命令

### 启动服务

```bash
# 启动所有服务
docker-compose up -d

# 启动特定服务
docker-compose up -d backend
```

### 停止服务

```bash
# 停止所有服务
docker-compose down

# 停止但不删除容器
docker-compose stop

# 停止特定服务
docker-compose stop backend
```

### 重启服务

```bash
# 重启所有服务
docker-compose restart

# 重启特定服务
docker-compose restart backend
```

### 查看状态

```bash
# 查看容器状态
docker-compose ps

# 查看资源使用情况
docker stats
```

### 查看日志

```bash
# 查看所有日志
docker-compose logs

# 实时查看日志
docker-compose logs -f

# 查看最近 100 行日志
docker-compose logs --tail=100

# 查看特定服务日志
docker-compose logs backend
```

### 进入容器

```bash
# 进入后端容器
docker exec -it excel_functions_backend sh

# 进入数据库容器
docker exec -it excel_functions_db bash

# 进入前端容器
docker exec -it excel_functions_frontend sh
```

### 更新代码

```bash
# 1. 停止服务
docker-compose down

# 2. 更新代码（上传新文件或 git pull）
git pull  # 如果使用 Git

# 3. 重新构建并启动
docker-compose up -d --build
```

### 清理资源

```bash
# 停止并删除所有容器、网络
docker-compose down

# 同时删除数据卷（会删除数据库数据，谨慎使用！）
docker-compose down -v

# 清理未使用的镜像
docker image prune -a

# 清理所有未使用的资源
docker system prune -a
```

---

## 💾 数据备份

### 备份数据库

```bash
# 方法 1：导出 SQL 文件
docker exec excel_functions_db mysqldump -uexcel_user -pexcel_pass123 excel_functions > backup_$(date +%Y%m%d).sql

# 方法 2：备份整个数据卷
docker run --rm -v excel-app_mysql_data:/data -v $(pwd):/backup alpine tar czf /backup/mysql_data_backup.tar.gz /data
```

### 恢复数据库

```bash
# 从 SQL 文件恢复
docker exec -i excel_functions_db mysql -uexcel_user -pexcel_pass123 excel_functions < backup_20260114.sql

# 从数据卷备份恢复
docker run --rm -v excel-app_mysql_data:/data -v $(pwd):/backup alpine tar xzf /backup/mysql_data_backup.tar.gz -C /
```

### 自动备份脚本

创建 `backup.sh`：

```bash
#!/bin/bash
BACKUP_DIR="/www/backup/excel-app"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# 备份数据库
docker exec excel_functions_db mysqldump -uexcel_user -pexcel_pass123 excel_functions > $BACKUP_DIR/db_$DATE.sql

# 压缩备份
gzip $BACKUP_DIR/db_$DATE.sql

# 删除 7 天前的备份
find $BACKUP_DIR -name "*.sql.gz" -mtime +7 -delete

echo "备份完成: $BACKUP_DIR/db_$DATE.sql.gz"
```

添加到定时任务：

```bash
chmod +x backup.sh

# 编辑 crontab
crontab -e

# 添加每天凌晨 2 点自动备份
0 2 * * * /www/wwwroot/excel-app/backup.sh
```

---

## 🔍 故障排查

### 问题 1：容器启动失败

**查看日志：**
```bash
docker-compose logs backend
```

**常见原因：**
- 端口被占用
- 数据库连接失败
- 代码错误

**解决方案：**
```bash
# 检查端口占用
netstat -tulpn | grep 3000
netstat -tulpn | grep 3306
netstat -tulpn | grep 8080

# 如果端口被占用，修改 docker-compose.yml 中的端口映射
```

### 问题 2：数据库连接失败

**错误信息：**
```
Error: connect ECONNREFUSED mysql:3306
```

**解决方案：**
```bash
# 1. 检查 MySQL 容器是否健康
docker-compose ps

# 2. 查看 MySQL 日志
docker-compose logs mysql

# 3. 等待 MySQL 完全启动（首次启动需要初始化）
# 通常需要 30-60 秒

# 4. 重启后端服务
docker-compose restart backend
```

### 问题 3：前端无法访问后端 API

**错误信息：**
```
Failed to fetch
404 Not Found
```

**解决方案：**

1. 检查 `nginx.conf` 配置：

```nginx
location /api/ {
    proxy_pass http://backend:3000/api/;  # 确保这里正确
}
```

2. 检查后端服务是否正常：

```bash
# 测试后端 API
curl http://localhost:3000/health
curl http://localhost:3000/api/functions
```

3. 重启前端容器：

```bash
docker-compose restart frontend
```

### 问题 4：数据库数据丢失

**原因：** 使用了 `docker-compose down -v` 删除了数据卷

**解决方案：**

1. 从备份恢复（如果有备份）
2. 重新导入初始数据：

```bash
# 重新启动服务
docker-compose up -d

# 导入数据
docker exec -i excel_functions_db mysql -uexcel_user -pexcel_pass123 excel_functions < database/init.sql
docker exec -i excel_functions_db mysql -uexcel_user -pexcel_pass123 excel_functions < database/seed.sql
```

### 问题 5：容器占用资源过高

**查看资源使用：**
```bash
docker stats
```

**解决方案：**

1. 限制容器资源（编辑 `docker-compose.yml`）：

```yaml
backend:
  deploy:
    resources:
      limits:
        cpus: '1'
        memory: 512M
      reservations:
        memory: 256M
```

2. 重启服务：

```bash
docker-compose down
docker-compose up -d
```

### 问题 6：宝塔面板端口冲突

**错误信息：**
```
Error starting userland proxy: listen tcp4 0.0.0.0:80: bind: address already in use
```

**解决方案：**

**方案 A：** 修改 Docker 端口

```yaml
frontend:
  ports:
    - "8080:80"  # 使用 8080 端口
```

**方案 B：** 使用宝塔反向代理（推荐）

保持 Docker 使用 8080 端口，通过宝塔 Nginx 反向代理到 80/443 端口。

---

## 📊 性能优化

### 1. 启用 Gzip 压缩

编辑 `nginx.conf`：

```nginx
server {
    # ... 其他配置

    # 启用 Gzip
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript application/json application/javascript application/xml+rss;
}
```

### 2. 优化 MySQL

编辑 `docker-compose.yml`：

```yaml
mysql:
  command: >
    --character-set-server=utf8mb4
    --collation-server=utf8mb4_unicode_ci
    --max_connections=200
    --innodb_buffer_pool_size=256M
```

### 3. 使用生产环境镜像

修改 `Dockerfile`：

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY backend/package*.json ./
RUN npm ci --only=production

COPY backend/ ./

EXPOSE 3000

CMD ["node", "server.js"]
```

---

## 🎉 部署完成检查清单

部署完成后，请确认以下各项：

- [ ] 所有容器状态为 `Up`（`docker-compose ps`）
- [ ] 可以访问前端页面（`http://服务器IP:8080`）
- [ ] 函数列表正常显示
- [ ] 分页功能正常
- [ ] 搜索功能正常
- [ ] 可以查看函数详情
- [ ] 练习模式可以使用
- [ ] 管理后台可以登录（`http://服务器IP:8080/admin.html`）
- [ ] 数据库有数据（`docker exec -it excel_functions_db mysql ...`）
- [ ] 后端日志无错误（`docker-compose logs backend`）

---

## 📞 获取帮助

如果遇到问题，请提供以下信息：

1. **容器状态：**
   ```bash
   docker-compose ps
   ```

2. **服务日志：**
   ```bash
   docker-compose logs --tail=100
   ```

3. **系统信息：**
   ```bash
   docker --version
   docker-compose --version
   uname -a
   ```

4. **错误截图：**
   - 浏览器控制台错误
   - 宝塔面板错误信息

---

## 🔗 相关文档

- [Docker 官方文档](https://docs.docker.com/)
- [Docker Compose 文档](https://docs.docker.com/compose/)
- [宝塔面板文档](https://www.bt.cn/bbs/)
- [项目 README](./README.md)
- [分页问题排查指南](./分页问题排查与修复指南.md)

---

**祝你部署顺利！** 🎉

如有问题，欢迎反馈！

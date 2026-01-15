# Excel 函数学习应用

<div align="center">

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0.0-green.svg)
![Docker](https://img.shields.io/badge/docker-ready-brightgreen.svg)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)
![MySQL](https://img.shields.io/badge/mysql-8.0-blue.svg)

**一个功能完整、界面美观的 Excel 函数学习 Web 应用**

支持函数搜索、详细解析和实战练习 | 现代化深色主题 | Docker 一键部署

[功能特性](#-功能特性) • [快速开始](#-快速开始) • [部署文档](#-部署文档) • [贡献指南](CONTRIBUTING.md) • [更新日志](CHANGELOG.md)

</div>

---

## ✨ 功能特性

### 🔍 函数搜索
- **关键词搜索**: 支持函数名、中文名、功能描述的模糊搜索
- **分类筛选**: 按函数类别筛选（数学函数、文本函数、逻辑函数等）
- **难度筛选**: 按难度级别筛选（初级、中级、高级）
- **组合筛选**: 支持多条件组合筛选

### 📖 函数详解
每个函数包含完整的学习资料：
- 函数名称（中英文）
- 完整语法格式
- 详细参数说明（必选/可选）
- 实际应用示例
- 注意事项和技巧

### 📝 函数练习
- 随机题目生成
- 按难度选择练习
- 实时答案验证
- 提示功能
- 练习记录统计

## 🛠 技术栈

- **前端**: HTML5 + CSS3 + 原生 JavaScript
- **后端**: Node.js + Express
- **数据库**: MySQL 8.0
- **部署**: Docker + Docker Compose

## 📦 项目结构

```
Excel练习/
├── frontend/                 # 前端代码
│   ├── index.html           # 主页面
│   ├── css/
│   │   └── style.css        # 样式文件
│   └── js/
│       ├── app.js           # 主应用逻辑
│       ├── search.js        # 搜索功能
│       └── practice.js      # 练习功能
├── backend/                 # 后端代码
│   ├── server.js            # Express 服务器
│   ├── routes/              # API 路由
│   ├── config/              # 配置文件
│   └── package.json         # 依赖管理
├── database/                # 数据库相关
│   ├── init.sql             # 初始化脚本
│   └── seed.sql             # 示例数据
├── docker-compose.yml       # Docker 编排
├── Dockerfile               # 后端镜像
└── README.md                # 项目说明
```

## 🚀 快速开始

### 方式一：使用 Docker（推荐）

1. **确保已安装 Docker 和 Docker Compose**

2. **启动所有服务**
   ```bash
   docker-compose up -d
   ```

3. **访问应用**
   - 前端: http://localhost:8080
   - 后端 API: http://localhost:3000

4. **停止服务**
   ```bash
   docker-compose down
   ```

### 方式二：本地开发

#### 1. 启动 MySQL 数据库

使用 Docker 启动 MySQL：
```bash
docker run -d \
  --name excel_mysql \
  -e MYSQL_ROOT_PASSWORD=root123456 \
  -e MYSQL_DATABASE=excel_functions \
  -e MYSQL_USER=excel_user \
  -e MYSQL_PASSWORD=excel_pass123 \
  -p 3306:3306 \
  -v $(pwd)/database/init.sql:/docker-entrypoint-initdb.d/01-init.sql \
  -v $(pwd)/database/seed.sql:/docker-entrypoint-initdb.d/02-seed.sql \
  mysql:8.0
```

#### 2. 启动后端服务

```bash
cd backend
npm install
npm start
```

后端服务将在 http://localhost:3000 启动

#### 3. 启动前端服务

可以使用任何静态文件服务器，例如：

```bash
# 使用 Python
cd frontend
python3 -m http.server 8080

# 或使用 Node.js 的 http-server
npx http-server frontend -p 8080
```

前端将在 http://localhost:8080 启动

## 📚 部署文档

### 生产环境部署

如果你要将应用部署到生产服务器（如使用宝塔面板的服务器），请查看以下详细教程：

#### 🐳 Docker 部署（强烈推荐）

**优势：** 一键部署、环境隔离、易于维护、快速回滚

📖 **完整教程：** [宝塔Docker部署教程.md](./宝塔Docker部署教程.md)

**快速开始：**
```bash
cd /www/wwwroot/excel-app
docker-compose up -d
```

#### 📦 传统部署

**优势：** 资源占用低、直接访问文件

📖 **完整教程：** [宝塔部署教程.md](./宝塔部署教程.md)

#### 🎯 不知道选哪个？

查看 [部署方式选择指南.md](./部署方式选择指南.md) 了解两种方式的详细对比。

### 问题排查

部署后遇到问题？查看以下文档：

- 📋 [分页问题排查与修复指南.md](./分页问题排查与修复指南.md) - 解决分页不显示等常见问题
- 🔍 [分页问题诊断工具包README.md](./分页问题诊断工具包README.md) - 使用诊断工具快速定位问题
- 🚀 [快速开始.md](./快速开始.md) - 项目快速开始指南


## 📊 数据库设计

### 主要数据表

1. **functions** - 函数信息表
   - 函数名称、中文名、分类、难度
   - 语法格式、功能描述、注意事项

2. **function_parameters** - 函数参数表
   - 参数名称、说明、是否可选

3. **function_examples** - 函数示例表
   - 示例标题、公式、数据、结果

4. **practice_questions** - 练习题表
   - 题目描述、数据、正确答案、提示

5. **user_practice_records** - 练习记录表
   - 用户答案、是否正确、答题时间

## 🎯 API 接口

### 函数相关
- `GET /api/functions` - 获取函数列表
- `GET /api/functions/:id` - 获取函数详情
- `GET /api/functions/:id/examples` - 获取函数示例
- `GET /api/functions/meta/categories` - 获取所有分类

### 练习相关
- `GET /api/practice/questions` - 获取练习题
- `POST /api/practice/submit` - 提交答案
- `GET /api/practice/records` - 获取练习统计

## 📝 预置函数

应用预置了以下常用 Excel 函数：

### 数学函数
- SUM（求和）
- AVERAGE（平均值）
- MAX/MIN（最大/最小值）
- SUMIF（条件求和）
- COUNTIF（条件计数）

### 查找与引用
- VLOOKUP（垂直查找）

### 文本函数
- LEFT（左侧文本提取）
- CONCATENATE（文本连接）

### 逻辑函数
- IF（条件判断）

### 日期函数
- TODAY（当前日期）

## 🔧 配置说明

### 环境变量

后端服务支持以下环境变量：

```env
NODE_ENV=production          # 运行环境
DB_HOST=mysql                # 数据库主机
DB_PORT=3306                 # 数据库端口
DB_NAME=excel_functions      # 数据库名称
DB_USER=excel_user           # 数据库用户
DB_PASSWORD=excel_pass123    # 数据库密码
PORT=3000                    # 服务端口
```

## 🎨 界面特性

- ✅ 现代化深色主题
- ✅ 渐变色彩和流畅动画
- ✅ 响应式设计，支持移动端
- ✅ 玻璃态效果（Glassmorphism）
- ✅ 优雅的交互反馈

## 🔮 后期规划

- [ ] 用户系统（注册、登录）
- [ ] 学习进度跟踪
- [ ] 更多函数和练习题
- [ ] 函数收藏功能
- [ ] 学习笔记功能
- [ ] 小程序版本开发

## 📄 许可证

MIT License

## 👨‍💻 开发者

如有问题或建议，欢迎提出 Issue 或 Pull Request。

---

**让学习 Excel 更简单！** ✨

# Excel 函数学习应用 - 实施计划

## 项目概述
一个功能完整的 Excel 函数学习 Web 应用，支持函数搜索、详细解析和练习功能，使用 Docker 部署，MySQL 数据库。

## 技术栈
- **前端**: HTML5 + CSS3 + 原生 JavaScript
- **后端**: Node.js + Express
- **数据库**: MySQL 8.0
- **部署**: Docker + Docker Compose
- **其他**: RESTful API

## 项目结构
```
Excel练习/
├── frontend/                 # 前端代码
│   ├── index.html           # 主页面
│   ├── css/
│   │   └── style.css        # 样式文件
│   ├── js/
│   │   ├── app.js           # 主应用逻辑
│   │   ├── search.js        # 搜索功能
│   │   └── practice.js      # 练习功能
│   └── assets/              # 静态资源
├── backend/                 # 后端代码
│   ├── server.js            # Express 服务器
│   ├── routes/              # API 路由
│   │   ├── functions.js     # 函数相关 API
│   │   └── practice.js      # 练习相关 API
│   ├── models/              # 数据模型
│   │   ├── function.js      # 函数模型
│   │   └── practice.js      # 练习模型
│   ├── config/              # 配置文件
│   │   └── database.js      # 数据库配置
│   └── package.json         # 依赖管理
├── database/                # 数据库相关
│   ├── init.sql             # 初始化 SQL
│   └── seed.sql             # 示例数据
├── docker-compose.yml       # Docker 编排
├── Dockerfile               # 后端 Docker 镜像
└── README.md                # 项目说明

```

## 数据库设计

### 1. functions 表（函数信息）
```sql
- id: INT (主键)
- name: VARCHAR(50) (函数名称，如 VLOOKUP)
- name_cn: VARCHAR(100) (中文名称)
- category: VARCHAR(50) (分类：数学、文本、逻辑、日期等)
- difficulty: ENUM('初级', '中级', '高级')
- syntax: TEXT (语法格式)
- description: TEXT (功能描述)
- created_at: TIMESTAMP
- updated_at: TIMESTAMP
```

### 2. function_parameters 表（函数参数）
```sql
- id: INT (主键)
- function_id: INT (外键)
- param_name: VARCHAR(100) (参数名)
- param_description: TEXT (参数说明)
- is_optional: BOOLEAN (是否可选)
- param_order: INT (参数顺序)
```

### 3. function_examples 表（函数示例）
```sql
- id: INT (主键)
- function_id: INT (外键)
- example_title: VARCHAR(200) (示例标题)
- example_formula: TEXT (示例公式)
- example_data: JSON (示例数据)
- example_result: TEXT (示例结果)
- explanation: TEXT (说明)
```

### 4. practice_questions 表（练习题）
```sql
- id: INT (主键)
- function_id: INT (外键)
- question: TEXT (题目描述)
- question_data: JSON (题目数据)
- correct_answer: TEXT (正确答案)
- difficulty: ENUM('初级', '中级', '高级')
- hints: TEXT (提示)
```

### 5. user_practice_records 表（用户练习记录）
```sql
- id: INT (主键)
- user_id: INT (用户 ID，预留)
- question_id: INT (外键)
- user_answer: TEXT (用户答案)
- is_correct: BOOLEAN (是否正确)
- attempt_time: TIMESTAMP (答题时间)
```

## 核心功能实现

### 1. 函数搜索功能
- **关键词搜索**: 支持函数名、中文名、描述的模糊搜索
- **分类筛选**: 按函数类别筛选
- **难度筛选**: 按难度级别筛选
- **组合筛选**: 支持多条件组合筛选

### 2. 函数详细解析
- 函数名称和中文名
- 完整语法格式
- 参数列表及详细说明
- 实际应用示例
- 注意事项和技巧

### 3. 函数练习
- 按函数类型选择练习题
- 实时答案验证
- 提示功能
- 练习记录统计

## API 接口设计

### 函数相关 API
- `GET /api/functions` - 获取函数列表（支持搜索和筛选）
- `GET /api/functions/:id` - 获取函数详情
- `GET /api/functions/:id/examples` - 获取函数示例
- `GET /api/categories` - 获取所有分类

### 练习相关 API
- `GET /api/practice/questions` - 获取练习题列表
- `GET /api/practice/questions/:id` - 获取练习题详情
- `POST /api/practice/submit` - 提交答案
- `GET /api/practice/records` - 获取练习记录

## 开发步骤

### 阶段 1: 项目初始化
1. 创建项目目录结构
2. 初始化 package.json
3. 配置 Docker 和 Docker Compose

### 阶段 2: 数据库设计与初始化
1. 编写数据库初始化脚本
2. 准备示例数据（常用 Excel 函数）
3. 测试数据库连接

### 阶段 3: 后端开发
1. 搭建 Express 服务器
2. 实现数据库连接
3. 开发 API 接口
4. 添加错误处理和日志

### 阶段 4: 前端开发
1. 设计 UI 界面（现代化、美观）
2. 实现搜索和筛选功能
3. 实现函数详情展示
4. 实现练习功能
5. 添加响应式设计

### 阶段 5: 集成与测试
1. 前后端集成
2. 功能测试
3. 性能优化

### 阶段 6: Docker 部署
1. 编写 Dockerfile
2. 配置 docker-compose.yml
3. 测试容器化部署

## 预置函数数据（示例）

### 数学函数
- SUM (求和)
- AVERAGE (平均值)
- MAX/MIN (最大/最小值)
- ROUND (四舍五入)
- SUMIF/SUMIFS (条件求和)

### 查找与引用函数
- VLOOKUP (垂直查找)
- HLOOKUP (水平查找)
- INDEX (索引)
- MATCH (匹配)
- XLOOKUP (新版查找)

### 文本函数
- LEFT/RIGHT/MID (文本截取)
- CONCATENATE/CONCAT (文本连接)
- TRIM (删除空格)
- UPPER/LOWER (大小写转换)

### 逻辑函数
- IF (条件判断)
- AND/OR (逻辑与/或)
- NOT (逻辑非)
- IFERROR (错误处理)

### 日期函数
- TODAY/NOW (当前日期/时间)
- DATE (日期构造)
- YEAR/MONTH/DAY (日期提取)
- DATEDIF (日期差)

## 后期小程序迁移考虑
- 使用原生 JavaScript，避免过度依赖 Web API
- 组件化设计，便于迁移到小程序框架
- API 接口保持 RESTful 风格
- 数据格式统一使用 JSON

## 预期成果
一个功能完整、界面美观、易于使用的 Excel 函数学习平台，支持快速搜索、详细学习和实战练习。

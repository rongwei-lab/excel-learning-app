const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const db = require('./config/database');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(bodyParser.json({ charset: 'utf-8' }));
app.use(bodyParser.urlencoded({ extended: true, charset: 'utf-8' }));

// 设置响应头为 UTF-8
app.use((req, res, next) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    next();
});

// 请求日志
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// 路由
const functionsRouter = require('./routes/functions');
const practiceRouter = require('./routes/practice');
const usersRouter = require('./routes/users');

app.use('/api/functions', functionsRouter);
app.use('/api/practice', practiceRouter);
app.use('/api/admin', require('./routes/admin'));
app.use('/api/users', usersRouter);

// 健康检查
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString()
    });
});

// 根路径
app.get('/', (req, res) => {
    res.json({
        message: 'Excel 函数学习应用 API',
        version: '1.0.0',
        endpoints: {
            functions: '/api/functions',
            practice: '/api/practice',
            users: '/api/users',
            admin: '/api/admin',
            health: '/health'
        }
    });
});

// 404 处理
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: '接口不存在'
    });
});

// 错误处理
app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    res.status(500).json({
        success: false,
        message: '服务器内部错误',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// 启动服务器
async function startServer() {
    try {
        // 测试数据库连接
        const dbConnected = await db.testConnection();
        if (!dbConnected) {
            console.error('无法连接到数据库，请检查配置');
            process.exit(1);
        }

        app.listen(PORT, () => {
            console.log(`
╔════════════════════════════════════════╗
║   Excel 函数学习应用后端服务已启动    ║
╠════════════════════════════════════════╣
║  端口: ${PORT}                        ║
║  环境: ${process.env.NODE_ENV || 'development'}                   ║
║  时间: ${new Date().toLocaleString('zh-CN')}  ║
╚════════════════════════════════════════╝
      `);
        });
    } catch (error) {
        console.error('启动服务器失败:', error);
        process.exit(1);
    }
}

startServer();

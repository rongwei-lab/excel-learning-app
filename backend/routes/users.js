const express = require('express');
const router = express.Router();
const db = require('../config/database');
const crypto = require('crypto');

/**
 * 密码哈希函数
 */
function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

/**
 * POST /api/users/register
 * 用户注册
 * 请求体:
 *   - username: 用户名（3-20字符）
 *   - password: 密码（6-50字符）
 *   - email: 邮箱（可选）
 */
router.post('/register', async (req, res) => {
    try {
        const { username, password, email } = req.body;

        // 验证输入
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: '用户名和密码不能为空'
            });
        }

        // 验证用户名长度
        if (username.length < 3 || username.length > 20) {
            return res.status(400).json({
                success: false,
                message: '用户名长度必须在 3-20 个字符之间'
            });
        }

        // 验证密码长度
        if (password.length < 6 || password.length > 50) {
            return res.status(400).json({
                success: false,
                message: '密码长度必须在 6-50 个字符之间'
            });
        }

        // 验证用户名格式（只允许字母、数字、下划线）
        if (!/^[a-zA-Z0-9_]+$/.test(username)) {
            return res.status(400).json({
                success: false,
                message: '用户名只能包含字母、数字和下划线'
            });
        }

        // 检查用户名是否已存在
        const checkSql = 'SELECT id FROM users WHERE username = ?';
        const existingUsers = await db.query(checkSql, [username]);

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                message: '用户名已存在'
            });
        }

        // 哈希密码
        const passwordHash = hashPassword(password);

        // 插入新用户
        const insertSql = 'INSERT INTO users (username, password_hash, email) VALUES (?, ?, ?)';
        const result = await db.query(insertSql, [username, passwordHash, email || null]);

        res.status(201).json({
            success: true,
            message: '注册成功',
            data: {
                user_id: result.insertId,
                username: username
            }
        });
    } catch (error) {
        console.error('注册失败:', error);
        res.status(500).json({
            success: false,
            message: '注册失败',
            error: error.message
        });
    }
});

/**
 * POST /api/users/login
 * 用户登录
 * 请求体:
 *   - username: 用户名
 *   - password: 密码
 */
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // 验证输入
        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: '用户名和密码不能为空'
            });
        }

        // 查询用户
        const sql = 'SELECT id, username, password_hash, email FROM users WHERE username = ?';
        const users = await db.query(sql, [username]);

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: '用户名或密码错误'
            });
        }

        const user = users[0];
        const passwordHash = hashPassword(password);

        // 验证密码
        if (passwordHash !== user.password_hash) {
            return res.status(401).json({
                success: false,
                message: '用户名或密码错误'
            });
        }

        // 更新最后登录时间
        const updateSql = 'UPDATE users SET last_login_at = NOW() WHERE id = ?';
        await db.query(updateSql, [user.id]);

        res.json({
            success: true,
            message: '登录成功',
            data: {
                user_id: user.id,
                username: user.username,
                email: user.email
            }
        });
    } catch (error) {
        console.error('登录失败:', error);
        res.status(500).json({
            success: false,
            message: '登录失败',
            error: error.message
        });
    }
});

/**
 * POST /api/users/change-password
 * 修改密码
 * 请求体:
 *   - user_id: 用户 ID
 *   - old_password: 旧密码
 *   - new_password: 新密码
 */
router.post('/change-password', async (req, res) => {
    try {
        const { user_id, old_password, new_password } = req.body;

        // 验证输入
        if (!user_id || !old_password || !new_password) {
            return res.status(400).json({
                success: false,
                message: '缺少必要参数'
            });
        }

        // 验证新密码长度
        if (new_password.length < 6 || new_password.length > 50) {
            return res.status(400).json({
                success: false,
                message: '新密码长度必须在 6-50 个字符之间'
            });
        }

        // 查询用户
        const sql = 'SELECT password_hash FROM users WHERE id = ?';
        const users = await db.query(sql, [user_id]);

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: '用户不存在'
            });
        }

        const user = users[0];
        const oldPasswordHash = hashPassword(old_password);

        // 验证旧密码
        if (oldPasswordHash !== user.password_hash) {
            return res.status(401).json({
                success: false,
                message: '旧密码错误'
            });
        }

        // 更新密码
        const newPasswordHash = hashPassword(new_password);
        const updateSql = 'UPDATE users SET password_hash = ? WHERE id = ?';
        await db.query(updateSql, [newPasswordHash, user_id]);

        res.json({
            success: true,
            message: '密码修改成功'
        });
    } catch (error) {
        console.error('修改密码失败:', error);
        res.status(500).json({
            success: false,
            message: '修改密码失败',
            error: error.message
        });
    }
});

/**
 * GET /api/users/:id
 * 获取用户信息
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const sql = 'SELECT id, username, email, created_at, last_login_at FROM users WHERE id = ?';
        const users = await db.query(sql, [id]);

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: '用户不存在'
            });
        }

        res.json({
            success: true,
            data: users[0]
        });
    } catch (error) {
        console.error('获取用户信息失败:', error);
        res.status(500).json({
            success: false,
            message: '获取用户信息失败',
            error: error.message
        });
    }
});

module.exports = router;

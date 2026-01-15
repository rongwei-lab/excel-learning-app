const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * GET /api/functions
 * 获取函数列表（支持搜索和筛选）
 * 查询参数:
 *   - keyword: 搜索关键词
 *   - category: 分类筛选
 *   - difficulty: 难度筛选
 *   - page: 页码（默认 1）
 *   - limit: 每页数量（默认 20）
 */
router.get('/', async (req, res) => {
    try {
        const { keyword, category, difficulty, page = 1, limit = 20 } = req.query;
        const offset = (page - 1) * limit;

        let sql = 'SELECT * FROM functions WHERE 1=1';
        const params = [];

        // 关键词搜索
        if (keyword) {
            sql += ' AND (name LIKE ? OR name_cn LIKE ? OR description LIKE ?)';
            const searchTerm = `%${keyword}%`;
            params.push(searchTerm, searchTerm, searchTerm);
        }

        // 分类筛选
        if (category) {
            sql += ' AND category = ?';
            params.push(category);
        }

        // 难度筛选
        if (difficulty) {
            sql += ' AND difficulty = ?';
            params.push(difficulty);
        }

        // 获取总数
        const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
        const countResult = await db.query(countSql, params);
        const total = countResult[0].total;

        // 分页查询
        const limitNum = parseInt(limit);
        const offsetNum = parseInt(offset);
        sql += ` ORDER BY id LIMIT ${limitNum} OFFSET ${offsetNum}`;

        const functions = await db.query(sql, params);

        res.json({
            success: true,
            data: functions,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('获取函数列表失败:', error);
        res.status(500).json({
            success: false,
            message: '获取函数列表失败',
            error: error.message
        });
    }
});

/**
 * GET /api/functions/:id
 * 获取函数详情
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        // 获取函数基本信息
        const functionSql = 'SELECT * FROM functions WHERE id = ?';
        const functions = await db.query(functionSql, [id]);

        if (functions.length === 0) {
            return res.status(404).json({
                success: false,
                message: '函数不存在'
            });
        }

        const functionData = functions[0];

        // 获取参数信息
        const paramsSql = 'SELECT * FROM function_parameters WHERE function_id = ? ORDER BY param_order';
        const parameters = await db.query(paramsSql, [id]);

        // 获取示例信息
        const examplesSql = 'SELECT * FROM function_examples WHERE function_id = ?';
        const examples = await db.query(examplesSql, [id]);

        res.json({
            success: true,
            data: {
                ...functionData,
                parameters,
                examples
            }
        });
    } catch (error) {
        console.error('获取函数详情失败:', error);
        res.status(500).json({
            success: false,
            message: '获取函数详情失败',
            error: error.message
        });
    }
});

/**
 * GET /api/functions/:id/examples
 * 获取函数示例
 */
router.get('/:id/examples', async (req, res) => {
    try {
        const { id } = req.params;
        const sql = 'SELECT * FROM function_examples WHERE function_id = ?';
        const examples = await db.query(sql, [id]);

        res.json({
            success: true,
            data: examples
        });
    } catch (error) {
        console.error('获取函数示例失败:', error);
        res.status(500).json({
            success: false,
            message: '获取函数示例失败',
            error: error.message
        });
    }
});

/**
 * GET /api/categories
 * 获取所有分类
 */
router.get('/meta/categories', async (req, res) => {
    try {
        const sql = 'SELECT DISTINCT category FROM functions ORDER BY category';
        const result = await db.query(sql);
        const categories = result.map(row => row.category);

        res.json({
            success: true,
            data: categories
        });
    } catch (error) {
        console.error('获取分类失败:', error);
        res.status(500).json({
            success: false,
            message: '获取分类失败',
            error: error.message
        });
    }
});

module.exports = router;

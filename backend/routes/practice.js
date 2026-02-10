const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * GET /api/practice/questions
 * 获取练习题列表
 * 查询参数:
 *   - function_id: 函数 ID
 *   - difficulty: 难度筛选
 *   - limit: 数量限制（默认 10）
 */
router.get('/questions', async (req, res) => {
    try {
        const { function_id, difficulty, limit = 10 } = req.query;

        let sql = 'SELECT pq.*, f.name, f.name_cn, f.syntax FROM practice_questions pq JOIN functions f ON pq.function_id = f.id WHERE 1=1';
        const params = [];

        if (function_id) {
            sql += ' AND pq.function_id = ?';
            params.push(function_id);
        }

        if (difficulty) {
            sql += ' AND pq.difficulty = ?';
            params.push(difficulty);
        }

        sql += ' ORDER BY RAND() LIMIT ' + parseInt(limit);

        const questions = await db.query(sql, params);

        // 隐藏正确答案
        const questionsWithoutAnswer = questions.map(q => {
            const { correct_answer, ...rest } = q;
            return rest;
        });

        res.json({
            success: true,
            data: questionsWithoutAnswer
        });
    } catch (error) {
        console.error('获取练习题失败:', error);
        res.status(500).json({
            success: false,
            message: '获取练习题失败',
            error: error.message
        });
    }
});

/**
 * GET /api/practice/questions/:id
 * 获取练习题详情（不含答案）
 */
router.get('/questions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const sql = `
      SELECT pq.id, pq.function_id, pq.question, pq.question_data, 
             pq.difficulty, pq.hints, f.name, f.name_cn, f.syntax
      FROM practice_questions pq
      JOIN functions f ON pq.function_id = f.id
      WHERE pq.id = ?
    `;
        const questions = await db.query(sql, [id]);

        if (questions.length === 0) {
            return res.status(404).json({
                success: false,
                message: '练习题不存在'
            });
        }

        res.json({
            success: true,
            data: questions[0]
        });
    } catch (error) {
        console.error('获取练习题详情失败:', error);
        res.status(500).json({
            success: false,
            message: '获取练习题详情失败',
            error: error.message
        });
    }
});

/**
 * POST /api/practice/submit
 * 提交答案
 * 请求体:
 *   - question_id: 题目 ID
 *   - user_answer: 用户答案
 *   - user_id: 用户 ID
 */
router.post('/submit', async (req, res) => {
    try {
        const { question_id, user_answer, user_id } = req.body;

        if (!question_id || !user_answer) {
            return res.status(400).json({
                success: false,
                message: '缺少必要参数'
            });
        }

        if (!user_id) {
            return res.status(401).json({
                success: false,
                message: '请先登录'
            });
        }

        // 获取正确答案
        const questionSql = 'SELECT correct_answer FROM practice_questions WHERE id = ?';
        const questions = await db.query(questionSql, [question_id]);

        if (questions.length === 0) {
            return res.status(404).json({
                success: false,
                message: '练习题不存在'
            });
        }

        const correctAnswer = questions[0].correct_answer.trim().toUpperCase();
        const userAnswerNormalized = user_answer.trim().toUpperCase();
        const isCorrect = correctAnswer === userAnswerNormalized;

        // 记录答题记录（关联用户）
        const recordSql = `
      INSERT INTO user_practice_records (user_id, question_id, user_answer, is_correct)
      VALUES (?, ?, ?, ?)
    `;
        await db.query(recordSql, [user_id, question_id, user_answer, isCorrect]);

        res.json({
            success: true,
            data: {
                is_correct: isCorrect,
                correct_answer: questions[0].correct_answer,
                user_answer: user_answer
            }
        });
    } catch (error) {
        console.error('提交答案失败:', error);
        res.status(500).json({
            success: false,
            message: '提交答案失败',
            error: error.message
        });
    }
});

/**
 * GET /api/practice/records
 * 获取练习记录统计
 * 查询参数:
 *   - user_id: 用户 ID
 */
router.get('/records', async (req, res) => {
    try {
        const { user_id } = req.query;

        if (!user_id) {
            return res.status(401).json({
                success: false,
                message: '请先登录'
            });
        }

        const sql = `
      SELECT 
        COUNT(*) as total_attempts,
        SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct_count,
        SUM(CASE WHEN is_correct = 0 THEN 1 ELSE 0 END) as wrong_count
      FROM user_practice_records
      WHERE user_id = ?
    `;
        const result = await db.query(sql, [user_id]);
        const stats = result[0];

        res.json({
            success: true,
            data: {
                total_attempts: stats.total_attempts || 0,
                correct_count: stats.correct_count || 0,
                wrong_count: stats.wrong_count || 0,
                accuracy: stats.total_attempts > 0
                    ? ((stats.correct_count / stats.total_attempts) * 100).toFixed(2)
                    : 0
            }
        });
    } catch (error) {
        console.error('获取练习记录失败:', error);
        res.status(500).json({
            success: false,
            message: '获取练习记录失败',
            error: error.message
        });
    }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const db = require('../config/database');
const xlsx = require('xlsx');
const multer = require('multer');

// 文件上传中间件（存储在内存中）
const upload = multer({ storage: multer.memoryStorage() });

// 简单的鉴权中间件
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'Sorl1111';

const authMiddleware = (req, res, next) => {
    const token = req.headers['x-admin-token'];
    if (!token || token !== ADMIN_SECRET) {
        return res.status(401).json({
            success: false,
            message: '未授权：错误的管理员密钥'
        });
    }
    next();
};

// 应用鉴权
router.use(authMiddleware);

/**
 * POST /api/admin/verify
 * 验证 Token 是否有效
 */
router.post('/verify', (req, res) => {
    res.json({ success: true, message: '验证通过' });
});

/**
 * POST /api/admin/functions
 * 创建新函数
 */
router.post('/functions', async (req, res) => {
    const connection = await db.pool.getConnection();
    try {
        await connection.beginTransaction();

        const {
            name, name_cn, category, difficulty, syntax, description, notes,
            parameters, examples, questions
        } = req.body;

        // 1. 插入基本信息
        const [funcResult] = await connection.execute(
            'INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, name_cn, category, difficulty, syntax, description, notes]
        );
        const functionId = funcResult.insertId;

        // 2. 插入参数
        if (parameters && parameters.length > 0) {
            for (const param of parameters) {
                await connection.execute(
                    'INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES (?, ?, ?, ?, ?)',
                    [functionId, param.name, param.description, param.is_optional || false, param.order]
                );
            }
        }

        // 3. 插入示例
        if (examples && examples.length > 0) {
            for (const ex of examples) {
                await connection.execute(
                    'INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation) VALUES (?, ?, ?, ?, ?, ?)',
                    [functionId, ex.title, ex.formula, JSON.stringify(ex.data), ex.result, ex.explanation]
                );
            }
        }

        // 4. 插入练习题
        if (questions && questions.length > 0) {
            for (const q of questions) {
                await connection.execute(
                    'INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES (?, ?, ?, ?, ?, ?)',
                    [functionId, q.question, JSON.stringify(q.data), q.correct_answer, q.difficulty, q.hints]
                );
            }
        }

        await connection.commit();

        res.json({
            success: true,
            message: '函数创建成功',
            data: { id: functionId }
        });

    } catch (error) {
        await connection.rollback();
        console.error('创建函数失败:', error);
        res.status(500).json({
            success: false,
            message: '创建函数失败',
            error: error.message
        });
    } finally {
        connection.release();
    }
});

/**
 * DELETE /api/admin/functions/:id
 * 删除函数
 */
router.delete('/functions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // 由于设置了 ON DELETE CASCADE，只需删除主表记录，关联表自动删除
        await db.query('DELETE FROM functions WHERE id = ?', [id]);

        res.json({
            success: true,
            message: '函数已删除'
        });
    } catch (error) {
        console.error('删除函数失败:', error);
        res.status(500).json({
            success: false,
            message: '删除函数失败',
            error: error.message
        });
    }
});

/**
 * PUT /api/admin/functions/:id
 * 更新函数（全量更新子项目）
 */
router.put('/functions/:id', async (req, res) => {
    const connection = await db.pool.getConnection();
    try {
        await connection.beginTransaction();

        const { id } = req.params;
        const {
            name, name_cn, category, difficulty, syntax, description, notes,
            parameters, examples, questions
        } = req.body;

        // 1. 更新基本信息
        await connection.execute(
            'UPDATE functions SET name=?, name_cn=?, category=?, difficulty=?, syntax=?, description=?, notes=? WHERE id=?',
            [name, name_cn, category, difficulty, syntax, description, notes, id]
        );

        // 2. 重新插入子项目（删除旧的 -> 插入新的）
        // 删除旧参数、示例、题目
        // 注意：删除题目会导致关联的用户做题记录(user_practice_records)也被级联删除，这是一个破坏性操作
        await connection.execute('DELETE FROM function_parameters WHERE function_id = ?', [id]);
        await connection.execute('DELETE FROM function_examples WHERE function_id = ?', [id]);
        await connection.execute('DELETE FROM practice_questions WHERE function_id = ?', [id]);

        // 重新插入
        if (parameters && parameters.length > 0) {
            for (const param of parameters) {
                await connection.execute(
                    'INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES (?, ?, ?, ?, ?)',
                    [id, param.name, param.description, param.is_optional || false, param.order]
                );
            }
        }

        if (examples && examples.length > 0) {
            for (const ex of examples) {
                await connection.execute(
                    'INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation) VALUES (?, ?, ?, ?, ?, ?)',
                    [id, ex.title, ex.formula, JSON.stringify(ex.data), ex.result, ex.explanation]
                );
            }
        }

        if (questions && questions.length > 0) {
            for (const q of questions) {
                await connection.execute(
                    'INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES (?, ?, ?, ?, ?, ?)',
                    [id, q.question, JSON.stringify(q.data), q.correct_answer, q.difficulty, q.hints]
                );
            }
        }

        await connection.commit();

        res.json({
            success: true,
            message: '函数更新成功'
        });

    } catch (error) {
        await connection.rollback();
        console.error('更新函数失败:', error);
        res.status(500).json({
            success: false,
            message: '更新函数失败',
            error: error.message
        });
    } finally {
        connection.release();
    }
});


/**
 * GET /api/admin/export
 * 导出 Excel
 */
router.get('/export', async (req, res) => {
    try {
        const wb = xlsx.utils.book_new();

        // 1. Functions Sheet
        const [functions] = await db.pool.query('SELECT name, name_cn, category, difficulty, syntax, description, notes FROM functions ORDER BY id');
        // 将 functions 转换为简单对象数组
        const funcData = functions.map(f => ({ ...f }));
        const wsFunctions = xlsx.utils.json_to_sheet(funcData);
        xlsx.utils.book_append_sheet(wb, wsFunctions, 'Functions');

        // 2. Parameters Sheet
        const [params] = await db.pool.query(`
            SELECT f.name as function_name, p.param_name, p.param_description, p.is_optional, p.param_order 
            FROM function_parameters p 
            JOIN functions f ON p.function_id = f.id 
            ORDER BY f.id, p.param_order
        `);
        const paramData = params.map(p => ({
            function_name: p.function_name,
            param_name: p.param_name,
            param_description: p.param_description,
            is_optional: p.is_optional ? 1 : 0,
            param_order: p.param_order
        }));
        const wsParams = xlsx.utils.json_to_sheet(paramData);
        xlsx.utils.book_append_sheet(wb, wsParams, 'Parameters');

        // 3. Examples Sheet
        const [examples] = await db.pool.query(`
            SELECT f.name as function_name, e.example_title, e.example_formula, e.example_data, e.example_result, e.explanation
            FROM function_examples e
            JOIN functions f ON e.function_id = f.id
            ORDER BY f.id
        `);
        const exData = examples.map(e => ({ ...e }));
        const wsExamples = xlsx.utils.json_to_sheet(exData);
        xlsx.utils.book_append_sheet(wb, wsExamples, 'Examples');

        // 4. Questions Sheet
        const [questions] = await db.pool.query(`
            SELECT f.name as function_name, q.question, q.question_data, q.correct_answer, q.difficulty, q.hints
            FROM practice_questions q
            JOIN functions f ON q.function_id = f.id
            ORDER BY f.id
        `);
        const qData = questions.map(q => ({ ...q }));
        const wsQuestions = xlsx.utils.json_to_sheet(qData);
        xlsx.utils.book_append_sheet(wb, wsQuestions, 'Questions');

        // 生成 Buffer并发送
        const buf = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', 'attachment; filename=excel_functions_export.xlsx');
        res.send(buf);

    } catch (error) {
        console.error('导出失败:', error);
        res.status(500).json({ success: false, message: '导出失败: ' + error.message });
    }
});

/**
 * GET /api/admin/template
 * 下载 Excel 模板
 */
router.get('/template', (req, res) => {
    const wb = xlsx.utils.book_new();

    // 示例数据
    const demoFunctions = [{
        name: "DEMO", name_cn: "示例", category: "数学函数", difficulty: "初级",
        syntax: "=DEMO()", description: "描述", notes: "备注"
    }];
    const demoParams = [{
        function_name: "DEMO", param_name: "p1", param_description: "参数1", is_optional: 0, param_order: 1
    }];
    const demoExamples = [{
        function_name: "DEMO", example_title: "用法", example_formula: "=DEMO(1)",
        example_data: '{"A1":1}', example_result: "1", explanation: "说明"
    }];
    const demoQuestions = [{
        function_name: "DEMO", question: "题目", question_data: '{"A1":1}',
        correct_answer: "=DEMO(A1)", difficulty: "初级", hints: "提示"
    }];

    xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(demoFunctions), 'Functions');
    xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(demoParams), 'Parameters');
    xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(demoExamples), 'Examples');
    xlsx.utils.book_append_sheet(wb, xlsx.utils.json_to_sheet(demoQuestions), 'Questions');

    const buf = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=function_template.xlsx');
    res.send(buf);
});

/**
 * POST /api/admin/import
 * 导入 Excel 数据
 */
router.post('/import', upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ success: false, message: '没有上传文件' });
    }

    const connection = await db.pool.getConnection();
    try {
        await connection.beginTransaction();

        const wb = xlsx.read(req.file.buffer, { type: 'buffer' });

        // 读取各 Sheet
        const functions = xlsx.utils.sheet_to_json(wb.Sheets['Functions'] || {});
        const parameters = xlsx.utils.sheet_to_json(wb.Sheets['Parameters'] || {});
        const examples = xlsx.utils.sheet_to_json(wb.Sheets['Examples'] || {});
        const questions = xlsx.utils.sheet_to_json(wb.Sheets['Questions'] || {});

        if (!functions || functions.length === 0) {
            throw new Error('Functions 表格为空或不存在');
        }

        let successCount = 0;

        for (const func of functions) {
            if (!func.name) continue;

            // 检查是否存在同名函数
            const [exists] = await connection.execute('SELECT id FROM functions WHERE name = ?', [func.name]);
            let functionId;

            // 准备数据 (Excel读取出来的属性名)
            // 处理空值：将 undefined 转换为 null
            const { name, name_cn, category, difficulty, syntax, description, notes } = func;
            const safeNotes = notes || null;

            if (exists.length > 0) {
                // 更新现有函数
                functionId = exists[0].id;
                await connection.execute(
                    'UPDATE functions SET name_cn=?, category=?, difficulty=?, syntax=?, description=?, notes=? WHERE id=?',
                    [name_cn, category, difficulty, syntax, description, safeNotes, functionId]
                );

                // 清除旧关联数据
                await connection.execute('DELETE FROM function_parameters WHERE function_id = ?', [functionId]);
                await connection.execute('DELETE FROM function_examples WHERE function_id = ?', [functionId]);
                await connection.execute('DELETE FROM practice_questions WHERE function_id = ?', [functionId]);
            } else {
                // 创建新函数
                const [result] = await connection.execute(
                    'INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
                    [name, name_cn, category, difficulty, syntax, description, safeNotes]
                );
                functionId = result.insertId;
            }

            // 插入关联数据
            const funcParams = parameters.filter(p => p.function_name === func.name);
            for (const p of funcParams) {
                await connection.execute(
                    'INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES (?, ?, ?, ?, ?)',
                    [functionId, p.param_name, p.param_description, Boolean(p.is_optional), p.param_order]
                );
            }

            const funcExamples = examples.filter(e => e.function_name === func.name);
            for (const e of funcExamples) {
                // 处理空值
                const safeExampleData = e.example_data || null;
                const safeExampleResult = e.example_result || '';  // NOT NULL 字段，使用空字符串
                const safeExplanation = e.explanation || null;

                await connection.execute(
                    'INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation) VALUES (?, ?, ?, ?, ?, ?)',
                    [functionId, e.example_title, e.example_formula, safeExampleData, safeExampleResult, safeExplanation]
                );
            }

            const funcQuestions = questions.filter(q => q.function_name === func.name);
            for (const q of funcQuestions) {
                // 处理空值
                const safeQuestionData = q.question_data || null;
                const safeHints = q.hints || null;

                await connection.execute(
                    'INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES (?, ?, ?, ?, ?, ?)',
                    [functionId, q.question, safeQuestionData, q.correct_answer, q.difficulty, safeHints]
                );
            }

            successCount++;
        }

        await connection.commit();
        res.json({ success: true, message: `成功导入 ${successCount} 个函数` });

    } catch (error) {
        await connection.rollback();
        console.error('导入失败:', error);
        res.status(500).json({ success: false, message: '导入失败: ' + error.message });
    } finally {
        connection.release();
    }
});

module.exports = router;

-- Excel 函数学习系统 - 数据库初始化脚本（优化版）
-- 版本: 2.0
-- 更新日期: 2026-01-14

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ============================================
-- 1. 创建数据库
-- ============================================
CREATE DATABASE IF NOT EXISTS excel_functions 
    CHARACTER SET utf8mb4 
    COLLATE utf8mb4_unicode_ci;

USE excel_functions;

-- ============================================
-- 2. 用户系统表
-- ============================================

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE COMMENT '用户名',
    password_hash VARCHAR(255) NOT NULL COMMENT '密码哈希（bcrypt）',
    email VARCHAR(100) UNIQUE COMMENT '邮箱（可选，唯一）',
    role ENUM('user', 'admin') DEFAULT 'user' COMMENT '用户角色',
    status ENUM('active', 'inactive', 'banned') DEFAULT 'active' COMMENT '账号状态',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    last_login_at TIMESTAMP NULL COMMENT '最后登录时间',
    login_count INT DEFAULT 0 COMMENT '登录次数',
    
    INDEX idx_username (username),
    INDEX idx_email (email),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户表';

-- ============================================
-- 3. Excel 函数核心表
-- ============================================

-- 函数信息表
CREATE TABLE IF NOT EXISTS functions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE COMMENT '函数名称（英文，唯一）',
    name_cn VARCHAR(100) NOT NULL COMMENT '函数名称（中文）',
    category VARCHAR(50) NOT NULL COMMENT '分类',
    difficulty ENUM('初级', '中级', '高级') NOT NULL DEFAULT '初级' COMMENT '难度级别',
    syntax TEXT NOT NULL COMMENT '语法格式',
    description TEXT NOT NULL COMMENT '功能描述',
    notes TEXT COMMENT '注意事项',
    view_count INT DEFAULT 0 COMMENT '查看次数',
    practice_count INT DEFAULT 0 COMMENT '练习次数',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_category (category),
    INDEX idx_difficulty (difficulty),
    INDEX idx_name (name),
    INDEX idx_category_difficulty (category, difficulty),
    FULLTEXT idx_search (name, name_cn, description)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Excel 函数信息表';

-- 函数参数表
CREATE TABLE IF NOT EXISTS function_parameters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    function_id INT NOT NULL COMMENT '函数 ID',
    param_name VARCHAR(100) NOT NULL COMMENT '参数名称',
    param_description TEXT NOT NULL COMMENT '参数说明',
    is_optional BOOLEAN DEFAULT FALSE COMMENT '是否可选',
    param_order INT NOT NULL COMMENT '参数顺序',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (function_id) REFERENCES functions(id) ON DELETE CASCADE,
    INDEX idx_function_id (function_id),
    UNIQUE KEY uk_function_param (function_id, param_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='函数参数表';

-- 函数示例表
CREATE TABLE IF NOT EXISTS function_examples (
    id INT AUTO_INCREMENT PRIMARY KEY,
    function_id INT NOT NULL COMMENT '函数 ID',
    example_title VARCHAR(200) NOT NULL COMMENT '示例标题',
    example_formula TEXT NOT NULL COMMENT '示例公式',
    example_data JSON COMMENT '示例数据',
    example_result TEXT NOT NULL COMMENT '示例结果',
    explanation TEXT COMMENT '说明',
    example_order INT DEFAULT 0 COMMENT '示例排序',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (function_id) REFERENCES functions(id) ON DELETE CASCADE,
    INDEX idx_function_id (function_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='函数示例表';

-- ============================================
-- 4. 练习系统表
-- ============================================

-- 练习题表
CREATE TABLE IF NOT EXISTS practice_questions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    function_id INT NOT NULL COMMENT '函数 ID',
    question TEXT NOT NULL COMMENT '题目描述',
    question_data JSON COMMENT '题目数据',
    correct_answer TEXT NOT NULL COMMENT '正确答案',
    difficulty ENUM('初级', '中级', '高级') NOT NULL DEFAULT '初级' COMMENT '难度级别',
    hints TEXT COMMENT '提示',
    attempt_count INT DEFAULT 0 COMMENT '答题次数',
    correct_count INT DEFAULT 0 COMMENT '正确次数',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (function_id) REFERENCES functions(id) ON DELETE CASCADE,
    INDEX idx_function_id (function_id),
    INDEX idx_difficulty (difficulty),
    INDEX idx_function_difficulty (function_id, difficulty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='练习题表';

-- 用户练习记录表（优化版）
CREATE TABLE IF NOT EXISTS user_practice_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL COMMENT '用户 ID',
    question_id INT NOT NULL COMMENT '题目 ID',
    user_answer TEXT COMMENT '用户答案',
    is_correct BOOLEAN DEFAULT FALSE COMMENT '是否正确',
    attempt_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '答题时间',
    time_spent INT COMMENT '答题耗时（秒）',
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES practice_questions(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_question_id (question_id),
    INDEX idx_attempt_time (attempt_time),
    INDEX idx_user_correct (user_id, is_correct),
    INDEX idx_user_time (user_id, attempt_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户练习记录表';

-- ============================================
-- 5. 统计视图
-- ============================================

-- 用户练习统计视图
CREATE OR REPLACE VIEW user_practice_stats AS
SELECT 
    u.id as user_id,
    u.username,
    COUNT(upr.id) as total_attempts,
    SUM(CASE WHEN upr.is_correct = 1 THEN 1 ELSE 0 END) as correct_count,
    SUM(CASE WHEN upr.is_correct = 0 THEN 1 ELSE 0 END) as wrong_count,
    CASE 
        WHEN COUNT(upr.id) > 0 
        THEN ROUND((SUM(CASE WHEN upr.is_correct = 1 THEN 1 ELSE 0 END) / COUNT(upr.id)) * 100, 2)
        ELSE 0 
    END as accuracy_rate,
    MAX(upr.attempt_time) as last_practice_time
FROM users u
LEFT JOIN user_practice_records upr ON u.id = upr.user_id
GROUP BY u.id, u.username;

-- 函数练习统计视图
CREATE OR REPLACE VIEW function_practice_stats AS
SELECT 
    f.id as function_id,
    f.name,
    f.name_cn,
    f.category,
    f.difficulty,
    COUNT(DISTINCT pq.id) as question_count,
    COUNT(upr.id) as total_attempts,
    SUM(CASE WHEN upr.is_correct = 1 THEN 1 ELSE 0 END) as correct_count,
    CASE 
        WHEN COUNT(upr.id) > 0 
        THEN ROUND((SUM(CASE WHEN upr.is_correct = 1 THEN 1 ELSE 0 END) / COUNT(upr.id)) * 100, 2)
        ELSE 0 
    END as success_rate
FROM functions f
LEFT JOIN practice_questions pq ON f.id = pq.function_id
LEFT JOIN user_practice_records upr ON pq.id = upr.question_id
GROUP BY f.id, f.name, f.name_cn, f.category, f.difficulty;

-- ============================================
-- 6. 触发器（自动更新统计数据）
-- ============================================

DELIMITER $$

-- 更新函数练习次数
CREATE TRIGGER IF NOT EXISTS update_function_practice_count
AFTER INSERT ON user_practice_records
FOR EACH ROW
BEGIN
    UPDATE functions f
    INNER JOIN practice_questions pq ON f.id = pq.function_id
    SET f.practice_count = f.practice_count + 1
    WHERE pq.id = NEW.question_id;
END$$

-- 更新题目统计
CREATE TRIGGER IF NOT EXISTS update_question_stats
AFTER INSERT ON user_practice_records
FOR EACH ROW
BEGIN
    UPDATE practice_questions
    SET 
        attempt_count = attempt_count + 1,
        correct_count = correct_count + IF(NEW.is_correct = 1, 1, 0)
    WHERE id = NEW.question_id;
END$$

-- 更新用户登录统计
CREATE TRIGGER IF NOT EXISTS update_user_login_stats
BEFORE UPDATE ON users
FOR EACH ROW
BEGIN
    IF NEW.last_login_at > OLD.last_login_at THEN
        SET NEW.login_count = OLD.login_count + 1;
    END IF;
END$$

DELIMITER ;

SET FOREIGN_KEY_CHECKS = 1;

-- 初始化完成
SELECT '数据库初始化完成！' as message;

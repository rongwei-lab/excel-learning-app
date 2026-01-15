-- Excel 函数学习系统 - 种子数据（优化版）
-- 版本: 2.0
-- 更新日期: 2026-01-14

SET NAMES utf8mb4;
USE excel_functions;

-- ============================================
-- 1. 插入测试用户数据
-- ============================================

-- 管理员账号：admin / Admin@123
-- 测试用户：testuser / Test@123
-- 演示用户：demo / Demo@123
INSERT INTO users (username, password_hash, email, role, status) VALUES
('admin', '$2b$10$YourHashedPasswordHere1', 'admin@example.com', 'admin', 'active'),
('testuser', '$2b$10$YourHashedPasswordHere2', 'test@example.com', 'user', 'active'),
('demo', '$2b$10$YourHashedPasswordHere3', 'demo@example.com', 'user', 'active');

-- ============================================
-- 2. 插入函数数据
-- ============================================

-- 1. SUM 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('SUM', '求和', '数学函数', '初级', '=SUM(number1, [number2], ...)', '对一组数值求和，是最常用的 Excel 函数之一。', '可以包含数字、单元格引用、区域、数组或这些的组合。空单元格和文本会被忽略。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(1, 'number1', '第一个要相加的数字或单元格区域', FALSE, 1),
(1, 'number2', '其他要相加的数字或单元格区域，最多可以有 255 个参数', TRUE, 2);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(1, '简单求和', '=SUM(A1:A5)', '{"A1": 10, "A2": 20, "A3": 30, "A4": 40, "A5": 50}', '150', '对 A1 到 A5 单元格的数值求和', 1),
(1, '多区域求和', '=SUM(A1:A3, C1:C3)', '{"A1": 10, "A2": 20, "A3": 30, "C1": 5, "C2": 15, "C3": 25}', '105', '同时对多个不连续的区域求和', 2),
(1, '混合参数求和', '=SUM(A1:A3, 100)', '{"A1": 10, "A2": 20, "A3": 30}', '160', '可以混合使用区域引用和常量', 3);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(1, '计算 A1 到 A10 的总和', '{"A1": 5, "A2": 10, "A3": 15, "A4": 20, "A5": 25, "A6": 30, "A7": 35, "A8": 40, "A9": 45, "A10": 50}', '=SUM(A1:A10)', '初级', '使用 SUM 函数和区域引用 A1:A10'),
(1, '计算 B1:B5 和 D1:D5 的总和', '{"B1": 100, "B2": 200, "B3": 300, "B4": 400, "B5": 500, "D1": 50, "D2": 60, "D3": 70, "D4": 80, "D5": 90}', '=SUM(B1:B5, D1:D5)', '中级', '使用逗号分隔多个区域');

-- 2. AVERAGE 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('AVERAGE', '平均值', '数学函数', '初级', '=AVERAGE(number1, [number2], ...)', '计算一组数值的算术平均值。', '会忽略空单元格和文本，但会将包含 0 的单元格计算在内。如果需要包含文本和逻辑值，使用 AVERAGEA。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(2, 'number1', '第一个要计算平均值的数字或单元格区域', FALSE, 1),
(2, 'number2', '其他要计算平均值的数字或单元格区域', TRUE, 2);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(2, '计算平均分', '=AVERAGE(B2:B6)', '{"B2": 85, "B3": 90, "B4": 78, "B5": 92, "B6": 88}', '86.6', '计算学生成绩的平均值', 1),
(2, '忽略空单元格', '=AVERAGE(A1:A5)', '{"A1": 10, "A2": 20, "A3": "", "A4": 30, "A5": 40}', '25', '空单元格不参与计算，平均值为 (10+20+30+40)/4', 2);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(2, '计算 B1 到 B5 的平均值', '{"B1": 100, "B2": 200, "B3": 300, "B4": 400, "B5": 500}', '=AVERAGE(B1:B5)', '初级', '使用 AVERAGE 函数'),
(2, '计算 C1:C8 的平均值（包含空单元格）', '{"C1": 80, "C2": 90, "C3": "", "C4": 85, "C5": 95, "C6": "", "C7": 88, "C8": 92}', '=AVERAGE(C1:C8)', '中级', 'AVERAGE 会自动忽略空单元格');

-- 3. VLOOKUP 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('VLOOKUP', '垂直查找', '查找与引用函数', '中级', '=VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup])', '在表格的首列中查找值，然后返回该行中指定列的值。V 代表 Vertical（垂直）。', '查找值必须在查找区域的第一列。默认为近似匹配，精确匹配需设置最后一个参数为 FALSE 或 0。如果查找值在首列左侧，应使用 INDEX+MATCH 组合。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(3, 'lookup_value', '要查找的值', FALSE, 1),
(3, 'table_array', '要在其中查找值的数据表（至少2列）', FALSE, 2),
(3, 'col_index_num', '要返回的值所在的列号（从 1 开始）', FALSE, 3),
(3, 'range_lookup', 'TRUE（近似匹配）或 FALSE（精确匹配），默认为 TRUE', TRUE, 4);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(3, '查找员工工资', '=VLOOKUP("张三", A2:C6, 3, FALSE)', '{"A2": "张三", "B2": "销售部", "C2": 8000, "A3": "李四", "B3": "技术部", "C3": 12000}', '8000', '在员工表中精确查找张三的工资（第3列）', 1),
(3, '查找产品价格', '=VLOOKUP("苹果", A1:B10, 2, 0)', '{"A1": "苹果", "B1": 5.5, "A2": "香蕉", "B2": 3.2}', '5.5', '使用 0 代替 FALSE 进行精确匹配', 2);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(3, '在 A1:B5 中查找"苹果"的价格（第2列）', '{"A1": "苹果", "B1": 5, "A2": "香蕉", "B2": 3, "A3": "橙子", "B3": 4}', '=VLOOKUP("苹果", A1:B5, 2, FALSE)', '中级', '使用精确匹配模式（FALSE 或 0）'),
(3, '在 A1:C10 中查找"李四"的部门（第2列）', '{"A1": "张三", "B1": "销售部", "C1": 8000, "A2": "李四", "B2": "技术部", "C2": 10000}', '=VLOOKUP("李四", A1:C10, 2, 0)', '中级', '第4个参数可以用 0 代替 FALSE');

-- 4. IF 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('IF', '条件判断', '逻辑函数', '初级', '=IF(logical_test, value_if_true, [value_if_false])', '根据条件判断返回不同的值。是最常用的逻辑函数。', '可以嵌套使用，但建议不超过 7 层。对于多条件判断，建议使用 IFS 函数（Excel 2016+）。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(4, 'logical_test', '要测试的条件（结果为 TRUE 或 FALSE）', FALSE, 1),
(4, 'value_if_true', '条件为 TRUE 时返回的值', FALSE, 2),
(4, 'value_if_false', '条件为 FALSE 时返回的值（默认为 FALSE）', TRUE, 3);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(4, '判断及格', '=IF(A1>=60, "及格", "不及格")', '{"A1": 75}', '及格', '判断成绩是否及格（>=60）', 1),
(4, '嵌套 IF 判断等级', '=IF(A1>=90, "优秀", IF(A1>=60, "及格", "不及格"))', '{"A1": 85}', '及格', '使用嵌套 IF 判断多个等级', 2),
(4, '判断奇偶数', '=IF(MOD(A1,2)=0, "偶数", "奇数")', '{"A1": 7}', '奇数', '结合 MOD 函数判断奇偶数', 3);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(4, '如果 A1 大于 100，返回"超标"，否则返回"正常"', '{"A1": 120}', '=IF(A1>100, "超标", "正常")', '初级', '使用 IF 函数进行条件判断'),
(4, '如果 B1>=90 返回"优秀"，否则如果 B1>=60 返回"及格"，否则返回"不及格"', '{"B1": 75}', '=IF(B1>=90, "优秀", IF(B1>=60, "及格", "不及格"))', '中级', '使用嵌套 IF 实现多条件判断');

-- 5. SUMIF 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('SUMIF', '条件求和', '数学函数', '中级', '=SUMIF(range, criteria, [sum_range])', '对满足条件的单元格求和。', '如果省略 sum_range，则对 range 中满足条件的单元格求和。条件可以使用通配符 * 和 ?。多条件求和使用 SUMIFS。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(5, 'range', '要评估条件的单元格区域', FALSE, 1),
(5, 'criteria', '求和的条件（数字、表达式、文本或单元格引用）', FALSE, 2),
(5, 'sum_range', '要求和的实际单元格区域（如果省略则对 range 求和）', TRUE, 3);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(5, '统计大于 60 分的总分', '=SUMIF(A1:A5, ">60")', '{"A1": 85, "A2": 55, "A3": 70, "A4": 45, "A5": 90}', '245', '只对大于 60 的成绩求和（85+70+90）', 1),
(5, '按部门统计销售额', '=SUMIF(A1:A5, "销售部", B1:B5)', '{"A1": "销售部", "B1": 10000, "A2": "技术部", "B2": 5000, "A3": "销售部", "B3": 8000}', '18000', '统计销售部的总销售额', 2);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(5, '计算 A1:A10 中大于等于 50 的数值之和', '{"A1": 30, "A2": 60, "A3": 45, "A4": 70, "A5": 55, "A6": 40, "A7": 80, "A8": 35, "A9": 65, "A10": 50}', '=SUMIF(A1:A10, ">=50")', '中级', '使用 SUMIF 函数和比较运算符 >='),
(5, '统计 A1:A8 中"销售部"对应的 B1:B8 金额总和', '{"A1": "销售部", "B1": 5000, "A2": "技术部", "B2": 8000, "A3": "销售部", "B3": 6000}', '=SUMIF(A1:A8, "销售部", B1:B8)', '中级', '使用三个参数：条件区域、条件、求和区域');

-- 6. COUNTIF 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('COUNTIF', '条件计数', '统计函数', '中级', '=COUNTIF(range, criteria)', '计算区域中满足给定条件的单元格数量。', '条件可以是数字、表达式、单元格引用或文本。支持通配符 *（任意字符）和 ?（单个字符）。多条件计数使用 COUNTIFS。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(6, 'range', '要计数的单元格区域', FALSE, 1),
(6, 'criteria', '计数的条件', FALSE, 2);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(6, '统计及格人数', '=COUNTIF(A1:A10, ">=60")', '{"A1": 85, "A2": 55, "A3": 70, "A4": 45, "A5": 90, "A6": 60, "A7": 75, "A8": 50, "A9": 80, "A10": 65}', '7', '统计成绩大于等于 60 的人数', 1),
(6, '统计特定文本', '=COUNTIF(B1:B10, "是")', '{"B1": "是", "B2": "否", "B3": "是"}', '2', '统计等于"是"的单元格数量', 2),
(6, '使用通配符', '=COUNTIF(A1:A5, "张*")', '{"A1": "张三", "A2": "李四", "A3": "张伟"}', '2', '统计姓张的人数（* 代表任意字符）', 3);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(6, '统计 B1:B8 中等于"是"的单元格数量', '{"B1": "是", "B2": "否", "B3": "是", "B4": "是", "B5": "否", "B6": "是", "B7": "否", "B8": "是"}', '=COUNTIF(B1:B8, "是")', '中级', '使用 COUNTIF 函数统计文本'),
(6, '统计 C1:C10 中大于 80 的数量', '{"C1": 75, "C2": 85, "C3": 90, "C4": 70, "C5": 95, "C6": 80, "C7": 88, "C8": 72, "C9": 92, "C10": 78}', '=COUNTIF(C1:C10, ">80")', '中级', '使用比较运算符 >');

-- 7. LEFT 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('LEFT', '左侧文本提取', '文本函数', '初级', '=LEFT(text, [num_chars])', '从文本字符串的第一个字符开始返回指定个数的字符。', '如果省略 num_chars，则默认为 1。对应的还有 RIGHT（右侧提取）和 MID（中间提取）函数。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(7, 'text', '包含要提取字符的文本字符串', FALSE, 1),
(7, 'num_chars', '要提取的字符数（默认为 1）', TRUE, 2);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(7, '提取姓氏', '=LEFT(A1, 1)', '{"A1": "张三"}', '张', '提取姓名的第一个字符', 1),
(7, '提取区号', '=LEFT(B1, 3)', '{"B1": "010-12345678"}', '010', '提取电话号码的前3位区号', 2);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(7, '从 A1 单元格中提取前 3 个字符', '{"A1": "Hello World"}', '=LEFT(A1, 3)', '初级', '使用 LEFT 函数，第二个参数为 3'),
(7, '从 B1 中提取第一个字符', '{"B1": "Excel"}', '=LEFT(B1, 1)', '初级', '提取1个字符，也可以省略第二个参数');

-- 8. CONCATENATE 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('CONCATENATE', '文本连接', '文本函数', '初级', '=CONCATENATE(text1, [text2], ...)', '将多个文本字符串合并成一个文本字符串。', '在 Excel 2016+ 中可以使用 & 运算符或 CONCAT 函数替代。CONCAT 可以接受区域引用，而 CONCATENATE 只能逐个引用。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(8, 'text1', '第一个要连接的文本项', FALSE, 1),
(8, 'text2', '其他要连接的文本项（最多 255 个）', TRUE, 2);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(8, '合并姓名', '=CONCATENATE(A1, B1)', '{"A1": "张", "B1": "三"}', '张三', '将姓和名合并', 1),
(8, '添加分隔符', '=CONCATENATE(A1, " ", B1)', '{"A1": "Hello", "B1": "World"}', 'Hello World', '在两个文本之间添加空格', 2),
(8, '组合地址', '=CONCATENATE(A1, "省", B1, "市", C1, "区")', '{"A1": "广东", "B1": "深圳", "C1": "南山"}', '广东省深圳市南山区', '连接多个文本和常量', 3);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(8, '将 A1 和 B1 用空格连接', '{"A1": "Hello", "B1": "World"}', '=CONCATENATE(A1, " ", B1)', '初级', '在两个文本之间添加空格作为第二个参数'),
(8, '将 A1、B1、C1 连接成完整地址（格式：XX省XX市XX区）', '{"A1": "北京", "B1": "海淀", "C1": "中关村"}', '=CONCATENATE(A1, "省", B1, "市", C1, "区")', '中级', '使用多个参数，包含文本常量');

-- 9. TODAY 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('TODAY', '当前日期', '日期函数', '初级', '=TODAY()', '返回当前日期的序列号（不包含时间）。', '不需要参数。每次工作表重新计算时都会更新。如果需要包含时间，使用 NOW() 函数。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(9, '无参数', '此函数不需要任何参数', TRUE, 1);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(9, '获取当前日期', '=TODAY()', '{}', '2026-01-14', '返回今天的日期', 1),
(9, '计算距离今天的天数', '=TODAY()-A1', '{"A1": "2026-01-01"}', '13', '计算从某个日期到今天经过的天数', 2);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(9, '在 A1 中显示今天的日期', '{}', '=TODAY()', '初级', '使用 TODAY 函数，不需要参数，括号也不能省略');

-- 10. MAX 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('MAX', '最大值', '数学函数', '初级', '=MAX(number1, [number2], ...)', '返回一组数值中的最大值。', '会忽略逻辑值和文本。如果参数中没有数字，返回 0。如果需要包含逻辑值和文本，使用 MAXA。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(10, 'number1', '第一个要查找最大值的数字或单元格区域', FALSE, 1),
(10, 'number2', '其他要查找最大值的数字或单元格区域（最多 255 个）', TRUE, 2);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(10, '找出最高分', '=MAX(A1:A5)', '{"A1": 85, "A2": 92, "A3": 78, "A4": 95, "A5": 88}', '95', '返回成绩中的最高分', 1),
(10, '多区域最大值', '=MAX(A1:A3, C1:C3)', '{"A1": 10, "A2": 20, "A3": 30, "C1": 50, "C2": 40, "C3": 35}', '50', '在多个区域中查找最大值', 2);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(10, '找出 C1:C10 中的最大值', '{"C1": 45, "C2": 78, "C3": 23, "C4": 90, "C5": 67, "C6": 34, "C7": 89, "C8": 56, "C9": 72, "C10": 81}', '=MAX(C1:C10)', '初级', '使用 MAX 函数');

-- 11. MIN 函数
INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES
('MIN', '最小值', '数学函数', '初级', '=MIN(number1, [number2], ...)', '返回一组数值中的最小值。', '会忽略逻辑值和文本。如果参数中没有数字，返回 0。如果需要包含逻辑值和文本，使用 MINA。');

INSERT INTO function_parameters (function_id, param_name, param_description, is_optional, param_order) VALUES
(11, 'number1', '第一个要查找最小值的数字或单元格区域', FALSE, 1),
(11, 'number2', '其他要查找最小值的数字或单元格区域（最多 255 个）', TRUE, 2);

INSERT INTO function_examples (function_id, example_title, example_formula, example_data, example_result, explanation, example_order) VALUES
(11, '找出最低分', '=MIN(A1:A5)', '{"A1": 85, "A2": 92, "A3": 78, "A4": 95, "A5": 88}', '78', '返回成绩中的最低分', 1),
(11, '找出最低价格', '=MIN(B1:B10)', '{"B1": 25.5, "B2": 18.9, "B3": 32.0, "B4": 15.8}', '15.8', '在价格列表中找出最低价', 2);

INSERT INTO practice_questions (function_id, question, question_data, correct_answer, difficulty, hints) VALUES
(11, '找出 C1:C10 中的最小值', '{"C1": 45, "C2": 78, "C3": 23, "C4": 90, "C5": 67, "C6": 34, "C7": 89, "C8": 56, "C9": 72, "C10": 81}', '=MIN(C1:C10)', '初级', '使用 MIN 函数');

-- ============================================
-- 3. 插入测试练习记录
-- ============================================

-- 为测试用户添加一些练习记录
INSERT INTO user_practice_records (user_id, question_id, user_answer, is_correct, time_spent) VALUES
-- testuser 的练习记录
(2, 1, '=SUM(A1:A10)', TRUE, 45),
(2, 2, '=SUM(B1:B5,D1:D5)', TRUE, 68),
(2, 3, '=AVERAGE(B1:B5)', TRUE, 52),
(2, 5, '=VLOOKUP("苹果",A1:B5,2,FALSE)', TRUE, 120),
(2, 7, '=IF(A1>100,"超标","正常")', TRUE, 38),
(2, 9, '=SUMIF(A1:A10,">=50")', FALSE, 95),
(2, 11, '=COUNTIF(B1:B8,"是")', TRUE, 55),

-- demo 用户的练习记录
(3, 1, '=SUM(A1:A10)', TRUE, 50),
(3, 3, '=AVERAGE(B1:B5)', FALSE, 60),
(3, 7, '=IF(A1>100,"超标","正常")', TRUE, 42),
(3, 13, '=LEFT(A1,3)', TRUE, 35),
(3, 15, '=CONCATENATE(A1," ",B1)', TRUE, 48);

-- 数据插入完成
SELECT '种子数据插入完成！' as message;
SELECT COUNT(*) as '函数数量' FROM functions;
SELECT COUNT(*) as '示例数量' FROM function_examples;
SELECT COUNT(*) as '练习题数量' FROM practice_questions;
SELECT COUNT(*) as '用户数量' FROM users;
SELECT COUNT(*) as '练习记录数量' FROM user_practice_records;

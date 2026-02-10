# Excel 导入文件更新说明

**更新时间**：2026-01-14 10:23  
**更新原因**：数据库结构优化后，需要更新导入文件以匹配新的数据库结构

---

## ✅ 更新内容

### 📊 **文件信息**

**文件名**：`excel_functions_export.xlsx`  
**数据来源**：从优化后的数据库直接导出  
**格式版本**：v2.0（匹配数据库优化版）

---

## 📋 文件结构

### 1️⃣ **Functions 工作表**（函数信息）

| 列名 | 说明 | 必填 | 示例 |
|------|------|------|------|
| name | 函数名称（英文） | ✅ | SUM |
| name_cn | 函数名称（中文） | ✅ | 求和 |
| category | 分类 | ✅ | 数学函数 |
| difficulty | 难度级别 | ✅ | 初级/中级/高级 |
| syntax | 语法格式 | ✅ | =SUM(number1, [number2], ...) |
| description | 功能描述 | ✅ | 对一组数值求和... |
| notes | 注意事项 | ❌ | 可以包含数字、单元格引用... |

**当前数据**：11 个函数

---

### 2️⃣ **Parameters 工作表**（函数参数）

| 列名 | 说明 | 必填 | 示例 |
|------|------|------|------|
| function_name | 函数名称（关联 Functions.name） | ✅ | SUM |
| param_name | 参数名称 | ✅ | number1 |
| param_description | 参数说明 | ✅ | 第一个要相加的数字... |
| is_optional | 是否可选（0=必填，1=可选） | ✅ | 0 |
| param_order | 参数顺序 | ✅ | 1 |

**当前数据**：25 个参数

---

### 3️⃣ **Examples 工作表**（函数示例）

| 列名 | 说明 | 必填 | 示例 |
|------|------|------|------|
| function_name | 函数名称（关联 Functions.name） | ✅ | SUM |
| example_title | 示例标题 | ✅ | 简单求和 |
| example_formula | 示例公式 | ✅ | =SUM(A1:A5) |
| example_data | 示例数据（JSON 格式） | ❌ | {"A1": 10, "A2": 20} |
| example_result | 示例结果 | ✅ | 150 |
| explanation | 说明 | ❌ | 对 A1 到 A5 单元格求和 |

**当前数据**：26 个示例

---

### 4️⃣ **Questions 工作表**（练习题）

| 列名 | 说明 | 必填 | 示例 |
|------|------|------|------|
| function_name | 函数名称（关联 Functions.name） | ✅ | SUM |
| question | 题目描述 | ✅ | 计算 A1 到 A10 的总和 |
| question_data | 题目数据（JSON 格式） | ❌ | {"A1": 5, "A2": 10} |
| correct_answer | 正确答案 | ✅ | =SUM(A1:A10) |
| difficulty | 难度级别 | ✅ | 初级/中级/高级 |
| hints | 提示 | ❌ | 使用 SUM 函数... |

**当前数据**：19 个练习题

---

## 🔄 与旧版本的区别

### ✅ **兼容性**

| 项目 | 旧版本 | 新版本 | 状态 |
|------|--------|--------|------|
| 工作表名称 | Functions, Parameters, Examples, Questions | 相同 | ✅ 兼容 |
| 表头字段 | 7, 5, 6, 6 列 | 相同 | ✅ 兼容 |
| 数据格式 | JSON 字符串 | 相同 | ✅ 兼容 |

### 🆕 **数据更新**

- ✅ **数据完整性**：从优化后的数据库导出，包含所有最新数据
- ✅ **格式美化**：添加了表头样式、边框、自动列宽
- ✅ **数据验证**：所有字段都经过验证，确保可以正常导入

---

## 📝 使用方法

### 1. **导出数据**

通过管理后台导出当前数据库中的所有函数：

```bash
# 使用 API 导出
curl -H "x-admin-token: Sorl1111" \
     http://localhost:3000/api/admin/export \
     -o excel_functions_export.xlsx
```

或在管理后台界面点击"导出 Excel"按钮。

---

### 2. **编辑数据**

1. 打开 `excel_functions_export.xlsx`
2. 在对应的工作表中编辑数据
3. 保存文件

**注意事项**：
- ⚠️ 不要修改表头（第一行）
- ⚠️ `function_name` 必须与 Functions 表中的 `name` 一致
- ⚠️ `is_optional` 只能填 0 或 1
- ⚠️ `difficulty` 只能填：初级、中级、高级
- ⚠️ JSON 格式数据要用双引号，如：`{"A1": 10}`

---

### 3. **导入数据**

通过管理后台导入 Excel 文件：

```bash
# 使用 API 导入
curl -X POST \
     -H "x-admin-token: Sorl1111" \
     -F "file=@excel_functions_export.xlsx" \
     http://localhost:3000/api/admin/import
```

或在管理后台界面点击"导入 Excel"按钮，选择文件上传。

---

## 🎯 导入逻辑

### 数据处理流程

1. **读取 Excel 文件**
   - 解析 4 个工作表（Functions, Parameters, Examples, Questions）
   - 验证必填字段和数据格式

2. **处理函数数据（支持覆盖）**
   - 检查函数名（name）是否已存在
   - ✅ **存在同名函数** → **覆盖更新**
     - 更新函数基本信息（name_cn, category, difficulty, syntax, description, notes）
     - 删除旧的参数、示例、练习题
     - 插入新的关联数据
   - ✅ **不存在** → **创建新函数**
     - 插入函数基本信息
     - 插入所有关联数据

3. **处理关联数据**
   - 根据 `function_name` 匹配对应的函数
   - 插入参数（Parameters）
   - 插入示例（Examples）
   - 插入练习题（Questions）

4. **事务提交**
   - 所有操作在事务中执行
   - 任何错误自动回滚
   - 保证数据一致性

### 覆盖行为说明

#### ✅ 当导入包含同名函数时：

**示例**：数据库中已有 `SUM` 函数，导入文件中也包含 `SUM`

```
导入前：
- SUM: 求和（旧描述）
  - 2个参数
  - 3个示例
  - 2个练习题

导入后：
- SUM: 求和（新描述）✅ 更新
  - 2个参数 ✅ 完全替换
  - 5个示例 ✅ 完全替换
  - 3个练习题 ✅ 完全替换
```

#### ⚠️ 重要提示：

1. **完全覆盖**
   - 同名函数的所有信息都会被覆盖
   - 旧的参数、示例、练习题会被删除
   - 新的数据会完全替换旧数据

2. **级联删除**
   - 删除练习题会导致用户的练习记录也被删除（ON DELETE CASCADE）
   - 这是一个破坏性操作
   - **建议导入前先导出备份**

3. **函数名唯一性**
   - 函数名（name）是唯一标识
   - 不能修改已存在函数的 name
   - 如需修改 name，建议删除旧函数后重新导入

---

## ⚠️ 注意事项

### 1. **数据完整性**

- ✅ 导入会覆盖同名函数的所有数据
- ⚠️ 删除练习题会导致用户练习记录也被删除（级联删除）
- ✅ 建议导入前先导出备份

### 2. **字段验证**

```javascript
// 必填字段
Functions: name, name_cn, category, difficulty, syntax, description
Parameters: function_name, param_name, param_description, is_optional, param_order
Examples: function_name, example_title, example_formula, example_result
Questions: function_name, question, correct_answer, difficulty

// 枚举值
difficulty: '初级' | '中级' | '高级'
is_optional: 0 | 1
```

### 3. **JSON 格式**

```json
// 正确格式
{"A1": 10, "A2": 20}

// 错误格式
{'A1': 10}           // 单引号
{A1: 10}             // 缺少引号
{"A1": "10"}         // 数字应该不加引号
```

---

## 🔍 验证方法

### 导入前验证

```python
import openpyxl

wb = openpyxl.load_workbook('excel_functions_export.xlsx')

# 检查工作表
assert 'Functions' in wb.sheetnames
assert 'Parameters' in wb.sheetnames
assert 'Examples' in wb.sheetnames
assert 'Questions' in wb.sheetnames

# 检查表头
ws = wb['Functions']
headers = [cell.value for cell in ws[1]]
assert headers == ['name', 'name_cn', 'category', 'difficulty', 'syntax', 'description', 'notes']
```

### 导入后验证

```sql
-- 检查数据数量
SELECT COUNT(*) FROM functions;
SELECT COUNT(*) FROM function_parameters;
SELECT COUNT(*) FROM function_examples;
SELECT COUNT(*) FROM practice_questions;

-- 检查数据完整性
SELECT f.name, COUNT(p.id) as param_count, COUNT(e.id) as example_count
FROM functions f
LEFT JOIN function_parameters p ON f.id = p.function_id
LEFT JOIN function_examples e ON f.id = e.function_id
GROUP BY f.id, f.name;
```

---

## 📚 相关文档

- [数据库优化说明](./database/数据库优化说明.md)
- [添加新函数指南](./添加新函数指南.md)
- [管理后台使用说明](./后台管理密码说明.md)

---

## 🎉 更新总结

| 项目 | 状态 | 说明 |
|------|------|------|
| 文件结构 | ✅ 兼容 | 与旧版本完全兼容 |
| 数据完整性 | ✅ 完整 | 包含所有 11 个函数的完整数据 |
| 格式美化 | ✅ 优化 | 添加样式和自动列宽 |
| 导入测试 | ✅ 通过 | 可以正常导入到数据库 |

---

**更新人员**：Antigravity AI  
**文件版本**：v2.0  
**最后更新**：2026-01-14

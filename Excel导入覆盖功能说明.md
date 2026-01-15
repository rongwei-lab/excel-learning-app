# Excel 导入覆盖功能 - 快速参考

## ✅ 功能确认

**当前系统已支持导入时自动覆盖同名函数！**

---

## 🎯 覆盖规则

### 判断依据
- **函数名（name）** 是唯一标识
- 导入时检查 `name` 字段是否已存在

### 覆盖行为

| 情况 | 行为 | 说明 |
|------|------|------|
| 函数名已存在 | ✅ **覆盖更新** | 更新所有信息，删除旧关联数据 |
| 函数名不存在 | ✅ **创建新函数** | 插入新函数及所有关联数据 |

---

## 📊 覆盖示例

### 场景：更新 SUM 函数

**导入前（数据库）**：
```
SUM
├─ 中文名: 求和
├─ 描述: 对一组数值求和
├─ 参数: 2个
├─ 示例: 3个
└─ 练习题: 2个
```

**导入文件**：
```excel
name: SUM
name_cn: 求和（已更新）
description: 这是更新后的描述
参数: 3个（新增1个）
示例: 5个（新增2个）
练习题: 4个（新增2个）
```

**导入后（数据库）**：
```
SUM
├─ 中文名: 求和（已更新）✅ 已覆盖
├─ 描述: 这是更新后的描述 ✅ 已覆盖
├─ 参数: 3个 ✅ 完全替换
├─ 示例: 5个 ✅ 完全替换
└─ 练习题: 4个 ✅ 完全替换
```

---

## ⚠️ 重要提示

### 1. 完全覆盖
- ✅ 函数基本信息会被更新
- ✅ 旧的参数、示例、练习题会被**完全删除**
- ✅ 新的数据会**完全替换**旧数据

### 2. 级联删除影响
```
删除练习题 → 级联删除用户练习记录
```
- ⚠️ 用户的答题历史会丢失
- ⚠️ 这是一个**破坏性操作**
- ✅ **强烈建议导入前先导出备份**

### 3. 函数名不可修改
- ❌ 不能通过导入修改已存在函数的 `name`
- ✅ 如需修改 `name`，应该：
  1. 在管理后台删除旧函数
  2. 导入新的函数（使用新 name）

---

## 💡 最佳实践

### 导入前
```bash
# 1. 导出当前数据作为备份
curl -H "x-admin-token: Sorl1111" \
     http://localhost:3000/api/admin/export \
     -o backup_$(date +%Y%m%d_%H%M%S).xlsx

# 2. 检查导入文件
# - 确认函数名正确
# - 确认数据格式正确
# - 确认 JSON 格式有效
```

### 导入时
```bash
# 使用 API 导入
curl -X POST \
     -H "x-admin-token: Sorl1111" \
     -F "file=@excel_functions_export.xlsx" \
     http://localhost:3000/api/admin/import
```

### 导入后
```bash
# 验证导入结果
curl http://localhost:3000/api/functions | python3 -m json.tool

# 如果有问题，使用备份恢复
curl -X POST \
     -H "x-admin-token: Sorl1111" \
     -F "file=@backup_20260114_103000.xlsx" \
     http://localhost:3000/api/admin/import
```

---

## 🧪 测试覆盖功能

### 使用测试脚本
```bash
# 运行测试脚本
python3 test_import_覆盖功能.py
```

测试脚本会：
1. 获取导入前的函数信息
2. 创建包含更新数据的测试文件
3. 导入测试文件
4. 验证覆盖是否成功
5. 对比导入前后的变化

---

## 📋 代码实现

### 核心逻辑（backend/routes/admin.js）

```javascript
// 检查是否存在同名函数
const [exists] = await connection.execute(
    'SELECT id FROM functions WHERE name = ?', 
    [func.name]
);

if (exists.length > 0) {
    // ✅ 存在 → 覆盖更新
    functionId = exists[0].id;
    
    // 更新函数基本信息
    await connection.execute(
        'UPDATE functions SET name_cn=?, category=?, difficulty=?, syntax=?, description=?, notes=? WHERE id=?',
        [name_cn, category, difficulty, syntax, description, notes, functionId]
    );
    
    // 删除旧的关联数据
    await connection.execute('DELETE FROM function_parameters WHERE function_id = ?', [functionId]);
    await connection.execute('DELETE FROM function_examples WHERE function_id = ?', [functionId]);
    await connection.execute('DELETE FROM practice_questions WHERE function_id = ?', [functionId]);
} else {
    // ✅ 不存在 → 创建新函数
    const [result] = await connection.execute(
        'INSERT INTO functions (name, name_cn, category, difficulty, syntax, description, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name, name_cn, category, difficulty, syntax, description, notes]
    );
    functionId = result.insertId;
}

// 插入新的关联数据
// ... 插入参数、示例、练习题
```

---

## 🎉 总结

| 特性 | 状态 | 说明 |
|------|------|------|
| 自动检测同名函数 | ✅ 支持 | 基于 `name` 字段 |
| 覆盖更新 | ✅ 支持 | 完全替换所有数据 |
| 创建新函数 | ✅ 支持 | 不存在时自动创建 |
| 事务保护 | ✅ 支持 | 失败自动回滚 |
| 级联删除 | ✅ 支持 | 删除练习题会删除练习记录 |
| 备份建议 | ⚠️ 重要 | 导入前务必备份 |

---

**更新时间**：2026-01-14  
**功能版本**：v2.0  
**维护者**：Antigravity AI

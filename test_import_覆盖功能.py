#!/usr/bin/env python3
"""
Excel 导入覆盖功能测试脚本
测试导入同名函数时是否正确覆盖
"""

import openpyxl
import requests
import json
from datetime import datetime

# 配置
API_BASE = "http://localhost:3000/api"
ADMIN_TOKEN = "Sorl1111"
TEST_FILE = "test_import_覆盖测试.xlsx"

def create_test_excel():
    """创建测试用的 Excel 文件"""
    wb = openpyxl.Workbook()
    wb.remove(wb.active)
    
    # Functions 工作表 - 包含一个已存在的函数（SUM）和一个新函数
    ws_func = wb.create_sheet("Functions")
    ws_func.append(['name', 'name_cn', 'category', 'difficulty', 'syntax', 'description', 'notes'])
    ws_func.append([
        'SUM', 
        '求和（已更新）', 
        '数学函数', 
        '初级', 
        '=SUM(number1, [number2], ...)', 
        '这是更新后的描述：对一组数值求和。', 
        '更新后的备注：测试覆盖功能。'
    ])
    ws_func.append([
        'TEST_FUNCTION', 
        '测试函数', 
        '测试分类', 
        '中级', 
        '=TEST()', 
        '这是一个测试函数', 
        '用于测试导入功能'
    ])
    
    # Parameters 工作表
    ws_param = wb.create_sheet("Parameters")
    ws_param.append(['function_name', 'param_name', 'param_description', 'is_optional', 'param_order'])
    ws_param.append(['SUM', 'number1', '更新后的参数1描述', 0, 1])
    ws_param.append(['SUM', 'number2', '更新后的参数2描述', 1, 2])
    ws_param.append(['TEST_FUNCTION', 'param1', '测试参数', 0, 1])
    
    # Examples 工作表
    ws_ex = wb.create_sheet("Examples")
    ws_ex.append(['function_name', 'example_title', 'example_formula', 'example_data', 'example_result', 'explanation'])
    ws_ex.append(['SUM', '更新后的示例', '=SUM(A1:A3)', '{"A1": 1, "A2": 2, "A3": 3}', '6', '更新后的说明'])
    ws_ex.append(['TEST_FUNCTION', '测试示例', '=TEST()', '{}', '测试结果', '测试说明'])
    
    # Questions 工作表
    ws_q = wb.create_sheet("Questions")
    ws_q.append(['function_name', 'question', 'question_data', 'correct_answer', 'difficulty', 'hints'])
    ws_q.append(['SUM', '更新后的题目', '{}', '=SUM(A1:A5)', '初级', '更新后的提示'])
    ws_q.append(['TEST_FUNCTION', '测试题目', '{}', '=TEST()', '中级', '测试提示'])
    
    wb.save(TEST_FILE)
    print(f"✅ 测试文件已创建: {TEST_FILE}")

def get_function_info(function_name):
    """获取函数信息"""
    try:
        response = requests.get(f"{API_BASE}/functions")
        if response.status_code == 200:
            data = response.json()
            for func in data.get('data', []):
                if func['name'] == function_name:
                    return func
        return None
    except Exception as e:
        print(f"❌ 获取函数信息失败: {e}")
        return None

def import_excel():
    """导入 Excel 文件"""
    try:
        with open(TEST_FILE, 'rb') as f:
            files = {'file': (TEST_FILE, f, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}
            headers = {'x-admin-token': ADMIN_TOKEN}
            response = requests.post(f"{API_BASE}/admin/import", files=files, headers=headers)
            
            if response.status_code == 200:
                result = response.json()
                print(f"✅ 导入成功: {result.get('message')}")
                return True
            else:
                print(f"❌ 导入失败: {response.text}")
                return False
    except Exception as e:
        print(f"❌ 导入异常: {e}")
        return False

def main():
    print("=" * 70)
    print("📊 Excel 导入覆盖功能测试")
    print("=" * 70)
    print()
    
    # 1. 获取导入前的 SUM 函数信息
    print("1️⃣  获取导入前的 SUM 函数信息...")
    before = get_function_info('SUM')
    if before:
        print(f"   ├─ 中文名: {before.get('name_cn')}")
        print(f"   ├─ 描述: {before.get('description')[:30]}...")
        print(f"   └─ 备注: {before.get('notes', '')[:30]}...")
    else:
        print("   ⚠️  未找到 SUM 函数")
    print()
    
    # 2. 创建测试文件
    print("2️⃣  创建测试 Excel 文件...")
    create_test_excel()
    print()
    
    # 3. 导入文件
    print("3️⃣  导入 Excel 文件...")
    if not import_excel():
        print("❌ 测试失败：导入失败")
        return
    print()
    
    # 4. 获取导入后的 SUM 函数信息
    print("4️⃣  获取导入后的 SUM 函数信息...")
    after = get_function_info('SUM')
    if after:
        print(f"   ├─ 中文名: {after.get('name_cn')}")
        print(f"   ├─ 描述: {after.get('description')[:50]}...")
        print(f"   └─ 备注: {after.get('notes', '')[:50]}...")
    else:
        print("   ❌ 未找到 SUM 函数")
    print()
    
    # 5. 检查新函数
    print("5️⃣  检查新增的 TEST_FUNCTION...")
    test_func = get_function_info('TEST_FUNCTION')
    if test_func:
        print(f"   ✅ 新函数已添加")
        print(f"   ├─ 中文名: {test_func.get('name_cn')}")
        print(f"   └─ 分类: {test_func.get('category')}")
    else:
        print("   ❌ 未找到 TEST_FUNCTION")
    print()
    
    # 6. 对比结果
    print("=" * 70)
    print("📊 测试结果对比")
    print("=" * 70)
    print()
    
    if before and after:
        print("SUM 函数变化：")
        print(f"   中文名: {before.get('name_cn')} → {after.get('name_cn')}")
        
        if before.get('name_cn') != after.get('name_cn'):
            print("   ✅ 覆盖成功：中文名已更新")
        else:
            print("   ⚠️  中文名未变化")
        
        if '更新后' in after.get('description', ''):
            print("   ✅ 覆盖成功：描述已更新")
        else:
            print("   ⚠️  描述未更新")
    
    if test_func:
        print()
        print("TEST_FUNCTION 函数：")
        print("   ✅ 新函数添加成功")
    
    print()
    print("=" * 70)
    print("✅ 测试完成！")
    print("=" * 70)
    print()
    print("💡 提示：")
    print(f"   - 测试文件: {TEST_FILE}")
    print("   - 可以手动删除测试函数: TEST_FUNCTION")
    print("   - SUM 函数已被更新，如需恢复请重新导入原始数据")

if __name__ == "__main__":
    main()

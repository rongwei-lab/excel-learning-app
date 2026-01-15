const API_BASE_URL = '/api';
let adminToken = localStorage.getItem('adminToken');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    if (adminToken) {
        document.getElementById('loginModal').style.display = 'none';
        loadFunctions();
    }

    // 绑定模态框关闭
    document.querySelector('.close-modal').addEventListener('click', () => {
        document.getElementById('functionModal').style.display = 'none';
    });

    // 绑定新增按钮
    document.getElementById('addFunctionBtn').addEventListener('click', () => {
        openModal();
    });

    // 绑定表单提交
    document.getElementById('functionForm').addEventListener('submit', handleFormSubmit);
});

// 验证管理员
async function verifyAdmin() {
    const secret = document.getElementById('adminSecret').value;
    if (!secret) return;

    try {
        const res = await fetch(`${API_BASE_URL}/admin/verify`, {
            method: 'POST',
            headers: { 'x-admin-token': secret }
        });

        if (res.ok) {
            adminToken = secret;
            localStorage.setItem('adminToken', secret);
            document.getElementById('loginModal').style.display = 'none';
            loadFunctions();
        } else {
            alert('密码错误，请重试');
            document.getElementById('adminSecret').value = '';
        }
    } catch (error) {
        console.error('验证失败:', error);
        alert('连接服务器失败');
    }
}

// 退出登录
window.logout = function () {
    localStorage.removeItem('adminToken');
    adminToken = null;
    document.getElementById('loginModal').style.display = 'flex';
    document.getElementById('adminSecret').value = '';
    document.getElementById('functionsTableBody').innerHTML = '';
};

// 加载函数列表
async function loadFunctions() {
    try {
        const res = await fetch(`${API_BASE_URL}/functions?limit=1000`);
        const data = await res.json();
        const tbody = document.getElementById('functionsTableBody');

        tbody.innerHTML = data.data.map(func => `
            <tr>
                <td>${func.id}</td>
                <td><span class="function-name">${func.name}</span></td>
                <td>${func.name_cn}</td>
                <td><span class="category-badge">${func.category}</span></td>
                <td><span class="difficulty-badge difficulty-${func.difficulty}">${func.difficulty}</span></td>
                <td>
                    <button class="btn btn-sm btn-secondary" onclick="editFunction(${func.id})">编辑</button>
                    <button class="btn btn-sm delete-btn" onclick="deleteFunction(${func.id})">删除</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('加载失败:', error);
        alert('加载函数列表失败');
    }
}

// 打开模态框（新增/编辑）
async function openModal(id = null) {
    const modal = document.getElementById('functionModal');
    const form = document.getElementById('functionForm');
    const title = document.getElementById('modalTitle');

    // 重置表单
    form.reset();
    document.getElementById('paramsContainer').innerHTML = '';
    document.getElementById('examplesContainer').innerHTML = '';
    document.getElementById('questionsContainer').innerHTML = '';
    document.getElementById('functionId').value = '';

    if (id) {
        title.textContent = '编辑函数';
        document.getElementById('functionId').value = id;
        await loadFunctionDetails(id);
    } else {
        title.textContent = '新增函数';
        // 默认添加一行
        addParamRow();
        addExampleRow();
        addQuestionRow();
    }

    modal.style.display = 'flex';
}

// 加载函数详情（用于编辑）
async function loadFunctionDetails(id) {
    try {
        const res = await fetch(`${API_BASE_URL}/functions/${id}`);
        const { data } = await res.json();

        // 填充基本信息
        const form = document.getElementById('functionForm');
        ['name', 'name_cn', 'category', 'difficulty', 'syntax', 'description', 'notes'].forEach(field => {
            if (form.elements[field]) form.elements[field].value = data[field] || '';
        });

        // 填充子项目
        data.parameters.forEach(p => addParamRow(p));
        data.examples.forEach(e => addExampleRow(e));

        // 获取题目
        try {
            const qRes = await fetch(`${API_BASE_URL}/practice/questions?function_id=${id}&limit=100`);
            const qData = await qRes.json();
            if (qData.success && qData.data) {
                qData.data.forEach(q => addQuestionRow(q));
            }
        } catch (e) { console.log('获取题目失败', e); }

    } catch (error) {
        console.error('加载详情失败:', error);
        alert('加载详情失败');
    }
}

// 动态添加参数行
function addParamRow(data = {}) {
    const div = document.createElement('div');
    div.className = 'dynamic-row';
    div.innerHTML = `
        <button type="button" class="remove-row-btn" onclick="this.parentElement.remove()">×</button>
        <div class="form-grid">
            <div class="form-group">
                <input type="text" placeholder="参数名" class="param-name" value="${data.param_name || ''}" required>
            </div>
            <div class="form-group">
                <select class="param-optional">
                    <option value="false" ${!data.is_optional ? 'selected' : ''}>必选</option>
                    <option value="true" ${data.is_optional ? 'selected' : ''}>可选</option>
                </select>
            </div>
            <div class="form-group full-width">
                <input type="text" placeholder="参数描述" class="param-desc" value="${data.param_description || ''}" required>
            </div>
        </div>
    `;
    document.getElementById('paramsContainer').appendChild(div);
}

// 动态添加示例行
function addExampleRow(data = {}) {
    const div = document.createElement('div');
    div.className = 'dynamic-row';
    // 处理 JSON 数据显示
    let dataStr = '';
    try {
        if (data.example_data) {
            dataStr = typeof data.example_data === 'string' ? data.example_data : JSON.stringify(data.example_data);
        }
    } catch (e) { }

    div.innerHTML = `
        <button type="button" class="remove-row-btn" onclick="this.parentElement.remove()">×</button>
        <div class="form-grid">
            <div class="form-group full-width">
                <input type="text" placeholder="示例标题" class="ex-title" value="${data.example_title || ''}" required>
            </div>
            <div class="form-group">
                <input type="text" placeholder="公式" class="ex-formula" value="${data.example_formula || ''}" required>
            </div>
            <div class="form-group">
                <input type="text" placeholder="结果" class="ex-result" value="${data.example_result || ''}" required>
            </div>
            <div class="form-group full-width">
                <textarea placeholder='示例数据 (JSON格式, 如 {"A1": 10})' class="ex-data" rows="2">${dataStr}</textarea>
            </div>
            <div class="form-group full-width">
                <textarea placeholder="说明" class="ex-explanation" rows="2">${data.explanation || ''}</textarea>
            </div>
        </div>
    `;
    document.getElementById('examplesContainer').appendChild(div);
}

// 动态添加题目行
function addQuestionRow(data = {}) {
    const div = document.createElement('div');
    div.className = 'dynamic-row';

    let dataStr = '';
    try {
        if (data.question_data) {
            dataStr = typeof data.question_data === 'string' ? data.question_data : JSON.stringify(data.question_data);
        }
    } catch (e) { }

    div.innerHTML = `
        <button type="button" class="remove-row-btn" onclick="this.parentElement.remove()">×</button>
        <div class="form-grid">
            <div class="form-group full-width">
                <textarea placeholder="题目描述" class="q-text" rows="2" required>${data.question || ''}</textarea>
            </div>
            <div class="form-group full-width">
                <textarea placeholder='题目数据 (JSON格式)' class="q-data" rows="2">${dataStr}</textarea>
            </div>
            <div class="form-group">
                <input type="text" placeholder="正确答案公式" class="q-answer" value="${data.correct_answer || ''}" required>
            </div>
            <div class="form-group">
                <select class="q-difficulty">
                    <option value="初级" ${data.difficulty === '初级' ? 'selected' : ''}>初级</option>
                    <option value="中级" ${data.difficulty === '中级' ? 'selected' : ''}>中级</option>
                    <option value="高级" ${data.difficulty === '高级' ? 'selected' : ''}>高级</option>
                </select>
            </div>
            <div class="form-group full-width">
                <input type="text" placeholder="提示" class="q-hints" value="${data.hints || ''}">
            </div>
        </div>
    `;
    document.getElementById('questionsContainer').appendChild(div);
}

// 提交表单
async function handleFormSubmit(e) {
    e.preventDefault();

    const form = e.target;
    const id = document.getElementById('functionId').value;

    // 收集基本数据
    const jsonData = {
        name: form.name.value,
        name_cn: form.name_cn.value,
        category: form.category.value,
        difficulty: form.difficulty.value,
        syntax: form.syntax.value,
        description: form.description.value,
        notes: form.notes.value,
        parameters: [],
        examples: [],
        questions: []
    };

    // 收集参数
    document.querySelectorAll('#paramsContainer .dynamic-row').forEach((row, index) => {
        jsonData.parameters.push({
            name: row.querySelector('.param-name').value,
            is_optional: row.querySelector('.param-optional').value === 'true',
            description: row.querySelector('.param-desc').value,
            order: index + 1
        });
    });

    // 收集示例
    document.querySelectorAll('#examplesContainer .dynamic-row').forEach(row => {
        let exampleData = null;
        try {
            const val = row.querySelector('.ex-data').value;
            if (val) exampleData = JSON.parse(val);
        } catch (e) {
            alert('示例数据 JSON 格式错误');
            throw e;
        }

        jsonData.examples.push({
            title: row.querySelector('.ex-title').value,
            formula: row.querySelector('.ex-formula').value,
            result: row.querySelector('.ex-result').value,
            data: exampleData,
            explanation: row.querySelector('.ex-explanation').value
        });
    });

    // 收集题目
    document.querySelectorAll('#questionsContainer .dynamic-row').forEach(row => {
        let qData = null;
        try {
            const val = row.querySelector('.q-data').value;
            if (val) qData = JSON.parse(val);
        } catch (e) {
            alert('题目数据 JSON 格式错误');
            throw e;
        }

        jsonData.questions.push({
            question: row.querySelector('.q-text').value,
            data: qData,
            correct_answer: row.querySelector('.q-answer').value,
            difficulty: row.querySelector('.q-difficulty').value,
            hints: row.querySelector('.q-hints').value
        });
    });

    // 发送请求
    const url = id ? `${API_BASE_URL}/admin/functions/${id}` : `${API_BASE_URL}/admin/functions`;
    const method = id ? 'PUT' : 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'x-admin-token': adminToken
            },
            body: JSON.stringify(jsonData)
        });

        const result = await res.json();

        if (result.success) {
            alert(id ? '更新成功' : '创建成功');
            document.getElementById('functionModal').style.display = 'none';
            loadFunctions();
        } else {
            alert('操作失败: ' + result.message);
        }
    } catch (error) {
        console.error(error);
        alert('请求失败');
    }
}

// 删除函数
async function deleteFunction(id) {
    if (!confirm('确定要删除这个函数吗？此操作不可恢复。')) return;

    try {
        const res = await fetch(`${API_BASE_URL}/admin/functions/${id}`, {
            method: 'DELETE',
            headers: {
                'x-admin-token': adminToken
            }
        });

        const result = await res.json();
        if (result.success) {
            loadFunctions();
        } else {
            alert('删除失败: ' + result.message);
        }
    } catch (error) {
        alert('请求失败');
    }
}

// 暴露给全局以便 HTML onclick调用
window.editFunction = function (id) { openModal(id); };
window.deleteFunction = function (id) { deleteFunction(id); };

// 下载模板
window.downloadTemplate = async function () {
    if (!adminToken) {
        document.getElementById('loginModal').style.display = 'flex';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/admin/template`, {
            headers: { 'x-admin-token': adminToken }
        });

        if (!response.ok) {
            const errText = await response.text();
            throw new Error(errText || '下载失败');
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'function_template.xlsx';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    } catch (error) {
        alert('下载模板失败: ' + error.message);
    }
};

// 导出数据 (Excel)
window.exportData = async function () {
    if (!adminToken) {
        document.getElementById('loginModal').style.display = 'flex';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/admin/export`, {
            headers: { 'x-admin-token': adminToken }
        });

        if (!response.ok) {
            const errText = await response.text();
            let errMsg = '导出请求被拒绝';
            try {
                const errJson = JSON.parse(errText);
                errMsg = errJson.message || errMsg;
            } catch (e) {
                errMsg = errText || errMsg;
            }
            throw new Error(`${response.status} ${errMsg}`);
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'excel_functions_export.xlsx';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
    } catch (error) {
        alert('导出失败: ' + error.message);
    }
};

// 监听文件导入 (Excel)
const importFileInput = document.getElementById('importFile');
if (importFileInput) {
    importFileInput.addEventListener('change', async function (e) {
        if (!e.target.files.length) return;
        if (!adminToken) {
            document.getElementById('loginModal').style.display = 'flex';
            e.target.value = '';
            return;
        }

        const file = e.target.files[0];

        // 简单确认
        if (!confirm(`确定要导入文件 "${file.name}" 吗？同名函数将被更新。`)) {
            e.target.value = '';
            return;
        }

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch(`${API_BASE_URL}/admin/import`, {
                method: 'POST',
                headers: {
                    'x-admin-token': adminToken
                    // 注意：当使用 FormData 时不要设置 Content-Type，浏览器会自动设置 multipart/form-data boundary
                },
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                alert(result.message);
                loadFunctions(); // 刷新列表
            } else {
                throw new Error(result.message);
            }
        } catch (error) {
            alert('导入失败: ' + error.message);
        } finally {
            e.target.value = ''; // 重置文件选择
        }
    });
}

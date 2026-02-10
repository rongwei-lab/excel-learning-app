// 用户认证管理

// 获取当前登录用户
function getCurrentUser() {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
}

// 保存当前用户
function saveCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
}

// 清除当前用户
function clearCurrentUser() {
    localStorage.removeItem('currentUser');
}

// 更新UI显示用户状态
function updateUserUI() {
    const user = getCurrentUser();
    const usernameDisplay = document.getElementById('usernameDisplay');
    const showLoginBtn = document.getElementById('showLoginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const changePasswordBtn = document.getElementById('changePasswordBtn');

    if (user) {
        // 已登录
        usernameDisplay.textContent = `欢迎，${user.username}`;
        showLoginBtn.style.display = 'none';
        logoutBtn.style.display = 'inline-flex';
        changePasswordBtn.style.display = 'inline-flex';
    } else {
        // 未登录
        usernameDisplay.textContent = '未登录';
        showLoginBtn.style.display = 'inline-flex';
        logoutBtn.style.display = 'none';
        changePasswordBtn.style.display = 'none';
    }
}

// 显示消息提示
function showMessage(message, type = 'info') {
    const colors = {
        success: 'var(--success-color)',
        error: 'var(--error-color)',
        info: 'var(--info-color)',
        warning: 'var(--warning-color)'
    };

    const messageDiv = document.createElement('div');
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--bg-secondary);
        color: var(--text-primary);
        padding: 1rem 1.5rem;
        border-radius: var(--radius-md);
        border-left: 4px solid ${colors[type]};
        box-shadow: var(--shadow-xl);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;
    messageDiv.textContent = message;

    document.body.appendChild(messageDiv);

    setTimeout(() => {
        messageDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

// 打开登录/注册模态框
function openAuthModal(showRegister = false) {
    const modal = document.getElementById('authModal');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const title = document.getElementById('authModalTitle');

    if (showRegister) {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        title.textContent = '注册账号';
    } else {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        title.textContent = '登录账号';
    }

    modal.classList.add('active');
}

// 关闭登录/注册模态框
function closeAuthModal() {
    const modal = document.getElementById('authModal');
    modal.classList.remove('active');
    // 重置表单
    document.getElementById('loginForm').reset();
    document.getElementById('registerForm').reset();
}

// 打开修改密码模态框
function openChangePasswordModal() {
    const user = getCurrentUser();
    if (!user) {
        showMessage('请先登录', 'warning');
        return;
    }
    const modal = document.getElementById('changePasswordModal');
    modal.classList.add('active');
}

// 关闭修改密码模态框
function closeChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    modal.classList.remove('active');
    document.getElementById('changePasswordForm').reset();
}

// 用户登录
async function handleLogin(e) {
    e.preventDefault();

    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!username || !password) {
        showMessage('请输入用户名和密码', 'warning');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/users/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (data.success) {
            saveCurrentUser(data.data);
            updateUserUI();
            closeAuthModal();
            showMessage('登录成功！', 'success');
            // 刷新练习统计
            loadPracticeStats();
        } else {
            showMessage(data.message || '登录失败', 'error');
        }
    } catch (error) {
        console.error('登录失败:', error);
        showMessage('登录失败，请稍后重试', 'error');
    }
}

// 用户注册
async function handleRegister(e) {
    e.preventDefault();

    const username = document.getElementById('registerUsername').value.trim();
    const password = document.getElementById('registerPassword').value;
    const passwordConfirm = document.getElementById('registerPasswordConfirm').value;
    const email = document.getElementById('registerEmail').value.trim();

    // 验证
    if (!username || !password) {
        showMessage('请输入用户名和密码', 'warning');
        return;
    }

    if (password !== passwordConfirm) {
        showMessage('两次输入的密码不一致', 'warning');
        return;
    }

    if (username.length < 3 || username.length > 20) {
        showMessage('用户名长度必须在 3-20 个字符之间', 'warning');
        return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        showMessage('用户名只能包含字母、数字和下划线', 'warning');
        return;
    }

    if (password.length < 6 || password.length > 50) {
        showMessage('密码长度必须在 6-50 个字符之间', 'warning');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/users/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password, email: email || undefined })
        });

        const data = await response.json();

        if (data.success) {
            showMessage('注册成功！请登录', 'success');
            // 切换到登录表单
            document.getElementById('showLoginForm').click();
            // 填充用户名
            document.getElementById('loginUsername').value = username;
        } else {
            showMessage(data.message || '注册失败', 'error');
        }
    } catch (error) {
        console.error('注册失败:', error);
        showMessage('注册失败，请稍后重试', 'error');
    }
}

// 修改密码
async function handleChangePassword(e) {
    e.preventDefault();

    const user = getCurrentUser();
    if (!user) {
        showMessage('请先登录', 'warning');
        closeChangePasswordModal();
        return;
    }

    const oldPassword = document.getElementById('oldPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const newPasswordConfirm = document.getElementById('newPasswordConfirm').value;

    // 验证
    if (!oldPassword || !newPassword) {
        showMessage('请输入旧密码和新密码', 'warning');
        return;
    }

    if (newPassword !== newPasswordConfirm) {
        showMessage('两次输入的新密码不一致', 'warning');
        return;
    }

    if (newPassword.length < 6 || newPassword.length > 50) {
        showMessage('新密码长度必须在 6-50 个字符之间', 'warning');
        return;
    }

    if (oldPassword === newPassword) {
        showMessage('新密码不能与旧密码相同', 'warning');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/users/change-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                user_id: user.user_id,
                old_password: oldPassword,
                new_password: newPassword
            })
        });

        const data = await response.json();

        if (data.success) {
            showMessage('密码修改成功！', 'success');
            closeChangePasswordModal();
        } else {
            showMessage(data.message || '修改密码失败', 'error');
        }
    } catch (error) {
        console.error('修改密码失败:', error);
        showMessage('修改密码失败，请稍后重试', 'error');
    }
}

// 退出登录
function handleLogout() {
    if (confirm('确定要退出登录吗？')) {
        clearCurrentUser();
        updateUserUI();
        showMessage('已退出登录', 'info');
        // 重置练习统计
        document.getElementById('totalAttempts').textContent = '0';
        document.getElementById('correctCount').textContent = '0';
        document.getElementById('accuracy').textContent = '0%';
    }
}

// 初始化事件监听
document.addEventListener('DOMContentLoaded', () => {
    // 更新用户UI
    updateUserUI();

    // 显示登录/注册按钮
    const showLoginBtn = document.getElementById('showLoginBtn');
    if (showLoginBtn) {
        showLoginBtn.addEventListener('click', () => openAuthModal(false));
    }

    // 退出登录按钮
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // 修改密码按钮
    const changePasswordBtn = document.getElementById('changePasswordBtn');
    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', openChangePasswordModal);
    }

    // 关闭模态框按钮
    const closeAuthModalBtn = document.getElementById('closeAuthModal');
    if (closeAuthModalBtn) {
        closeAuthModalBtn.addEventListener('click', closeAuthModal);
    }

    const closeChangePasswordModalBtn = document.getElementById('closeChangePasswordModal');
    if (closeChangePasswordModalBtn) {
        closeChangePasswordModalBtn.addEventListener('click', closeChangePasswordModal);
    }

    const cancelChangePasswordBtn = document.getElementById('cancelChangePassword');
    if (cancelChangePasswordBtn) {
        cancelChangePasswordBtn.addEventListener('click', closeChangePasswordModal);
    }

    // 表单切换
    const showRegisterFormLink = document.getElementById('showRegisterForm');
    if (showRegisterFormLink) {
        showRegisterFormLink.addEventListener('click', (e) => {
            e.preventDefault();
            openAuthModal(true);
        });
    }

    const showLoginFormLink = document.getElementById('showLoginForm');
    if (showLoginFormLink) {
        showLoginFormLink.addEventListener('click', (e) => {
            e.preventDefault();
            openAuthModal(false);
        });
    }

    // 表单提交
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }

    const changePasswordForm = document.getElementById('changePasswordForm');
    if (changePasswordForm) {
        changePasswordForm.addEventListener('submit', handleChangePassword);
    }

    // 点击模态框背景关闭
    const authModal = document.getElementById('authModal');
    if (authModal) {
        authModal.addEventListener('click', (e) => {
            if (e.target.id === 'authModal') {
                closeAuthModal();
            }
        });
    }

    const changePasswordModal = document.getElementById('changePasswordModal');
    if (changePasswordModal) {
        changePasswordModal.addEventListener('click', (e) => {
            if (e.target.id === 'changePasswordModal') {
                closeChangePasswordModal();
            }
        });
    }
});

// 添加CSS动画
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

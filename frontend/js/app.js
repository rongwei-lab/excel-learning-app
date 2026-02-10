// API 基础配置
const API_BASE_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:3000/api'
  : '/api';

// 全局状态
const state = {
  functions: [],
  categories: [],
  currentFunction: null,
  filters: {
    keyword: '',
    category: '',
    difficulty: '',
    sort: 'default'
  },
  pagination: {
    currentPage: 1,
    pageSize: 12,
    totalCount: 0
  },
  theme: localStorage.getItem('excel-learning-theme') || 'default'
};

// 工具函数：显示加载状态
function showLoading(container) {
  container.innerHTML = `
    <div class="loading">
      <div class="spinner"></div>
      <p>加载中...</p>
    </div>
  `;
}

// 工具函数:显示空状态
function showEmpty(container, message = '暂无数据') {
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">📭</div>
      <p>${message}</p>
    </div>
  `;
}

// 工具函数:显示错误
function showError(container, message = '加载失败，请稍后重试') {
  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">⚠️</div>
      <p>${message}</p>
    </div>
  `;
}

// API 调用：获取函数列表
async function fetchFunctions(filters = {}) {
  try {
    const params = new URLSearchParams();
    if (filters.keyword) params.append('keyword', filters.keyword);
    if (filters.category) params.append('category', filters.category);
    if (filters.difficulty) params.append('difficulty', filters.difficulty);
    params.append('limit', '100');

    const response = await fetch(`${API_BASE_URL}/functions?${params}`);
    const data = await response.json();

    if (data.success) {
      state.functions = data.data;
      return data.data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('获取函数列表失败:', error);
    throw error;
  }
}

// API 调用：获取函数详情
async function fetchFunctionDetail(id) {
  try {
    const response = await fetch(`${API_BASE_URL}/functions/${id}`);
    const data = await response.json();

    if (data.success) {
      return data.data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('获取函数详情失败:', error);
    throw error;
  }
}

// API 调用：获取分类列表
async function fetchCategories() {
  try {
    const response = await fetch(`${API_BASE_URL}/functions/meta/categories`);
    const data = await response.json();

    if (data.success) {
      state.categories = data.data;
      return data.data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('获取分类列表失败:', error);
    return [];
  }
}

// 渲染函数卡片
function renderFunctionCard(func) {
  return `
    <div class="function-card" data-id="${func.id}">
      <div class="function-header">
        <div>
          <h3 class="function-name">${func.name}</h3>
          <p class="function-name-cn">${func.name_cn}</p>
        </div>
        <span class="difficulty-badge difficulty-${func.difficulty}">${func.difficulty}</span>
      </div>
      <span class="function-category">${func.category}</span>
      <p class="function-description">${func.description}</p>
      <div class="function-syntax">${func.syntax}</div>
    </div>
  `;
}

// 渲染函数列表
function renderFunctions(functions) {
  const container = document.getElementById('functionsGrid');

  // 更新总数
  state.pagination.totalCount = functions.length;

  if (functions.length === 0) {
    showEmpty(container, '未找到匹配的函数，请尝试其他搜索条件');
    hidePagination();
    return;
  }

  // 计算分页
  const { currentPage, pageSize } = state.pagination;
  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, functions.length);
  const paginatedFunctions = functions.slice(startIndex, endIndex);

  // 渲染当前页的函数
  container.innerHTML = paginatedFunctions.map(func => renderFunctionCard(func)).join('');

  // 添加点击事件
  container.querySelectorAll('.function-card').forEach(card => {
    card.addEventListener('click', () => {
      const id = card.dataset.id;
      showFunctionDetail(id);
    });
  });

  // 渲染分页控件
  renderPagination(functions.length);
}

// 显示函数详情
async function showFunctionDetail(id) {
  const modal = document.getElementById('functionModal');
  const modalBody = document.getElementById('modalBody');

  modal.classList.add('active');
  showLoading(modalBody);

  try {
    const func = await fetchFunctionDetail(id);
    state.currentFunction = func;

    modalBody.innerHTML = `
      <div class="detail-section">
        <h2 style="font-size: 2rem; margin-bottom: 0.5rem;">${func.name}</h2>
        <p style="color: var(--text-secondary); font-size: 1.1rem; margin-bottom: 1rem;">${func.name_cn}</p>
        <div style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem;">
          <span class="function-category">${func.category}</span>
          <span class="difficulty-badge difficulty-${func.difficulty}">${func.difficulty}</span>
        </div>
        <p style="color: var(--text-secondary); line-height: 1.8;">${func.description}</p>
      </div>

      <div class="detail-section">
        <h3>📝 语法格式</h3>
        <div class="function-syntax" style="font-size: 1rem; padding: 1rem;">
          ${func.syntax}
        </div>
      </div>

      ${func.parameters && func.parameters.length > 0 ? `
        <div class="detail-section">
          <h3>📋 参数说明</h3>
          <ul class="param-list">
            ${func.parameters.map(param => `
              <li class="param-item">
                <div class="param-name">
                  ${param.param_name}
                  ${param.is_optional ? '<span class="param-optional">可选</span>' : ''}
                </div>
                <div class="param-description">${param.param_description}</div>
              </li>
            `).join('')}
          </ul>
        </div>
      ` : ''}

      ${func.examples && func.examples.length > 0 ? `
        <div class="detail-section">
          <h3>💡 使用示例</h3>
          ${func.examples.map(example => `
            <div class="example-item">
              <div class="example-title">${example.example_title}</div>
              <div class="example-formula">${example.example_formula}</div>
              <div class="example-result">
                <strong>结果:</strong> ${example.example_result}
              </div>
              ${example.explanation ? `
                <div class="example-result" style="margin-top: 0.5rem;">
                  <strong>说明:</strong> ${example.explanation}
                </div>
              ` : ''}
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${func.notes ? `
        <div class="detail-section">
          <h3>⚠️ 注意事项</h3>
          <p style="color: var(--text-secondary); line-height: 1.8;">${func.notes}</p>
        </div>
      ` : ''}
    `;
  } catch (error) {
    showError(modalBody, '加载函数详情失败');
  }
}

// 关闭模态框
function closeModal() {
  const modal = document.getElementById('functionModal');
  modal.classList.remove('active');
}

// 渲染分页控件
function renderPagination(totalCount) {
  const container = document.getElementById('paginationContainer');
  const controls = document.getElementById('paginationControls');
  const { currentPage, pageSize } = state.pagination;

  // 计算总页数
  const totalPages = Math.ceil(totalCount / pageSize);

  // 如果只有一页，隐藏分页控件
  if (totalPages <= 1) {
    container.style.display = 'none';
    return;
  }

  container.style.display = 'block';

  // 更新统计信息
  const startIndex = (currentPage - 1) * pageSize + 1;
  const endIndex = Math.min(currentPage * pageSize, totalCount);
  document.getElementById('pageStart').textContent = startIndex;
  document.getElementById('pageEnd').textContent = endIndex;
  document.getElementById('totalCount').textContent = totalCount;

  // 生成页码按钮
  let paginationHTML = '';

  // 上一页按钮
  paginationHTML += `
    <button class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} data-page="${currentPage - 1}">
      ← 上一页
    </button>
  `;

  // 页码按钮逻辑
  const maxVisiblePages = 7; // 最多显示的页码数
  let startPage = 1;
  let endPage = totalPages;

  if (totalPages > maxVisiblePages) {
    const halfVisible = Math.floor(maxVisiblePages / 2);

    if (currentPage <= halfVisible) {
      endPage = maxVisiblePages - 1;
    } else if (currentPage >= totalPages - halfVisible) {
      startPage = totalPages - maxVisiblePages + 2;
    } else {
      startPage = currentPage - halfVisible + 1;
      endPage = currentPage + halfVisible - 1;
    }
  }

  // 第一页
  if (startPage > 1) {
    paginationHTML += `<button class="pagination-btn ${currentPage === 1 ? 'active' : ''}" data-page="1">1</button>`;
    if (startPage > 2) {
      paginationHTML += `<span class="pagination-ellipsis">...</span>`;
    }
  }

  // 中间页码
  for (let i = startPage; i <= endPage; i++) {
    paginationHTML += `
      <button class="pagination-btn ${currentPage === i ? 'active' : ''}" data-page="${i}">
        ${i}
      </button>
    `;
  }

  // 最后一页
  if (endPage < totalPages) {
    if (endPage < totalPages - 1) {
      paginationHTML += `<span class="pagination-ellipsis">...</span>`;
    }
    paginationHTML += `<button class="pagination-btn ${currentPage === totalPages ? 'active' : ''}" data-page="${totalPages}">${totalPages}</button>`;
  }

  // 下一页按钮
  paginationHTML += `
    <button class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="${currentPage + 1}">
      下一页 →
    </button>
  `;

  controls.innerHTML = paginationHTML;

  // 添加点击事件
  controls.querySelectorAll('.pagination-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const page = parseInt(btn.dataset.page);
      if (page && page !== currentPage) {
        goToPage(page);
      }
    });
  });
}

// 隐藏分页控件
function hidePagination() {
  const container = document.getElementById('paginationContainer');
  container.style.display = 'none';
}

// 跳转到指定页
function goToPage(page) {
  state.pagination.currentPage = page;

  // 滚动到顶部
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // 重新渲染当前数据
  const sortedFunctions = applySort(state.functions);
  renderFunctions(sortedFunctions);
}

// 更改每页数量
function changePageSize(newSize) {
  state.pagination.pageSize = parseInt(newSize);
  state.pagination.currentPage = 1; // 重置到第一页

  // 重新渲染
  const sortedFunctions = applySort(state.functions);
  renderFunctions(sortedFunctions);
}

// 初始化分类选择器
async function initCategories() {
  const categories = await fetchCategories();
  const select = document.getElementById('categoryFilter');

  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    select.appendChild(option);
  });
}

// 页面切换
function switchPage(pageName) {
  // 更新导航状态
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.dataset.page === pageName) {
      link.classList.add('active');
    }
  });

  // 切换页面显示
  document.querySelectorAll('.page').forEach(page => {
    page.style.display = 'none';
  });

  const targetPage = document.getElementById(`${pageName}-page`);
  if (targetPage) {
    targetPage.style.display = 'block';
  }

  // 如果切换到练习页面，加载统计数据
  if (pageName === 'practice') {
    loadPracticeStats();
  }
}

// 初始化主题
function initTheme() {
  const savedTheme = state.theme;
  applyTheme(savedTheme);

  const themeSelect = document.getElementById('themeSelect');
  if (themeSelect) {
    themeSelect.value = savedTheme;
    themeSelect.addEventListener('change', (e) => {
      const selectedTheme = e.target.value;
      applyTheme(selectedTheme);
    });
  }
}

// 应用主题
function applyTheme(themeName) {
  // 移除所有现有主题类
  document.body.classList.remove('theme-light', 'theme-excel', 'theme-midnight', 'theme-sunset');

  // 如果不是默认主题，则添加相应类
  if (themeName !== 'default') {
    document.body.classList.add(`theme-${themeName}`);
  }

  // 保存到本地存储
  state.theme = themeName;
  localStorage.setItem('excel-learning-theme', themeName);

  // 更新 meta 颜色 (可选)
  const themeColors = {
    default: '#6366f1',
    light: '#6366f1',
    excel: '#107c41',
    midnight: '#a855f7',
    sunset: '#f97316'
  };
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', themeColors[themeName] || '#6366f1');
  }

  console.log(`🎨 主题已切换至: ${themeName}`);
}

// 初始化应用
async function initApp() {
  const container = document.getElementById('functionsGrid');
  showLoading(container);

  // 初始化主题
  initTheme();

  try {
    // 加载分类
    await initCategories();

    // 加载函数列表
    const functions = await fetchFunctions();
    renderFunctions(functions);

    console.log('✅ 应用初始化成功');
  } catch (error) {
    showError(container);
    console.error('❌ 应用初始化失败:', error);
  }
}

// 事件监听
document.addEventListener('DOMContentLoaded', () => {
  // 初始化应用
  initApp();

  // 模态框关闭按钮
  document.getElementById('closeModal').addEventListener('click', closeModal);

  // 点击模态框背景关闭
  document.getElementById('functionModal').addEventListener('click', (e) => {
    if (e.target.id === 'functionModal') {
      closeModal();
    }
  });

  // ESC 键关闭模态框
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
    }
  });

  // 导航切换
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      switchPage(page);
    });
  });

  // 每页数量选择器
  const pageSizeSelect = document.getElementById('pageSizeSelect');
  if (pageSizeSelect) {
    pageSizeSelect.addEventListener('change', (e) => {
      changePageSize(e.target.value);
    });
  }
});

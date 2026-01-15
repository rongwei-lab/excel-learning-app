// 搜索和筛选功能

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 排序处理
function applySort(list) {
    const sortType = state.filters.sort;
    // 创建副本以避免修改原数组
    const sorted = [...list];

    switch (sortType) {
        case 'name_asc':
            return sorted.sort((a, b) => a.name.localeCompare(b.name, 'en'));
        case 'name_desc':
            return sorted.sort((a, b) => b.name.localeCompare(a.name, 'en'));
        case 'difficulty_asc': {
            const levels = { '初级': 1, '中级': 2, '高级': 3 };
            return sorted.sort((a, b) => (levels[a.difficulty] || 0) - (levels[b.difficulty] || 0));
        }
        case 'difficulty_desc': {
            const levels = { '初级': 1, '中级': 2, '高级': 3 };
            return sorted.sort((a, b) => (levels[b.difficulty] || 0) - (levels[a.difficulty] || 0));
        }
        default: // default
            return sorted; // 保持后端返回顺序(通常是ID或添加顺序)
    }
}

// 执行搜索
async function performSearch() {
    const container = document.getElementById('functionsGrid');
    showLoading(container);

    // 重置到第一页
    state.pagination.currentPage = 1;

    try {
        const functions = await fetchFunctions(state.filters); // 获取过滤后的数据
        const sortedFunctions = applySort(functions);          // 应用排序
        renderFunctions(sortedFunctions);
    } catch (error) {
        showError(container);
    }
}

// 搜索输入处理（带防抖）
const handleSearchInput = debounce((value) => {
    state.filters.keyword = value;
    performSearch();
}, 500);

// 分类筛选处理
function handleCategoryFilter(value) {
    state.filters.category = value;
    performSearch();
}

// 难度筛选处理
function handleDifficultyFilter(value) {
    state.filters.difficulty = value;
    performSearch();
}

// 排序筛选处理
function handleSortFilter(value) {
    state.filters.sort = value;
    // 如果已经有数据，直接前端排序，不重新请求
    if (state.functions && state.functions.length > 0) {
        const sorted = applySort(state.functions);
        renderFunctions(sorted);
    } else {
        performSearch();
    }
}

// 初始化搜索和筛选事件监听
document.addEventListener('DOMContentLoaded', () => {
    // 搜索输入
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            handleSearchInput(e.target.value);
        });
    }

    // 分类筛选
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', (e) => {
            handleCategoryFilter(e.target.value);
        });
    }

    // 难度筛选
    const difficultyFilter = document.getElementById('difficultyFilter');
    if (difficultyFilter) {
        difficultyFilter.addEventListener('change', (e) => {
            handleDifficultyFilter(e.target.value);
        });
    }

    // 排序筛选
    const sortFilter = document.getElementById('sortFilter');
    if (sortFilter) {
        sortFilter.addEventListener('change', (e) => {
            handleSortFilter(e.target.value);
        });
    }
});

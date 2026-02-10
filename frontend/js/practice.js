// 练习功能模块

// 练习状态
const practiceState = {
  currentQuestion: null,
  stats: {
    total_attempts: 0,
    correct_count: 0,
    wrong_count: 0,
    accuracy: 0
  }
};

// API 调用：获取练习题
async function fetchPracticeQuestions(difficulty = '') {
  try {
    const params = new URLSearchParams();
    if (difficulty) params.append('difficulty', difficulty);
    params.append('limit', '1');

    const response = await fetch(`${API_BASE_URL}/practice/questions?${params}`);
    const data = await response.json();

    if (data.success && data.data.length > 0) {
      return data.data[0];
    } else {
      throw new Error('没有可用的练习题');
    }
  } catch (error) {
    console.error('获取练习题失败:', error);
    throw error;
  }
}

// API 调用：提交答案
async function submitAnswer(questionId, userAnswer) {
  try {
    const user = getCurrentUser();
    if (!user) {
      throw new Error('请先登录');
    }

    const response = await fetch(`${API_BASE_URL}/practice/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        question_id: questionId,
        user_answer: userAnswer,
        user_id: user.user_id
      })
    });

    const data = await response.json();

    if (data.success) {
      return data.data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('提交答案失败:', error);
    throw error;
  }
}

// API 调用：获取练习统计
async function fetchPracticeStats() {
  try {
    const user = getCurrentUser();
    if (!user) {
      // 未登录时返回空统计
      return {
        total_attempts: 0,
        correct_count: 0,
        wrong_count: 0,
        accuracy: 0
      };
    }

    const response = await fetch(`${API_BASE_URL}/practice/records?user_id=${user.user_id}`);
    const data = await response.json();

    if (data.success) {
      practiceState.stats = data.data;
      return data.data;
    } else {
      throw new Error(data.message);
    }
  } catch (error) {
    console.error('获取练习统计失败:', error);
    return practiceState.stats;
  }
}

// 渲染练习题
function renderQuestion(question) {
  const container = document.getElementById('questionContainer');

  practiceState.currentQuestion = question;

  container.innerHTML = `
    <div class="question-card">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
        <div>
          <h3 style="color: var(--text-primary); margin-bottom: 0.5rem;">
            ${question.name} - ${question.name_cn}
          </h3>
          <span class="difficulty-badge difficulty-${question.difficulty}">${question.difficulty}</span>
        </div>
      </div>
      
      <div style="background: var(--bg-tertiary); padding: 1rem; border-radius: var(--radius-md); margin-bottom: 1rem;">
        <p style="color: var(--text-secondary); margin-bottom: 0.5rem;"><strong>语法:</strong></p>
        <code style="color: var(--primary-light);">${question.syntax}</code>
      </div>
      
      <div style="margin-bottom: 1rem;">
        <p class="question-text"><strong>题目:</strong> ${question.question}</p>
        ${question.question_data ? `
          <div style="background: var(--bg-primary); padding: 0.75rem; border-radius: var(--radius-md); margin-top: 0.5rem;">
            <p style="color: var(--text-muted); font-size: 0.875rem; margin-bottom: 0.5rem;">数据:</p>
            <pre style="color: var(--text-secondary); font-size: 0.85rem; overflow-x: auto;">${JSON.stringify(typeof question.question_data === 'string' ? JSON.parse(question.question_data) : question.question_data, null, 2)}</pre>
          </div>
        ` : ''}
      </div>
      
      <div>
        <label style="color: var(--text-secondary); display: block; margin-bottom: 0.5rem;">
          <strong>你的答案:</strong>
        </label>
        <input 
          type="text" 
          class="answer-input" 
          id="answerInput" 
          placeholder="请输入公式，例如: =SUM(A1:A10)"
        >
      </div>
      
      <div class="practice-actions">
        <button class="btn btn-success" id="submitAnswerBtn">
          ✓ 提交答案
        </button>
        <button class="btn btn-secondary" id="showHintBtn">
          💡 查看提示
        </button>
        <button class="btn btn-secondary" id="skipQuestionBtn">
          ⏭ 跳过此题
        </button>
      </div>
      
      <div id="resultContainer"></div>
      
      ${question.hints ? `
        <div id="hintContainer" style="display: none; margin-top: 1rem; padding: 1rem; background: rgba(245, 158, 11, 0.1); border-left: 3px solid var(--warning-color); border-radius: var(--radius-md);">
          <p style="color: var(--warning-color);"><strong>💡 提示:</strong> ${question.hints}</p>
        </div>
      ` : ''}
    </div>
  `;

  // 绑定事件
  document.getElementById('submitAnswerBtn').addEventListener('click', handleSubmitAnswer);
  document.getElementById('skipQuestionBtn').addEventListener('click', loadNewQuestion);

  const hintBtn = document.getElementById('showHintBtn');
  if (hintBtn) {
    hintBtn.addEventListener('click', () => {
      const hintContainer = document.getElementById('hintContainer');
      if (hintContainer) {
        hintContainer.style.display = 'block';
        hintBtn.disabled = true;
        hintBtn.style.opacity = '0.5';
      }
    });
  }

  // 聚焦到输入框
  document.getElementById('answerInput').focus();
}

// 处理答案提交
async function handleSubmitAnswer() {
  const user = getCurrentUser();
  if (!user) {
    showMessage('请先登录后再答题', 'warning');
    openAuthModal(false);
    return;
  }

  const answerInput = document.getElementById('answerInput');
  const userAnswer = answerInput.value.trim();

  if (!userAnswer) {
    showMessage('请输入答案', 'warning');
    return;
  }

  const resultContainer = document.getElementById('resultContainer');
  resultContainer.innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  try {
    const result = await submitAnswer(practiceState.currentQuestion.id, userAnswer);

    // 显示结果
    const feedbackClass = result.is_correct ? 'correct' : 'incorrect';
    const feedbackIcon = result.is_correct ? '✓' : '✗';
    const feedbackText = result.is_correct ? '回答正确！' : '回答错误';

    resultContainer.innerHTML = `
      <div class="result-feedback ${feedbackClass}">
        <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 0.5rem;">
          ${feedbackIcon} ${feedbackText}
        </p>
        ${!result.is_correct ? `
          <p style="margin-bottom: 0.5rem;"><strong>你的答案:</strong> ${result.user_answer}</p>
          <p><strong>正确答案:</strong> ${result.correct_answer}</p>
        ` : ''}
      </div>
    `;

    // 更新统计
    await loadPracticeStats();

    // 禁用输入和提交按钮
    answerInput.disabled = true;
    document.getElementById('submitAnswerBtn').disabled = true;

    // 如果正确，3秒后自动加载下一题
    if (result.is_correct) {
      setTimeout(() => {
        loadNewQuestion();
      }, 3000);
    }
  } catch (error) {
    resultContainer.innerHTML = `
      <div class="result-feedback incorrect">
        <p>提交失败，请重试</p>
      </div>
    `;
  }
}

// 加载新题目
async function loadNewQuestion() {
  const container = document.getElementById('questionContainer');
  const difficulty = document.getElementById('practiceDifficulty').value;

  showLoading(container);

  try {
    const question = await fetchPracticeQuestions(difficulty);
    renderQuestion(question);
  } catch (error) {
    showError(container, '加载题目失败，请重试');
  }
}

// 加载练习统计
async function loadPracticeStats() {
  const stats = await fetchPracticeStats();

  document.getElementById('totalAttempts').textContent = stats.total_attempts;
  document.getElementById('correctCount').textContent = stats.correct_count;
  document.getElementById('accuracy').textContent = stats.accuracy + '%';
}

// 初始化练习模块
document.addEventListener('DOMContentLoaded', () => {
  const loadQuestionBtn = document.getElementById('loadQuestionBtn');
  if (loadQuestionBtn) {
    loadQuestionBtn.addEventListener('click', loadNewQuestion);
  }

  // 难度选择变化时自动加载新题
  const practiceDifficulty = document.getElementById('practiceDifficulty');
  if (practiceDifficulty) {
    practiceDifficulty.addEventListener('change', () => {
      if (document.getElementById('practice-page').style.display !== 'none') {
        loadNewQuestion();
      }
    });
  }
});

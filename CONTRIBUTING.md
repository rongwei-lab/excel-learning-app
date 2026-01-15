# 贡献指南

感谢你对 Excel 函数学习应用的关注！我们欢迎所有形式的贡献。

## 🤝 如何贡献

### 报告问题

如果你发现了 bug 或有功能建议：

1. 在 [Issues](../../issues) 页面搜索是否已有相关问题
2. 如果没有，创建一个新的 Issue
3. 清晰地描述问题或建议，包括：
   - 问题的详细描述
   - 复现步骤（如果是 bug）
   - 期望的行为
   - 实际的行为
   - 截图（如果适用）
   - 环境信息（操作系统、浏览器版本等）

### 提交代码

1. **Fork 项目**
   - 点击页面右上角的 "Fork" 按钮

2. **克隆你的 Fork**
   ```bash
   git clone https://github.com/你的用户名/excel-learning-app.git
   cd excel-learning-app
   ```

3. **创建特性分支**
   ```bash
   git checkout -b feature/你的功能名称
   # 或
   git checkout -b fix/你的修复名称
   ```

4. **进行修改**
   - 遵循项目的代码风格
   - 添加必要的注释
   - 确保代码可以正常运行

5. **提交更改**
   ```bash
   git add .
   git commit -m "描述你的更改"
   ```

6. **推送到你的 Fork**
   ```bash
   git push origin feature/你的功能名称
   ```

7. **创建 Pull Request**
   - 在 GitHub 上打开你的 Fork
   - 点击 "New Pull Request"
   - 填写 PR 描述，说明你的更改

## 📝 代码规范

### JavaScript 代码风格

- 使用 2 空格缩进
- 使用单引号
- 使用分号结尾
- 使用有意义的变量名
- 添加必要的注释

```javascript
// 好的示例
function calculateSum(numbers) {
  // 计算数组中所有数字的总和
  return numbers.reduce((sum, num) => sum + num, 0);
}

// 不好的示例
function calc(n) {
  return n.reduce((s,x)=>s+x,0)
}
```

### CSS 代码风格

- 使用 2 空格缩进
- 使用有意义的类名
- 按字母顺序排列属性
- 使用 CSS 变量定义颜色和常用值

```css
/* 好的示例 */
.function-card {
  background: var(--card-bg);
  border-radius: 12px;
  padding: 20px;
  transition: all 0.3s ease;
}

/* 不好的示例 */
.fc {
  background:#1a1a2e;padding:20px;
}
```

### 提交信息规范

使用清晰的提交信息：

```
类型: 简短描述

详细描述（可选）
```

类型包括：
- `feat`: 新功能
- `fix`: 修复 bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建/工具相关

示例：
```
feat: 添加函数收藏功能

- 添加收藏按钮到函数详情页
- 实现收藏列表页面
- 添加收藏相关 API 接口
```

## 🧪 测试

在提交 PR 之前，请确保：

1. **本地测试通过**
   ```bash
   # 启动应用
   docker-compose up -d
   
   # 访问 http://localhost:8080 测试功能
   ```

2. **没有控制台错误**
   - 打开浏览器开发者工具
   - 检查是否有 JavaScript 错误
   - 检查网络请求是否正常

3. **功能正常工作**
   - 测试你修改的功能
   - 测试相关的功能是否受影响
   - 在不同浏览器测试（Chrome、Firefox、Safari）

## 📚 开发环境设置

### 使用 Docker（推荐）

```bash
# 启动所有服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 本地开发

1. **启动数据库**
   ```bash
   docker run -d \
     --name excel_mysql \
     -e MYSQL_ROOT_PASSWORD=root123456 \
     -e MYSQL_DATABASE=excel_functions \
     -e MYSQL_USER=excel_user \
     -e MYSQL_PASSWORD=excel_pass123 \
     -p 3306:3306 \
     mysql:8.0
   ```

2. **启动后端**
   ```bash
   cd backend
   npm install
   npm start
   ```

3. **启动前端**
   ```bash
   cd frontend
   python3 -m http.server 8080
   ```

## 🎯 优先级任务

查看 [Issues](../../issues) 页面中标记为 `good first issue` 或 `help wanted` 的任务，这些是适合新贡献者的任务。

## 💡 功能建议

我们特别欢迎以下方向的贡献：

- 添加更多 Excel 函数
- 添加更多练习题
- 改进 UI/UX 设计
- 性能优化
- 添加单元测试
- 改进文档
- 国际化支持
- 移动端优化

## 📞 联系方式

如果你有任何问题，可以：

- 在 [Issues](../../issues) 中提问
- 在 [Discussions](../../discussions) 中讨论

## 🙏 感谢

感谢所有为这个项目做出贡献的开发者！

---

再次感谢你的贡献！🎉

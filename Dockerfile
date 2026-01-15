FROM node:18-alpine

WORKDIR /app

# 复制 package.json
COPY backend/package.json ./

# 安装依赖
RUN npm install --production

# 复制后端代码
COPY backend/ ./

# 暴露端口
EXPOSE 3000

# 启动应用
CMD ["node", "server.js"]

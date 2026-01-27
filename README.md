# 数学竞赛在线课程平台

小学数学奥林匹克竞赛在线学习平台，类似 Coursera 的课程系统，包含视频教学、结构化习题和学习进度追踪。

## 技术栈

**前端**
- React 19 + TypeScript
- Vite 7
- Ant Design 5
- KaTeX (数学公式渲染)

**后端**
- NestJS 10
- Prisma ORM
- PostgreSQL

## 项目结构

```
mathcourse/
├── frontend/          # React 前端应用
│   ├── src/
│   │   ├── api/       # API 客户端
│   │   ├── components/# 通用组件
│   │   └── pages/     # 页面组件
│   └── package.json
├── backend/           # NestJS 后端服务
│   ├── src/
│   │   ├── modules/   # 课程模块 API
│   │   ├── sessions/  # 课时 API
│   │   ├── questions/ # 习题 API
│   │   ├── images/    # 图片服务
│   │   └── prisma/    # 数据库服务
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts    # 数据导入脚本
│   └── package.json
└── docker-compose.yml # PostgreSQL 容器配置
```

## 快速开始

### 环境要求

- Node.js 22+
- Docker (用于 PostgreSQL)
- pnpm 或 npm

### 1. 启动数据库

```bash
docker-compose up -d
```

### 2. 后端设置

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run db:seed  # 导入课程数据
npm run dev
```

后端运行在 http://localhost:3000

### 3. 前端设置

```bash
cd frontend
npm install
npm run dev
```

前端运行在 http://localhost:5173

## API 端点

| 端点 | 描述 |
|------|------|
| `GET /api/modules` | 获取所有课程模块 |
| `GET /api/modules/:id` | 获取模块详情 |
| `GET /api/sessions/:id` | 获取课时详情 |
| `GET /api/sessions/:id/questions` | 获取课时习题 |
| `GET /api/questions/:id` | 获取习题详情 |
| `GET /api/images/:session/:filename` | 获取习题图片 |

## 功能特性

- [x] 课程大纲展示（模块 > 课时）
- [x] 习题练习系统
- [x] LaTeX 数学公式渲染
- [x] 习题图片支持
- [ ] 视频播放
- [ ] 管理后台
- [ ] 视频水印保护
- [ ] 用户认证
- [ ] 学习进度追踪

## 课程数据格式

习题文件格式 (txt):
```
EXTERNAL_ID: 01_02
TYPE: single_choice
STEM: 计算 $1+2+3+...+100$ 的值
![题目](fig1)
OPTIONS: A. 5000|B. 5050|C. 5100|D. 5150
ANSWER: B
EXPLANATION: 使用等差数列求和公式...
```

## License

MIT

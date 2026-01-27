# 测试用例文档

> 版本: v1.0
> 日期: 2025-01-27

---

## 1. 测试环境配置

### 1.1 Mock 用户数据

```typescript
// 测试阶段使用的模拟用户
const mockUsers = {
  // 免费用户
  freeUser: {
    id: 'test-free-001',
    phone: '13800000001',
    nickname: '免费用户',
    role: 'student',
    is_premium: false,
  },
  // 付费用户
  premiumUser: {
    id: 'test-premium-001',
    phone: '13800000002',
    nickname: '付费用户',
    role: 'student',
    is_premium: true,
  },
  // 教师
  teacher: {
    id: 'test-teacher-001',
    phone: '13800000003',
    nickname: '测试教师',
    role: 'teacher',
    is_premium: true,
  },
};
```

### 1.2 测试数据

```typescript
// 种子数据 ID 约定
const testIds = {
  modules: {
    calc: 'module-calc-001',      // 计算模块
    geometry: 'module-geo-001',   // 几何模块
  },
  sessions: {
    free1: 'session-free-001',    // 免费课时1
    free2: 'session-free-002',    // 免费课时2
    paid1: 'session-paid-001',    // 付费课时1
  },
  questions: {
    single: 'question-single-001',   // 单选题
    multiple: 'question-multi-001',  // 多选题
    fillBlank: 'question-fill-001',  // 填空题
  },
};
```

---

## 2. Phase 1 测试用例: 基础框架

### TC-1.1 Docker 环境

| 用例ID | TC-1.1.1 |
|--------|----------|
| 名称 | PostgreSQL 容器启动 |
| 前置条件 | Docker 已安装 |
| 测试步骤 | 1. `docker-compose up -d`<br>2. `docker ps` |
| 预期结果 | postgres 容器状态为 running |

| 用例ID | TC-1.1.2 |
|--------|----------|
| 名称 | 数据库连接测试 |
| 前置条件 | 容器已启动 |
| 测试步骤 | `psql -h localhost -U mathcourse -d mathcourse` |
| 预期结果 | 成功连接数据库 |

### TC-1.2 后端启动

| 用例ID | TC-1.2.1 |
|--------|----------|
| 名称 | NestJS 开发服务器启动 |
| 前置条件 | 依赖已安装 |
| 测试步骤 | `cd backend && npm run start:dev` |
| 预期结果 | 控制台显示 "Nest application successfully started" |

| 用例ID | TC-1.2.2 |
|--------|----------|
| 名称 | 健康检查接口 |
| 前置条件 | 后端已启动 |
| 测试步骤 | `curl http://localhost:3000/api/v1/health` |
| 预期结果 | 返回 `{"status":"ok"}` |

### TC-1.3 前端启动

| 用例ID | TC-1.3.1 |
|--------|----------|
| 名称 | Vite 开发服务器启动 |
| 前置条件 | 依赖已安装 |
| 测试步骤 | `cd frontend && npm run dev` |
| 预期结果 | 控制台显示 "Local: http://localhost:5173" |

| 用例ID | TC-1.3.2 |
|--------|----------|
| 名称 | 首页访问 |
| 前置条件 | 前端已启动 |
| 测试步骤 | 浏览器访问 http://localhost:5173 |
| 预期结果 | 页面正常显示 |

### TC-1.4 数据库迁移

| 用例ID | TC-1.4.1 |
|--------|----------|
| 名称 | Prisma 迁移执行 |
| 前置条件 | 数据库已启动 |
| 测试步骤 | `npx prisma migrate dev --name init` |
| 预期结果 | 迁移成功，所有表已创建 |

| 用例ID | TC-1.4.2 |
|--------|----------|
| 名称 | 表结构验证 |
| 前置条件 | 迁移已执行 |
| 测试步骤 | `npx prisma studio` |
| 预期结果 | 可以看到 users, modules, sessions, questions 等表 |

---

## 3. Phase 2 测试用例: 课程数据与API

### TC-2.1 模块 API

| 用例ID | TC-2.1.1 |
|--------|----------|
| 名称 | 获取模块列表 |
| 请求 | `GET /api/v1/modules` |
| 预期响应 | ```json
{
  "success": true,
  "data": {
    "items": [
      {"id": "...", "name": "计算模块", "sort_order": 1},
      {"id": "...", "name": "几何模块", "sort_order": 2}
    ]
  }
}
``` |

| 用例ID | TC-2.1.2 |
|--------|----------|
| 名称 | 获取模块详情 |
| 请求 | `GET /api/v1/modules/:id` |
| 预期响应 | 返回模块详情，包含 description, icon, color |

| 用例ID | TC-2.1.3 |
|--------|----------|
| 名称 | 获取不存在的模块 |
| 请求 | `GET /api/v1/modules/invalid-id` |
| 预期响应 | `{"success": false, "error": {"code": "NOT_FOUND"}}` |

### TC-2.2 课时 API

| 用例ID | TC-2.2.1 |
|--------|----------|
| 名称 | 获取模块下课时列表 |
| 请求 | `GET /api/v1/modules/:moduleId/sessions` |
| 预期响应 | ```json
{
  "success": true,
  "data": {
    "items": [
      {"id": "...", "title": "交换律和结合律", "is_free": true},
      {"id": "...", "title": "乘法分配律", "is_free": true}
    ]
  }
}
``` |

| 用例ID | TC-2.2.2 |
|--------|----------|
| 名称 | 获取课时详情 |
| 请求 | `GET /api/v1/sessions/:id` |
| 预期响应 | 返回课时详情，包含 key_points, difficulty, video_duration |

| 用例ID | TC-2.2.3 |
|--------|----------|
| 名称 | 验证免费课时标记 |
| 请求 | `GET /api/v1/sessions/session-free-001` |
| 预期响应 | `is_free: true` |

| 用例ID | TC-2.2.4 |
|--------|----------|
| 名称 | 验证付费课时标记 |
| 请求 | `GET /api/v1/sessions/session-paid-001` |
| 预期响应 | `is_free: false` |

### TC-2.3 习题 API

| 用例ID | TC-2.3.1 |
|--------|----------|
| 名称 | 获取课时习题列表 |
| 请求 | `GET /api/v1/sessions/:sessionId/questions` |
| 预期响应 | 返回习题列表，不含答案 |

| 用例ID | TC-2.3.2 |
|--------|----------|
| 名称 | 习题列表不暴露答案 |
| 请求 | `GET /api/v1/sessions/:sessionId/questions` |
| 预期响应 | 返回数据中不包含 answer_json 和 explanation_html |

| 用例ID | TC-2.3.3 |
|--------|----------|
| 名称 | 提交正确答案 |
| 请求 | `POST /api/v1/questions/:id/submit` `{"answer": "B"}` |
| 预期响应 | `{"is_correct": true, "correct_answer": "B", "explanation_html": "..."}` |

| 用例ID | TC-2.3.4 |
|--------|----------|
| 名称 | 提交错误答案 |
| 请求 | `POST /api/v1/questions/:id/submit` `{"answer": "A"}` |
| 预期响应 | `{"is_correct": false, "correct_answer": "B", "explanation_html": "..."}` |

| 用例ID | TC-2.3.5 |
|--------|----------|
| 名称 | 提交填空题答案(多空) |
| 请求 | `POST /api/v1/questions/:id/submit` `{"answer": ["26", "40"]}` |
| 预期响应 | 返回每个空的正误判断 |

---

## 4. Phase 3 测试用例: 前端课程大纲页

### TC-3.1 页面布局

| 用例ID | TC-3.1.1 |
|--------|----------|
| 名称 | 左侧边栏显示 |
| 测试步骤 | 访问首页 |
| 预期结果 | 左侧显示课程信息、学习进度、课时列表 |

| 用例ID | TC-3.1.2 |
|--------|----------|
| 名称 | 右侧内容区显示 |
| 测试步骤 | 访问首页，点击任意课时 |
| 预期结果 | 右侧显示课时标题、知识点、视频预览区 |

| 用例ID | TC-3.1.3 |
|--------|----------|
| 名称 | 响应式布局 |
| 测试步骤 | 调整浏览器宽度到 768px |
| 预期结果 | 布局自动适应，侧边栏可收起 |

### TC-3.2 课时列表

| 用例ID | TC-3.2.1 |
|--------|----------|
| 名称 | 模块折叠展开 |
| 测试步骤 | 点击模块标题 |
| 预期结果 | 模块下的课时列表展开/收起 |

| 用例ID | TC-3.2.2 |
|--------|----------|
| 名称 | 免费课时显示 |
| 测试步骤 | 查看课时列表 |
| 预期结果 | 免费课时显示正常，无锁定图标 |

| 用例ID | TC-3.2.3 |
|--------|----------|
| 名称 | 付费课时显示(未付费) |
| 测试步骤 | 设置 mockUser.is_premium = false，查看课时列表 |
| 预期结果 | 付费课时显示锁定图标 🔒 |

| 用例ID | TC-3.2.4 |
|--------|----------|
| 名称 | 课时搜索 |
| 测试步骤 | 在搜索框输入 "分数" |
| 预期结果 | 只显示标题包含"分数"的课时 |

### TC-3.3 课时详情

| 用例ID | TC-3.3.1 |
|--------|----------|
| 名称 | 知识点显示 |
| 测试步骤 | 点击课时 |
| 预期结果 | 右侧显示该课时的核心知识点列表 |

| 用例ID | TC-3.3.2 |
|--------|----------|
| 名称 | 难度显示 |
| 测试步骤 | 点击课时 |
| 预期结果 | 显示难度星级 (如 ⭐⭐) |

| 用例ID | TC-3.3.3 |
|--------|----------|
| 名称 | 开始学习按钮 |
| 测试步骤 | 点击免费课时，点击"开始学习" |
| 预期结果 | 跳转到课时详情页 `/session/:id` |

---

## 5. Phase 4 测试用例: 视频播放

### TC-4.1 视频播放器

| 用例ID | TC-4.1.1 |
|--------|----------|
| 名称 | 视频加载 |
| 测试步骤 | 进入课时详情页 |
| 预期结果 | 视频播放器加载，显示视频封面 |

| 用例ID | TC-4.1.2 |
|--------|----------|
| 名称 | 视频播放 |
| 测试步骤 | 点击播放按钮 |
| 预期结果 | 视频开始播放 |

| 用例ID | TC-4.1.3 |
|--------|----------|
| 名称 | 倍速播放 |
| 测试步骤 | 切换播放速度到 1.5x |
| 预期结果 | 视频以 1.5 倍速播放 |

| 用例ID | TC-4.1.4 |
|--------|----------|
| 名称 | 全屏播放 |
| 测试步骤 | 点击全屏按钮 |
| 预期结果 | 视频进入全屏模式 |

### TC-4.2 签名 URL

| 用例ID | TC-4.2.1 |
|--------|----------|
| 名称 | 获取签名 URL |
| 请求 | `GET /api/v1/sessions/:id/video` |
| 预期响应 | 返回 signed_url 和 expires_at |

| 用例ID | TC-4.2.2 |
|--------|----------|
| 名称 | 签名 URL 有效性 |
| 测试步骤 | 使用返回的 signed_url 访问视频 |
| 预期结果 | 视频可以播放 |

| 用例ID | TC-4.2.3 |
|--------|----------|
| 名称 | 签名 URL 过期 |
| 测试步骤 | 等待 URL 过期后访问 |
| 预期结果 | 返回 403 错误，前端自动刷新 URL |

### TC-4.3 进度记录

| 用例ID | TC-4.3.1 |
|--------|----------|
| 名称 | 进度自动保存 |
| 测试步骤 | 播放视频到 5:00，关闭页面 |
| 预期结果 | localStorage 保存进度 300 秒 |

| 用例ID | TC-4.3.2 |
|--------|----------|
| 名称 | 断点续播 |
| 测试步骤 | 重新打开课时页面 |
| 预期结果 | 视频自动定位到 5:00 位置 |

---

## 6. Phase 5 测试用例: 习题系统

### TC-5.1 公式渲染

| 用例ID | TC-5.1.1 |
|--------|----------|
| 名称 | LaTeX 行内公式 |
| 测试数据 | `计算：$\frac{1}{2} + \frac{1}{3}$` |
| 预期结果 | 公式正确渲染为分数形式 |

| 用例ID | TC-5.1.2 |
|--------|----------|
| 名称 | LaTeX 复杂公式 |
| 测试数据 | `$\sqrt{x^2 + y^2}$` |
| 预期结果 | 根号和上标正确渲染 |

### TC-5.2 题型渲染

| 用例ID | TC-5.2.1 |
|--------|----------|
| 名称 | 单选题显示 |
| 测试步骤 | 查看单选题 |
| 预期结果 | 显示题干和 A/B/C/D 四个选项，单选按钮 |

| 用例ID | TC-5.2.2 |
|--------|----------|
| 名称 | 多选题显示 |
| 测试步骤 | 查看多选题 |
| 预期结果 | 显示题干和选项，复选框 |

| 用例ID | TC-5.2.3 |
|--------|----------|
| 名称 | 填空题显示 |
| 测试步骤 | 查看填空题 |
| 预期结果 | 显示题干，空位显示输入框 |

| 用例ID | TC-5.2.4 |
|--------|----------|
| 名称 | 带图片题目 |
| 测试步骤 | 查看带图片的题目 |
| 预期结果 | 图片正确显示 |

### TC-5.3 答题交互

| 用例ID | TC-5.3.1 |
|--------|----------|
| 名称 | 选择答案 |
| 测试步骤 | 点击选项 B |
| 预期结果 | 选项 B 被选中，显示高亮 |

| 用例ID | TC-5.3.2 |
|--------|----------|
| 名称 | 提交答案 |
| 测试步骤 | 选择答案后点击"提交" |
| 预期结果 | 显示判断结果和解析 |

| 用例ID | TC-5.3.3 |
|--------|----------|
| 名称 | 正确答案反馈 |
| 测试步骤 | 提交正确答案 |
| 预期结果 | 显示绿色 ✓，"回答正确" |

| 用例ID | TC-5.3.4 |
|--------|----------|
| 名称 | 错误答案反馈 |
| 测试步骤 | 提交错误答案 |
| 预期结果 | 显示红色 ✗，"回答错误"，显示正确答案 |

| 用例ID | TC-5.3.5 |
|--------|----------|
| 名称 | 解析展示 |
| 测试步骤 | 提交答案后查看解析 |
| 预期结果 | 解析区域显示，公式正确渲染 |

---

## 7. Phase 6 测试用例: 管理后台

### TC-6.1 课时管理

| 用例ID | TC-6.1.1 |
|--------|----------|
| 名称 | 课时列表显示 |
| 测试步骤 | 访问 /admin/sessions |
| 预期结果 | 显示所有课时，包含标题、模块、视频状态 |

| 用例ID | TC-6.1.2 |
|--------|----------|
| 名称 | 绑定视频 |
| 请求 | `POST /api/v1/admin/sessions/:id/video` `{"video_storage_key": "videos/session-01.mp4"}` |
| 预期结果 | 绑定成功，课时显示"视频已绑定" |

### TC-6.2 习题导入

| 用例ID | TC-6.2.1 |
|--------|----------|
| 名称 | 上传 txt 文件 |
| 测试步骤 | 选择 01_01.txt 上传 |
| 预期结果 | 文件上传成功，显示解析预览 |

| 用例ID | TC-6.2.2 |
|--------|----------|
| 名称 | 上传图片文件 |
| 测试步骤 | 选择 01_01_fig1.png 上传 |
| 预期结果 | 图片上传成功 |

| 用例ID | TC-6.2.3 |
|--------|----------|
| 名称 | 导入预览 |
| 测试步骤 | 上传文件后查看预览 |
| 预期结果 | 显示解析后的题目内容，公式正确渲染 |

| 用例ID | TC-6.2.4 |
|--------|----------|
| 名称 | 确认导入 |
| 测试步骤 | 点击"确认导入" |
| 预期结果 | 导入成功，显示导入数量 |

| 用例ID | TC-6.2.5 |
|--------|----------|
| 名称 | 导入错误处理 |
| 测试步骤 | 上传格式错误的文件 |
| 预期结果 | 显示错误提示，说明哪些字段缺失 |

---

## 8. Phase 7 测试用例: 水印组件

### TC-7.1 水印显示

| 用例ID | TC-7.1.1 |
|--------|----------|
| 名称 | 水印内容正确 |
| 测试步骤 | 进入视频页面 |
| 预期结果 | 水印显示"测试用户 2025-01-27" |

| 用例ID | TC-7.1.2 |
|--------|----------|
| 名称 | 水印样式 |
| 测试步骤 | 查看水印 |
| 预期结果 | 半透明、倾斜 -25°、重复平铺 |

| 用例ID | TC-7.1.3 |
|--------|----------|
| 名称 | 水印覆盖视频 |
| 测试步骤 | 播放视频 |
| 预期结果 | 水印覆盖在视频上方 |

### TC-7.2 水印防护

| 用例ID | TC-7.2.1 |
|--------|----------|
| 名称 | 删除水印自动恢复 |
| 测试步骤 | F12 删除水印 DOM 元素 |
| 预期结果 | 水印自动重新出现 |

| 用例ID | TC-7.2.2 |
|--------|----------|
| 名称 | 修改样式自动恢复 |
| 测试步骤 | F12 修改水印 opacity 为 0 |
| 预期结果 | 样式自动恢复 |

| 用例ID | TC-7.2.3 |
|--------|----------|
| 名称 | 定时器检测 |
| 测试步骤 | 停止 MutationObserver，删除水印 |
| 预期结果 | 5 秒内水印恢复 |

---

## 9. Phase 8 测试用例: 用户认证

### TC-8.1 短信验证码

| 用例ID | TC-8.1.1 |
|--------|----------|
| 名称 | 发送验证码 |
| 请求 | `POST /api/v1/auth/sms/send` `{"phone": "13800138000"}` |
| 预期结果 | 返回成功，验证码已发送 |

| 用例ID | TC-8.1.2 |
|--------|----------|
| 名称 | 验证码频率限制 |
| 测试步骤 | 60 秒内重复发送 |
| 预期结果 | 返回 SMS_RATE_LIMIT 错误 |

| 用例ID | TC-8.1.3 |
|--------|----------|
| 名称 | 验证码登录 |
| 请求 | `POST /api/v1/auth/sms/verify` `{"phone": "13800138000", "code": "123456"}` |
| 预期结果 | 返回 token 和用户信息 |

| 用例ID | TC-8.1.4 |
|--------|----------|
| 名称 | 验证码错误 |
| 请求 | `POST /api/v1/auth/sms/verify` `{"phone": "13800138000", "code": "000000"}` |
| 预期结果 | 返回 INVALID_CODE 错误 |

### TC-8.2 JWT 认证

| 用例ID | TC-8.2.1 |
|--------|----------|
| 名称 | 获取当前用户 |
| 请求 | `GET /api/v1/auth/me` (带 Bearer Token) |
| 预期结果 | 返回当前用户信息 |

| 用例ID | TC-8.2.2 |
|--------|----------|
| 名称 | 未授权访问 |
| 请求 | `GET /api/v1/auth/me` (无 Token) |
| 预期结果 | 返回 UNAUTHORIZED 错误 |

| 用例ID | TC-8.2.3 |
|--------|----------|
| 名称 | Token 过期 |
| 请求 | 使用过期 Token 访问 |
| 预期结果 | 返回 UNAUTHORIZED 错误 |

### TC-8.3 权限控制

| 用例ID | TC-8.3.1 |
|--------|----------|
| 名称 | 免费用户访问免费内容 |
| 测试步骤 | 免费用户访问免费课时 |
| 预期结果 | 正常访问 |

| 用例ID | TC-8.3.2 |
|--------|----------|
| 名称 | 免费用户访问付费内容 |
| 测试步骤 | 免费用户访问付费课时视频 |
| 预期结果 | 返回 PREMIUM_REQUIRED 错误 |

| 用例ID | TC-8.3.3 |
|--------|----------|
| 名称 | 付费用户访问付费内容 |
| 测试步骤 | 付费用户访问付费课时视频 |
| 预期结果 | 正常访问 |

| 用例ID | TC-8.3.4 |
|--------|----------|
| 名称 | 普通用户访问管理后台 |
| 测试步骤 | 学生访问 /admin/* |
| 预期结果 | 返回 FORBIDDEN 或跳转首页 |

---

## 10. Phase 9 测试用例: 学习进度

### TC-9.1 进度记录

| 用例ID | TC-9.1.1 |
|--------|----------|
| 名称 | 记录视频进度 |
| 请求 | `POST /api/v1/progress/:sessionId/video` `{"video_progress": 300}` |
| 预期结果 | 进度保存成功 |

| 用例ID | TC-9.1.2 |
|--------|----------|
| 名称 | 标记视频完成 |
| 请求 | `POST /api/v1/progress/:sessionId/video` `{"video_progress": 1800, "video_completed": true}` |
| 预期结果 | video_completed 设为 true |

| 用例ID | TC-9.1.3 |
|--------|----------|
| 名称 | 标记练习完成 |
| 请求 | `POST /api/v1/progress/:sessionId/practice` `{"practice_completed": true}` |
| 预期结果 | practice_completed 设为 true |

| 用例ID | TC-9.1.4 |
|--------|----------|
| 名称 | 课时自动完成 |
| 测试步骤 | video_completed 和 practice_completed 都为 true |
| 预期结果 | is_completed 自动设为 true |

### TC-9.2 进度统计

| 用例ID | TC-9.2.1 |
|--------|----------|
| 名称 | 获取进度概览 |
| 请求 | `GET /api/v1/progress` |
| 预期结果 | 返回已完成课时数、总学习时长等 |

| 用例ID | TC-9.2.2 |
|--------|----------|
| 名称 | 完成率计算 |
| 测试步骤 | 完成 27/60 课时 |
| 预期结果 | 显示 45% 完成率 |

---

## 11. 自动化测试脚本

### 11.1 API 测试 (使用 curl)

```bash
#!/bin/bash
# tests/api-test.sh

BASE_URL="http://localhost:3000/api/v1"

echo "=== Phase 2 API Tests ==="

# TC-2.1.1 获取模块列表
echo -n "TC-2.1.1 获取模块列表: "
response=$(curl -s "$BASE_URL/modules")
if echo "$response" | grep -q '"success":true'; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

# TC-2.2.1 获取课时列表
echo -n "TC-2.2.1 获取课时列表: "
response=$(curl -s "$BASE_URL/modules/module-calc-001/sessions")
if echo "$response" | grep -q '"success":true'; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

# TC-2.3.3 提交正确答案
echo -n "TC-2.3.3 提交正确答案: "
response=$(curl -s -X POST "$BASE_URL/questions/question-single-001/submit" \
  -H "Content-Type: application/json" \
  -d '{"answer": "B"}')
if echo "$response" | grep -q '"is_correct":true'; then
  echo "✓ PASS"
else
  echo "✗ FAIL"
fi

echo "=== Tests Complete ==="
```

### 11.2 前端 E2E 测试 (Playwright)

```typescript
// tests/e2e/course.spec.ts
import { test, expect } from '@playwright/test';

test.describe('课程大纲页', () => {
  test('TC-3.1.1 左侧边栏显示', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.sidebar')).toBeVisible();
    await expect(page.locator('.session-list')).toBeVisible();
  });

  test('TC-3.2.1 模块折叠展开', async ({ page }) => {
    await page.goto('/');
    const moduleHeader = page.locator('.module-header').first();
    await moduleHeader.click();
    await expect(page.locator('.module-sessions').first()).toBeHidden();
    await moduleHeader.click();
    await expect(page.locator('.module-sessions').first()).toBeVisible();
  });

  test('TC-3.2.4 课时搜索', async ({ page }) => {
    await page.goto('/');
    await page.fill('.search-input', '分数');
    await expect(page.locator('.session-item')).toHaveCount(2);
  });
});

test.describe('习题系统', () => {
  test('TC-5.1.1 LaTeX 公式渲染', async ({ page }) => {
    await page.goto('/session/session-free-001/practice');
    await expect(page.locator('.katex')).toBeVisible();
  });

  test('TC-5.3.2 提交答案', async ({ page }) => {
    await page.goto('/session/session-free-001/practice');
    await page.click('.option-B');
    await page.click('.submit-btn');
    await expect(page.locator('.result')).toBeVisible();
  });
});
```

---

## 12. 测试数据准备

### 种子数据脚本

```typescript
// backend/prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 创建模块
  const calcModule = await prisma.module.create({
    data: {
      id: 'module-calc-001',
      name: '计算模块',
      description: '基础运算与计算技巧',
      icon: 'calculator',
      color: '#6366F1',
      sortOrder: 1,
    },
  });

  // 创建课时
  const session1 = await prisma.session.create({
    data: {
      id: 'session-free-001',
      moduleId: calcModule.id,
      title: '交换律和结合律',
      subtitle: '加法交换律、结合律的理解与应用',
      keyPoints: ['加法交换律', '加法结合律', '乘法交换律', '乘法结合律'],
      difficulty: 2,
      isFree: true,
      sortOrder: 1,
    },
  });

  // 创建习题
  await prisma.question.create({
    data: {
      id: 'question-single-001',
      sessionId: session1.id,
      externalId: '01_01',
      type: 'single_choice',
      stemHtml: '计算：$25 \\times 17 \\times 4 = $ ___',
      optionsJson: { A: '1500', B: '1600', C: '1700', D: '1800' },
      answerJson: 'C',
      explanationHtml: '运用乘法交换律：$25 \\times 4 \\times 17 = 100 \\times 17 = 1700$',
      difficulty: 2,
      tags: ['乘法交换律', '简便计算'],
      sortOrder: 1,
    },
  });

  console.log('Seed data created successfully');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

运行种子数据：
```bash
npx prisma db seed
```

---

## 13. 测试检查清单

### 每个 Phase 完成后检查

- [ ] 所有测试用例通过
- [ ] 无控制台错误
- [ ] 代码已提交到 Git
- [ ] 文档已更新
- [ ] DevPlan.md 进度已更新

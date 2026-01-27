# 数据库设计文档

> 版本: v1.2
> 日期: 2025-01-27
> 数据库: PostgreSQL 15+ (部署在 Render)

---

## 1. ER 图

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              数据库 ER 图 (简化版)                               │
├─────────────────────────────────────────────────────────────────────────────────┤
│                                                                                 │
│  ┌─────────────────┐                                                            │
│  │   sms_codes     │  短信验证码 (可选用Redis替代)                               │
│  │─────────────────│                                                            │
│  │ id              │                                                            │
│  │ phone           │                                                            │
│  │ code            │                                                            │
│  │ expires_at      │                                                            │
│  │ used            │                                                            │
│  └─────────────────┘                                                            │
│                                                                                 │
│  ┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐   │
│  │     modules     │ 1     N │    sessions     │ 1     N │    questions    │   │
│  │─────────────────│─────────│─────────────────│─────────│─────────────────│   │
│  │ id          PK  │         │ id          PK  │         │ id          PK  │   │
│  │ name            │         │ module_id   FK  │◀────────│ session_id  FK  │   │
│  │ description     │         │ title           │         │ external_id     │   │
│  │ icon            │         │ subtitle        │         │ type            │   │
│  │ color           │         │ key_points  JSON│         │ stem_html       │   │
│  │ sort_order      │         │ video_storage_key         │ options_json    │   │
│  │ created_at      │         │ video_duration  │         │ answer_json     │   │
│  │ updated_at      │         │ difficulty      │         │ explanation_html│   │
│  └─────────────────┘         │ is_free         │         │ difficulty      │   │
│                              │ sort_order      │         │ tags        []  │   │
│                              │ created_at      │         │ sort_order      │   │
│                              │ updated_at      │         │ created_at      │   │
│                              └────────┬────────┘         │ updated_at      │   │
│                                       │                  └────────┬────────┘   │
│                                       │                           │            │
│                                       │                           │            │
│                                       │ N                         │ N          │
│                                       │                           │            │
│  ┌─────────────────┐         ┌────────▼────────┐         ┌────────▼────────┐   │
│  │      users      │ 1     N │    progress     │         │  user_answers   │   │
│  │─────────────────│─────────│─────────────────│         │─────────────────│   │
│  │ id          PK  │         │ id          PK  │         │ id          PK  │   │
│  │ phone       UQ  │         │ user_id     FK  │◀────────│ user_id     FK  │   │
│  │ nickname        │◀────────│ session_id  FK  │         │ question_id FK  │   │
│  │ email       UQ  │         │ video_progress  │         │ answer_json     │   │
│  │ avatar_url      │         │ video_completed │         │ is_correct      │   │
│  │ role            │         │ practice_completed        │ created_at      │   │
│  │ is_premium      │         │ is_completed    │         └─────────────────┘   │
│  │ premium_expires │         │ completed_at    │                               │
│  │ last_login_at   │         │ created_at      │                               │
│  │ created_at      │         │ updated_at      │                               │
│  │ updated_at      │         └─────────────────┘                               │
│  └────────┬────────┘                                                           │
│           │                                                                    │
│           │ 1                                                                  │
│           │                                                                    │
│           │ N                                                                  │
│  ┌────────▼────────┐                                                           │
│  │   access_logs   │                                                           │
│  │─────────────────│                                                           │
│  │ id          PK  │                                                           │
│  │ user_id     FK  │  (可为null,游客访问)                                        │
│  │ action          │                                                           │
│  │ resource_type   │                                                           │
│  │ resource_id     │                                                           │
│  │ ip_address      │                                                           │
│  │ user_agent      │                                                           │
│  │ extra_data  JSON│                                                           │
│  │ created_at      │                                                           │
│  └─────────────────┘                                                           │
│                                                                                 │
└─────────────────────────────────────────────────────────────────────────────────┘

图例:
  PK = Primary Key (主键)
  FK = Foreign Key (外键)
  UQ = Unique (唯一约束)
  1:N = 一对多关系
```

---

## 2. 表结构详细说明

### 2.1 users (用户表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| phone | VARCHAR(20) | UNIQUE, NOT NULL | 手机号 |
| nickname | VARCHAR(50) | NULL | 昵称 |
| email | VARCHAR(255) | UNIQUE, NULL | 邮箱(可选) |
| avatar_url | VARCHAR(500) | NULL | 头像URL |
| role | ENUM | NOT NULL, DEFAULT 'student' | student/teacher/admin |
| is_premium | BOOLEAN | NOT NULL, DEFAULT false | 是否付费用户 |
| premium_expires_at | TIMESTAMP | NULL | 付费到期(永久制为null) |
| last_login_at | TIMESTAMP | NULL | 最后登录时间 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

### 2.2 sms_codes (短信验证码表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| phone | VARCHAR(20) | NOT NULL | 手机号 |
| code | VARCHAR(6) | NOT NULL | 6位验证码 |
| expires_at | TIMESTAMP | NOT NULL | 过期时间 |
| used | BOOLEAN | DEFAULT false | 是否已使用 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |

### 2.3 modules (模块表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| name | VARCHAR(100) | NOT NULL | 模块名称 |
| description | TEXT | NULL | 模块描述 |
| icon | VARCHAR(50) | NULL | 图标名称 |
| color | VARCHAR(20) | NULL | 主题色(HEX) |
| sort_order | INT | DEFAULT 0 | 排序 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

### 2.4 sessions (课时表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| module_id | UUID | FK → modules.id | 所属模块 |
| title | VARCHAR(200) | NOT NULL | 课时标题 |
| subtitle | TEXT | NULL | 副标题/简介 |
| key_points | JSONB | NULL | 核心知识点数组 |
| video_storage_key | VARCHAR(500) | NULL | Cloudflare R2对象Key |
| video_duration | INT | NULL | 视频时长(秒) |
| difficulty | INT | DEFAULT 1 | 难度(1-5) |
| is_free | BOOLEAN | DEFAULT false | 是否免费 |
| sort_order | INT | DEFAULT 0 | 排序 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

### 2.5 questions (习题表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| session_id | UUID | FK → sessions.id | 所属课时 |
| external_id | VARCHAR(50) | NULL | 外部ID(如01_01) |
| type | ENUM | NOT NULL | single_choice/multiple_choice/fill_blank |
| stem_html | TEXT | NOT NULL | 题干(支持HTML+LaTeX+图片URL) |
| options_json | JSONB | NULL | 选项 {"A":"...", "B":"..."} |
| answer_json | JSONB | NOT NULL | 答案(字符串或数组) |
| explanation_html | TEXT | NULL | 解析(支持HTML+LaTeX) |
| difficulty | INT | NULL | 难度等级(1-5)，NULL时继承课时难度 |
| tags | TEXT[] | NULL | 知识点标签数组 |
| sort_order | INT | DEFAULT 0 | 排序 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

### 2.6 user_answers (用户答题记录)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| user_id | UUID | FK → users.id | 用户ID |
| question_id | UUID | FK → questions.id | 题目ID |
| answer_json | JSONB | NOT NULL | 用户答案 |
| is_correct | BOOLEAN | NOT NULL | 是否正确 |
| created_at | TIMESTAMP | NOT NULL | 提交时间 |

### 2.7 progress (学习进度表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| user_id | UUID | FK → users.id | 用户ID |
| session_id | UUID | FK → sessions.id | 课时ID |
| video_progress | INT | DEFAULT 0 | 视频观看进度(秒) |
| video_completed | BOOLEAN | DEFAULT false | 视频是否看完 |
| practice_completed | BOOLEAN | DEFAULT false | 练习是否完成 |
| is_completed | BOOLEAN | DEFAULT false | 课时是否完成 |
| completed_at | TIMESTAMP | NULL | 完成时间 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

**唯一约束**: (user_id, session_id)

### 2.8 access_logs (访问日志表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| user_id | UUID | FK → users.id, NULL | 用户ID(游客为空) |
| action | ENUM | NOT NULL | 操作类型 |
| resource_type | VARCHAR(50) | NULL | 资源类型 |
| resource_id | UUID | NULL | 资源ID |
| ip_address | VARCHAR(50) | NULL | IP地址 |
| user_agent | TEXT | NULL | UA |
| extra_data | JSONB | NULL | 额外数据 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |

---

## 3. 枚举类型

### UserRole (用户角色)
```
student  - 学生
teacher  - 教师
admin    - 管理员
```

### QuestionType (题目类型)
```
single_choice    - 单选题
multiple_choice  - 多选题
fill_blank       - 填空题
```

### LogAction (日志操作类型)
```
login           - 登录
logout          - 登出
view_session    - 查看课时
play_video      - 播放视频
submit_answer   - 提交答案
import_question - 导入习题
update_premium  - 更新付费状态
```

---

## 4. 索引设计

```sql
-- users
CREATE UNIQUE INDEX idx_users_phone ON users(phone);
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- sms_codes
CREATE INDEX idx_sms_codes_phone_code ON sms_codes(phone, code);
CREATE INDEX idx_sms_codes_expires ON sms_codes(expires_at);

-- modules
CREATE INDEX idx_modules_sort ON modules(sort_order);

-- sessions
CREATE INDEX idx_sessions_module ON sessions(module_id);
CREATE INDEX idx_sessions_module_sort ON sessions(module_id, sort_order);
CREATE INDEX idx_sessions_is_free ON sessions(is_free);

-- questions
CREATE INDEX idx_questions_session ON questions(session_id);
CREATE INDEX idx_questions_session_sort ON questions(session_id, sort_order);
CREATE INDEX idx_questions_difficulty ON questions(difficulty);
CREATE INDEX idx_questions_tags ON questions USING GIN(tags);

-- user_answers
CREATE INDEX idx_user_answers_user ON user_answers(user_id);
CREATE INDEX idx_user_answers_question ON user_answers(question_id);
CREATE INDEX idx_user_answers_user_question ON user_answers(user_id, question_id);

-- progress
CREATE INDEX idx_progress_user ON progress(user_id);
CREATE INDEX idx_progress_session ON progress(session_id);
CREATE UNIQUE INDEX idx_progress_user_session ON progress(user_id, session_id);

-- access_logs
CREATE INDEX idx_logs_user ON access_logs(user_id);
CREATE INDEX idx_logs_action ON access_logs(action);
CREATE INDEX idx_logs_created ON access_logs(created_at);
```

---

## 5. 数据示例

### 模块数据
```json
{
  "id": "module-calculation",
  "name": "计算模块",
  "description": "基础运算与计算技巧",
  "icon": "calculator",
  "color": "#6366F1",
  "sort_order": 1
}
```

### 课时数据
```json
{
  "id": "session-001",
  "module_id": "module-calculation",
  "title": "分数加减法的速算与技巧",
  "subtitle": "通分技巧、裂项法的初步应用",
  "key_points": ["通分技巧", "裂项法初步", "整数部分提取"],
  "video_storage_key": "videos/grade3/session-001.mp4",
  "video_duration": 1800,
  "difficulty": 2,
  "is_free": true,
  "sort_order": 1
}
```

### 习题数据
```json
{
  "id": "q-001-01",
  "session_id": "session-001",
  "external_id": "01_01",
  "type": "single_choice",
  "stem_html": "计算：$\\frac{1}{2} + \\frac{1}{3} + \\frac{1}{6} = $ ___",
  "options_json": {
    "A": "$\\frac{1}{2}$",
    "B": "$1$",
    "C": "$\\frac{5}{6}$",
    "D": "$\\frac{2}{3}$"
  },
  "answer_json": "B",
  "explanation_html": "通分后相加：$\\frac{3}{6} + \\frac{2}{6} + \\frac{1}{6} = \\frac{6}{6} = 1$",
  "difficulty": 2,
  "tags": ["通分", "分数加法"]
}
```

---

## 6. 备注

1. **永久制付费**: `premium_expires_at` 为 `null` 表示永久有效
2. **视频完成判定**: `video_progress >= video_duration * 0.95` 时可标记为完成
3. **课时完成判定**: `video_completed = true AND practice_completed = true`
4. **验证码缓存**: 生产环境建议用 Redis/Upstash 替代 `sms_codes` 表

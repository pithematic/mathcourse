# 小学奥数网络课程平台 PRD

> 产品需求文档 (Product Requirements Document)
>
> 版本: v1.0
>
> 日期: 2025-01-25
>
> 编写: Claude Code

---

## 目录

1. [项目概述](#1-项目概述)
2. [用户角色与权限](#2-用户角色与权限)
3. [功能模块详述](#3-功能模块详述)
4. [数据模型设计](#4-数据模型设计)
5. [API接口设计](#5-api接口设计)
6. [页面原型设计](#6-页面原型设计)
7. [技术架构](#7-技术架构)
8. [非功能性需求](#8-非功能性需求)
9. [开发计划](#9-开发计划)
10. [附录](#10-附录)

---

## 1. 项目概述

### 1.1 产品定位

面向小学3年级学生的奥数录播课程学习平台，类似Coursera的在线教育系统，提供系统化的数学思维训练课程。

### 1.2 课程规模

| 指标 | 数值 |
|------|------|
| 目标年级 | 小学3年级 |
| 课程总时长 | 30小时 |
| 课时数量 | 60节 |
| 单节时长 | 约30分钟 |
| 模块划分 | 按知识点分组(如：计算模块、几何模块等) |

### 1.3 核心价值

- **系统性**: 60节课覆盖3年级奥数核心知识点
- **可追踪**: 学习进度实时记录，方便家长监督
- **交互性**: 每节课配套练习题，学练结合
- **安全性**: 水印防盗录，保护课程版权

### 1.4 项目范围

| 包含 | 不包含 |
|------|--------|
| 用户注册/登录 | 直播功能 |
| 课程浏览与学习 | 在线答疑 |
| 视频点播(MP4) | 社区讨论 |
| 练习题与答案 | 移动端APP |
| 学习进度记录 | 智能推荐算法 |
| 教师后台管理 | 自动批改(主观题) |
| 付费权限控制 | 在线支付集成 |

---

## 2. 用户角色与权限

### 2.1 角色定义

```
┌─────────────────────────────────────────────────────────────────────┐
│                          用户角色层级                               │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│    ┌──────────┐                                                     │
│    │  管理员  │  ← 最高权限，系统管理                               │
│    └────┬─────┘                                                     │
│         │                                                           │
│    ┌────▼─────┐                                                     │
│    │   教师   │  ← 内容管理，开通付费                               │
│    └────┬─────┘                                                     │
│         │                                                           │
│    ┌────▼─────┐     ┌──────────┐                                   │
│    │ 付费学生 │ ←── │ 免费学生 │  ← 基础访问                       │
│    └──────────┘     └──────────┘                                   │
│                                                                     │
│    ┌──────────┐                                                     │
│    │   游客   │  ← 仅预览，不可学习                                 │
│    └──────────┘                                                     │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 权限矩阵

| 功能 | 游客 | 免费学生 | 付费学生 | 教师 | 管理员 |
|------|:----:|:--------:|:--------:|:----:|:------:|
| 查看课程大纲 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 预览课程介绍 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 学习免费课时(1-5) | ✗ | ✓ | ✓ | ✓ | ✓ |
| 学习付费课时(6-60) | ✗ | ✗ | ✓ | ✓ | ✓ |
| 做练习题 | ✗ | ✓ | ✓ | ✓ | ✓ |
| 查看学习进度 | ✗ | ✓ | ✓ | ✓ | ✓ |
| 导入题目/视频 | ✗ | ✗ | ✗ | ✓ | ✓ |
| 导入知识点 | ✗ | ✗ | ✗ | ✓ | ✓ |
| 管理用户付费状态 | ✗ | ✗ | ✗ | ✓ | ✓ |
| 查看访问日志 | ✗ | ✗ | ✗ | ✗ | ✓ |
| 管理用户账号 | ✗ | ✗ | ✗ | ✗ | ✓ |

### 2.3 付费模式

```
┌─────────────────────────────────────────────────────────────────────┐
│                         付费模式设计                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                     │
│   免费内容                     付费内容                             │
│   ┌─────────────────┐         ┌─────────────────────────────────┐  │
│   │ 第1-5节课时     │         │ 第6-60节课时                    │  │
│   │ · 完整视频      │         │ · 完整视频                      │  │
│   │ · 练习题        │   ───▶  │ · 练习题                        │  │
│   │ · 答案解析      │  付费   │ · 答案解析                      │  │
│   └─────────────────┘  解锁   └─────────────────────────────────┘  │
│                                                                     │
│   付费方式: 手动审核                                                │
│   ┌─────────────────────────────────────────────────────────────┐  │
│   │ 1. 用户联系教师 (微信/电话/邮件)                            │  │
│   │ 2. 用户完成付款 (转账/红包)                                 │  │
│   │ 3. 教师在后台手动开通用户的付费权限                         │  │
│   │ 4. 用户刷新页面即可访问全部课程                             │  │
│   └─────────────────────────────────────────────────────────────┘  │
│                                                                     │
│   未来扩展: 可集成微信支付/支付宝自动开通                          │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 3. 功能模块详述

### 3.1 用户系统

#### 3.1.1 注册（手机号验证码）

```
输入字段:
┌────────────────────────────────────────┐
│  手机号*     [________________]        │
│  验证码*     [____] [发送验证码]        │
│                                        │
│  [✓] 我已阅读并同意《用户协议》        │
│                                        │
│      [ 登录 / 注册 ]                   │
└────────────────────────────────────────┘

校验规则:
- 手机号: 11位手机号格式，唯一
- 验证码: 6位数字，有效期5分钟
- 首次验证通过即自动注册
```

#### 3.1.2 登录（手机号验证码）

```
┌────────────────────────────────────────┐
│  手机号      [________________]        │
│  验证码      [____] [发送验证码]        │
│                                        │
│         [ 登录 ]                       │
└────────────────────────────────────────┘

安全机制:
- 单号码/单IP短信发送频率限制
- 验证码5分钟有效，错误次数限制
- JWT Token有效期: 7天(记住我) / 24小时
```

#### 3.1.3 个人中心

```
┌────────────────────────────────────────────────────────────┐
│  个人信息                                                  │
│  ├─ 头像上传                                               │
│  ├─ 昵称修改                                               │
│  ├─ 手机号更换(短信验证)                                   │
│  └─ 邮箱绑定(可选)                                         │
│                                                            │
│  学习统计                                                  │
│  ├─ 已完成课时: 27/60                                      │
│  ├─ 总学习时长: 13.5小时                                   │
│  ├─ 练习题正确率: 78%                                      │
│  └─ 最近学习: 分数加减法的速算与技巧                       │
│                                                            │
│  账号状态                                                  │
│  ├─ 账号类型: 付费用户 / 免费用户                          │
│  └─ 付费到期: 永久 / 2025-12-31                            │
└────────────────────────────────────────────────────────────┘
```

### 3.2 课程系统

#### 3.2.1 课程大纲页

参考 `intro.png` 设计，包含以下区域:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  顶部导航栏                                                                 │
│  [Logo] 小学奥数课程        [搜索]     [个人中心] [退出]                    │
├────────────────────────┬────────────────────────────────────────────────────┤
│                        │                                                    │
│  左侧边栏              │  右侧内容区                                        │
│  ┌──────────────────┐  │  ┌──────────────────────────────────────────────┐  │
│  │ 课程信息         │  │  │ 选中课时标题                                 │  │
│  │ 小学奥数课程大纲 │  │  │ 副标题描述                                   │  │
│  │ 60个章节·30小时  │  │  │                                              │  │
│  ├──────────────────┤  │  │ [基本知识点] [智能课纲] [AI习题]  <Tab切换>  │  │
│  │ 学习进度         │  │  └──────────────────────────────────────────────┘  │
│  │ ███████░░░ 45%   │  │                                                    │
│  │ 已完成 27/60     │  │  ┌────────────────────┐  ┌────────────────────┐   │
│  ├──────────────────┤  │  │ 核心考点           │  │ 录播参数           │   │
│  │ 搜索框           │  │  │ ✓ 知识点1         │  │ 建议时长: 30min    │   │
│  │ [搜索章节...]    │  │  │ ✓ 知识点2         │  │ 难度评级: ⭐⭐     │   │
│  ├──────────────────┤  │  │ ✓ 知识点3         │  │ 所属模块: 计算模块 │   │
│  │ 课时列表         │  │  └────────────────────┘  └────────────────────┘   │
│  │                  │  │                                                    │
│  │ #01 [计算模块]   │  │  ┌──────────────────────────────────────────────┐  │
│  │ 分数加减法...    │  │  │                                              │  │
│  │                  │  │  │              视频播放器区域                  │  │
│  │ #02 [计算模块]   │  │  │                                              │  │
│  │ 分数乘除法...    │  │  │         点击开始学习该章节视频课程           │  │
│  │                  │  │  │                                              │  │
│  │ #03 [几何模块]   │  │  └──────────────────────────────────────────────┘  │
│  │ 🔒 三角形面积... │  │                                                    │
│  │ (付费内容)       │  │  ┌──────────────────────────────────────────────┐  │
│  │                  │  │  │          [ 开始学习 ] [ 做练习题 ]           │  │
│  │ ...              │  │  └──────────────────────────────────────────────┘  │
│  └──────────────────┘  │                                                    │
│                        │                                                    │
└────────────────────────┴────────────────────────────────────────────────────┘
```

#### 3.2.2 课时学习页

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  面包屑: 首页 > 计算模块 > 分数加减法的速算与技巧                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                                                                       │  │
│  │                                                                       │  │
│  │                         视频播放器                                    │  │
│  │                     (带水印覆盖层)                                    │  │
│  │                                                                       │  │
│  │                                                                       │  │
│  │  [▶] ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 12:34 / 30:00  │  │
│  │  [🔊] [⚙️] [全屏]                                                     │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌────────────────────────────────────────────┐                            │
│  │  本节知识点                                │                            │
│  │  1. 通分技巧                               │                            │
│  │  2. 裂项法初步                             │                            │
│  │  3. 整数部分提取                           │                            │
│  └────────────────────────────────────────────┘                            │
│                                                                             │
│  ┌───────────────────┐  ┌───────────────────┐                              │
│  │  [ ← 上一节 ]     │  │  [ 下一节 → ]     │                              │
│  │  分数的概念回顾   │  │  分数乘除法       │                              │
│  └───────────────────┘  └───────────────────┘                              │
│                                                                             │
│                    [ 完成视频，开始做练习 ]                                 │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

说明: 阶段测验相关表 (assessments/assessment_questions/assessment_results) 见 4.2.6-4.2.8。

课时完成规则:
- 视频播放进度=100%
- 练习题全部提交完成

#### 3.2.4 阶段测验页

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  阶段测验 - 计算模块 (共20题)                     已完成: 0/20            │
├─────────────────────────────────────────────────────────────────────────────┤
│  [开始测验]  [继续上次测验]                                               │
│                                                                             │
│  作答区: 单选/多选/填空                                                     │
│  - 提交后自动评分                                                          │
│  - 结果展示: 得分/正确率/错题列表                                           │
└─────────────────────────────────────────────────────────────────────────────┘
```

播放器功能:
- 倍速播放 (1x/1.25x/1.5x/2x)
- 自动保存断点续播位置
- 进入课时自动续播

#### 3.2.3 练习题页

```
┌─────────────────────────────────────────────────────────────────────────────┐
│  练习题 - 分数加减法的速算与技巧                    进度: 3/10             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  第 3 题 (单选题)                                                          │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                                                                       │  │
│  │  计算: $\frac{1}{2} + \frac{1}{3} + \frac{1}{6} = $ ___              │  │
│  │                                                                       │  │
│  │  A. $\frac{1}{2}$                                                    │  │
│  │                                                                       │  │
│  │  B. $1$                                                              │  │
│  │                                                                       │  │
│  │  C. $\frac{5}{6}$                                                    │  │
│  │                                                                       │  │
│  │  D. $\frac{2}{3}$                                                    │  │
│  │                                                                       │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │  [○] A    [○] B    [●] C    [○] D                                    │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
│       [ ← 上一题 ]     [ 提交答案 ]     [ 下一题 → ]                       │
│                                                                             │
├─────────────────────────────────────────────────────────────────────────────┤
│  答案与解析 (提交后显示)                                                    │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │  ✓ 正确! 答案是 B                                                    │  │
│  │                                                                       │  │
│  │  解析:                                                                │  │
│  │  $\frac{1}{2} + \frac{1}{3} + \frac{1}{6}$                           │  │
│  │  $= \frac{3}{6} + \frac{2}{6} + \frac{1}{6}$                         │  │
│  │  $= \frac{6}{6} = 1$                                                 │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.3 水印系统

#### 3.3.1 水印规格

| 属性 | 值 |
|------|-----|
| 内容 | 昵称/手机号 + 当前日期时间 |
| 字体 | 16px, 半透明灰色 (#000, opacity: 0.08) |
| 旋转 | -25度 |
| 间距 | 水平200px, 垂直150px |
| 层级 | z-index: 9999, pointer-events: none |

#### 3.3.2 防护机制

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           水印防护流程                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  1. 初始化                                                                  │
│     └─▶ Canvas 生成水印图案                                                 │
│         └─▶ 转换为 DataURL                                                  │
│             └─▶ 设为覆盖层背景                                               │
│                                                                             │
│  2. MutationObserver 监控                                                   │
│     ├─▶ 监听水印DOM节点删除 → 自动重新创建                                   │
│     ├─▶ 监听水印样式修改 → 自动恢复原样式                                    │
│     └─▶ 监听body子节点变化 → 确保水印层存在                                  │
│                                                                             │
│  3. 定时器检测 (每5秒)                                                      │
│     └─▶ 检查水印完整性                                                      │
│         ├─▶ 水印不存在 → 重新创建                                           │
│         └─▶ 水印被篡改 → 恢复原状                                           │
│                                                                             │
│  4. 防F12调试 (可选)                                                        │
│     └─▶ 检测DevTools开启 → 显示警告/暂停播放                                │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 3.4 教师管理后台

#### 3.4.1 功能列表

```
管理后台 (教师端简化)
├── 课时与视频关联
│   ├── 课时列表 (只读)
│   └── 绑定视频 (填写Cloudflare对象Key或URL)
│
├── 习题导入
│   ├── 批量导入 (上传docx文件)
│   └── 导入结果校验
│
├── 核心知识点导入
│   ├── 批量导入 (JSON/表格)
│   └── 导入结果校验
│
└── 用户管理
    ├── 用户列表 (搜索、筛选)
    └── 付费管理 (开通/关闭付费权限)
```

#### 3.4.2 习题导入流程

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          习题导入流程                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│   教师                    后端服务                     数据库               │
│     │                        │                           │                  │
│     │  1. 上传 docx 文件     │                           │                  │
│     │───────────────────────▶│                           │                  │
│     │                        │                           │                  │
│     │                        │  2. 解析 docx             │                  │
│     │                        │  ├─ 提取文本内容          │                  │
│     │                        │  └─ 按 [QUESTION] 分割    │                  │
│     │                        │                           │                  │
│     │                        │  3. 逐题解析              │                  │
│     │                        │  ├─ ID, TYPE, STEM        │                  │
│     │                        │  ├─ OPTION_A~D            │                  │
│     │                        │  ├─ ANSWER                │                  │
│     │                        │  └─ EXPLANATION           │                  │
│     │                        │                           │                  │
│     │                        │  4. 数据校验              │                  │
│     │                        │  ├─ 必填字段检查          │                  │
│     │                        │  ├─ TYPE枚举校验          │                  │
│     │                        │  └─ 答案格式校验          │                  │
│     │                        │                           │                  │
│     │  5. 返回预览结果       │                           │                  │
│     │◀───────────────────────│                           │                  │
│     │  (解析成功N题/失败M题) │                           │                  │
│     │                        │                           │                  │
│     │  6. 确认导入           │                           │                  │
│     │───────────────────────▶│                           │                  │
│     │                        │  7. 批量插入              │                  │
│     │                        │──────────────────────────▶│                  │
│     │                        │                           │                  │
│     │  8. 导入完成           │                           │                  │
│     │◀───────────────────────│                           │                  │
│     │                        │                           │                  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 4. 数据模型设计

### 4.1 ER图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              数据库 ER 图                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────┐         ┌─────────────┐         ┌─────────────┐           │
│  │   modules   │ 1     N │  sessions   │ 1     N │  questions  │           │
│  │─────────────│─────────│─────────────│─────────│─────────────│           │
│  │ id          │         │ id          │         │ id          │           │
│  │ name        │         │ module_id   │◀────────│ session_id  │           │
│  │ description │         │ title       │         │ type        │           │
│  │ sort_order  │         │ subtitle    │         │ stem_html   │           │
│  │ created_at  │         │ key_points  │         │ options_json│           │
│  └─────────────┘         │ video_storage_key │   │ answer_json │           │
│                          │ video_duration    │   │ explain_html│           │
│                          │ difficulty  │         │ sort_order  │           │
│                          │ is_free     │         │ created_at  │           │
│                          │ sort_order  │         └─────────────┘           │
│                          │ created_at  │                                    │
│                          └──────┬──────┘                                    │
│                                 │                                           │
│                                 │ 1                                         │
│                                 │                                           │
│                                 │ N                                         │
│                          ┌──────▼──────┐                                    │
│  ┌─────────────┐ 1     N │  progress   │                                    │
│  │    users    │─────────│─────────────│                                    │
│  │─────────────│         │ id          │                                    │
│  │ id          │         │ user_id     │◀───┐                               │
│  │ phone       │         │ session_id  │    │                               │
│  │ nickname    │         │ video_progress│  │                               │
│  │ role        │         │ practice_comp│  │                               │
│  │ is_premium  │         │ completed   │    │                               │
│  │ created_at  │         │ updated_at  │    │                               │
│  └──────┬──────┘                            │                               │
│         │                                   │                               │
│         │ 1                                 │                               │
│         │                                   │                               │
│         │ N                                 │                               │
│  ┌──────▼──────┐                            │                               │
│  │ access_logs │                            │                               │
│  │─────────────│                            │                               │
│  │ id          │                            │                               │
│  │ user_id     │────────────────────────────┘                               │
│  │ action      │                                                            │
│  │ resource    │                                                            │
│  │ ip_address  │                                                            │
│  │ user_agent  │                                                            │
│  │ created_at  │                                                            │
│  └─────────────┘                                                            │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 表结构详细定义

#### 4.2.1 users (用户表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| phone | VARCHAR(20) | UNIQUE, NOT NULL | 手机号 |
| nickname | VARCHAR(50) | NULL | 昵称 |
| email | VARCHAR(255) | UNIQUE, NULL | 邮箱(可选) |
| avatar_url | VARCHAR(500) | NULL | 头像URL |
| role | ENUM | NOT NULL, DEFAULT 'student' | 角色: student/teacher/admin |
| is_premium | BOOLEAN | NOT NULL, DEFAULT false | 是否付费用户 |
| premium_expires_at | TIMESTAMP | NULL | 付费到期时间 |
| last_login_at | TIMESTAMP | NULL | 最后登录时间 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

#### 4.2.2 modules (模块表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| name | VARCHAR(100) | NOT NULL | 模块名称 |
| description | TEXT | NULL | 模块描述 |
| icon | VARCHAR(50) | NULL | 图标名 |
| color | VARCHAR(20) | NULL | 主题色 |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

#### 4.2.3 sessions (课时表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| module_id | UUID | FK → modules.id | 所属模块 |
| title | VARCHAR(200) | NOT NULL | 课时标题 |
| subtitle | TEXT | NULL | 副标题/简介 |
| key_points | JSONB | NULL | 核心知识点数组 |
| video_storage_key | VARCHAR(500) | NULL | Cloudflare对象Key |
| video_duration | INT | NULL | 视频时长(秒) |
| difficulty | INT | NOT NULL, DEFAULT 1 | 难度(1-5) |
| is_free | BOOLEAN | NOT NULL, DEFAULT false | 是否免费 |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

#### 4.2.4 questions (习题表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| session_id | UUID | FK → sessions.id | 所属课时 |
| external_id | VARCHAR(50) | NULL | 外部ID (如Q001) |
| type | ENUM | NOT NULL | 类型: single_choice/multiple_choice/fill_blank |
| stem_html | TEXT | NOT NULL | 题干(HTML + LaTeX标记) |
| options_json | JSONB | NULL | 选项 {"A":"...", "B":"..."} |
| answer_json | JSONB | NOT NULL | 答案(数组或字符串) |
| explanation_html | TEXT | NULL | 解析(HTML + LaTeX标记) |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

#### 4.2.5 progress (学习进度表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| user_id | UUID | FK → users.id | 用户ID |
| session_id | UUID | FK → sessions.id | 课时ID |
| video_progress | INT | NOT NULL, DEFAULT 0 | 视频观看进度(秒) |
| video_completed | BOOLEAN | NOT NULL, DEFAULT false | 视频是否看完 |
| practice_completed | BOOLEAN | NOT NULL, DEFAULT false | 练习题是否完成 |
| is_completed | BOOLEAN | NOT NULL, DEFAULT false | 是否完成 |
| completed_at | TIMESTAMP | NULL | 完成时间 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

**唯一约束**: (user_id, session_id)

完成判定: video_completed = true 且 practice_completed = true 时设置 is_completed = true。

#### 4.2.6 assessments (阶段测验表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| module_id | UUID | FK → modules.id | 所属模块 |
| title | VARCHAR(200) | NOT NULL | 测验标题 |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |
| updated_at | TIMESTAMP | NOT NULL | 更新时间 |

#### 4.2.7 assessment_questions (测验题目关联表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| assessment_id | UUID | FK → assessments.id | 测验ID |
| question_id | UUID | FK → questions.id | 题目ID |
| sort_order | INT | NOT NULL, DEFAULT 0 | 排序 |

#### 4.2.8 assessment_results (测验结果表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| assessment_id | UUID | FK → assessments.id | 测验ID |
| user_id | UUID | FK → users.id | 用户ID |
| score | INT | NOT NULL | 得分 |
| total | INT | NOT NULL | 总分 |
| submitted_at | TIMESTAMP | NOT NULL | 提交时间 |

#### 4.2.9 access_logs (访问日志表)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | UUID | PK | 主键 |
| user_id | UUID | FK → users.id, NULL | 用户ID(游客为空) |
| action | VARCHAR(50) | NOT NULL | 操作类型 |
| resource_type | VARCHAR(50) | NULL | 资源类型 |
| resource_id | UUID | NULL | 资源ID |
| ip_address | VARCHAR(50) | NULL | IP地址 |
| user_agent | TEXT | NULL | UA |
| extra_data | JSONB | NULL | 额外数据 |
| created_at | TIMESTAMP | NOT NULL | 创建时间 |

### 4.3 索引设计

```sql
-- users
CREATE UNIQUE INDEX idx_users_phone ON users(phone);
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- sessions
CREATE INDEX idx_sessions_module ON sessions(module_id);
CREATE INDEX idx_sessions_sort ON sessions(module_id, sort_order);

-- questions
CREATE INDEX idx_questions_session ON questions(session_id);

-- progress
CREATE INDEX idx_progress_user ON progress(user_id);
CREATE INDEX idx_progress_session ON progress(session_id);
CREATE UNIQUE INDEX idx_progress_user_session ON progress(user_id, session_id);

-- assessments
CREATE INDEX idx_assessments_module ON assessments(module_id);
CREATE INDEX idx_assessment_questions_assessment ON assessment_questions(assessment_id);
CREATE INDEX idx_assessment_results_user ON assessment_results(user_id);

-- access_logs
CREATE INDEX idx_logs_user ON access_logs(user_id);
CREATE INDEX idx_logs_created ON access_logs(created_at);
CREATE INDEX idx_logs_action ON access_logs(action);
```

---

## 5. API接口设计

### 5.1 接口规范

| 规范项 | 说明 |
|--------|------|
| 协议 | HTTPS |
| 基础路径 | `/api/v1` |
| 认证方式 | Bearer Token (JWT) |
| 数据格式 | JSON |
| 时间格式 | ISO 8601 (UTC) |

### 5.2 通用响应格式

```json
// 成功响应
{
  "success": true,
  "data": { ... },
  "message": "操作成功"
}

// 错误响应
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "请先登录"
  }
}

// 分页响应
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "pageSize": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

### 5.3 接口列表

#### 5.3.1 认证模块（手机号验证码）

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/auth/sms/send` | 发送验证码 | 公开 |
| POST | `/auth/sms/verify` | 验证码登录/注册 | 公开 |
| POST | `/auth/logout` | 用户登出 | 登录 |
| GET | `/auth/me` | 获取当前用户信息 | 登录 |

#### 5.3.2 课程模块

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/modules` | 获取模块列表 | 公开 |
| GET | `/modules/:id` | 获取模块详情 | 公开 |
| GET | `/modules/:id/sessions` | 获取模块下课时 | 公开 |
| GET | `/sessions/:id` | 获取课时详情 | 登录 |
| GET | `/sessions/:id/video` | 获取视频播放信息(签名URL) | 登录+权限 |
| GET | `/sessions/:id/questions` | 获取课时习题 | 登录+权限 |

#### 5.3.3 学习进度模块

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/progress` | 获取学习进度概览 | 登录 |
| GET | `/progress/:sessionId` | 获取课时进度 | 登录 |
| POST | `/progress/:sessionId/video` | 更新视频进度 | 登录 |
| POST | `/progress/:sessionId/practice` | 标记练习完成 | 登录 |

#### 5.3.4 习题模块

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| POST | `/questions/:id/submit` | 提交答案 | 登录 |
| GET | `/questions/:id/answer` | 获取答案解析 | 登录 |

#### 5.3.5 阶段测验模块

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/assessments/:id` | 获取测验详情 | 登录 |
| POST | `/assessments/:id/submit` | 提交测验并自动评分 | 登录 |
| GET | `/assessments/:id/result` | 获取测验结果 | 登录 |

#### 5.3.6 管理后台

| 方法 | 路径 | 说明 | 权限 |
|------|------|------|------|
| GET | `/admin/sessions` | 获取课时列表 | 教师 |
| POST | `/admin/sessions/:id/video` | 绑定视频(对象Key/URL) | 教师 |
| POST | `/admin/questions/import` | 导入习题(docx) | 教师 |
| POST | `/admin/knowledge/import` | 导入知识点 | 教师 |
| GET | `/admin/users` | 获取用户列表 | 教师 |
| PUT | `/admin/users/:id/premium` | 设置付费状态 | 教师 |
| GET | `/admin/logs` | 查看访问日志 | 管理员 |

### 5.4 接口详细规范

#### 5.4.1 发送验证码

**POST** `/auth/sms/send`

**请求体**:
```json
{
  "phone": "13800138000",
  "scene": "login"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "expires_in": 300,
    "cooldown": 60
  },
  "message": "验证码已发送"
}
```

**错误码**: `INVALID_PHONE`, `SMS_RATE_LIMIT`, `SMS_SEND_FAILED`

#### 5.4.2 验证码登录/注册

**POST** `/auth/sms/verify`

**请求体**:
```json
{
  "phone": "13800138000",
  "code": "123456"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "token": "jwt-token",
    "user": {
      "id": "uuid",
      "phone": "13800138000",
      "nickname": "新用户",
      "role": "student",
      "is_premium": false
    }
  }
}
```

**错误码**: `INVALID_CODE`, `CODE_EXPIRED`, `UNAUTHORIZED`

#### 5.4.3 获取当前用户

**GET** `/auth/me`

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "phone": "13800138000",
    "nickname": "小明",
    "role": "student",
    "is_premium": true,
    "premium_expires_at": "2025-12-31T00:00:00Z"
  }
}
```

**错误码**: `UNAUTHORIZED`

#### 5.4.4 获取模块列表

**GET** `/modules`

**响应**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "name": "计算模块",
        "description": "基础运算与技巧",
        "sort_order": 1
      }
    ]
  }
}
```

#### 5.4.5 获取课时详情

**GET** `/sessions/:id`

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "module_id": "uuid",
    "title": "分数加减法的速算与技巧",
    "subtitle": "通分技巧、裂项法的初步应用",
    "key_points": ["通分技巧", "裂项法初步", "整数部分提取"],
    "video_duration": 1800,
    "difficulty": 2,
    "is_free": true,
    "user_progress": {
      "video_progress": 900,
      "video_completed": false,
      "practice_completed": false,
      "is_completed": false
    }
  }
}
```

#### 5.4.6 获取视频播放信息(签名URL)

**GET** `/sessions/:id/video`

**响应**:
```json
{
  "success": true,
  "data": {
    "signed_url": "https://example.r2.dev/xxx?signature=...",
    "expires_at": "2025-01-25T12:00:00Z",
    "video_duration": 1800
  }
}
```

**错误码**: `PREMIUM_REQUIRED`, `VIDEO_ACCESS_DENIED`, `SIGN_URL_FAILED`

#### 5.4.7 获取课时习题

**GET** `/sessions/:id/questions`

**响应**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": "uuid",
        "type": "single_choice",
        "stem_html": "计算：$1/2 + 1/3 + 1/6 =$ ___",
        "options": {"A": "1/2", "B": "1", "C": "5/6", "D": "2/3"}
      }
    ]
  }
}
```

#### 5.4.8 提交答案

**POST** `/questions/:id/submit`

**请求体**:
```json
{
  "answer": "B"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "is_correct": true,
    "correct_answer": "B",
    "explanation_html": "通分后相加..."
  }
}
```

**错误码**: `VALIDATION_ERROR`, `FORBIDDEN`

#### 5.4.9 更新视频进度

**POST** `/progress/:sessionId/video`

**请求体**:
```json
{
  "video_progress": 1234,
  "video_completed": false
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "video_progress": 1234,
    "video_completed": false,
    "practice_completed": false,
    "is_completed": false
  }
}
```

#### 5.4.10 标记练习完成

**POST** `/progress/:sessionId/practice`

**请求体**:
```json
{
  "practice_completed": true
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "video_completed": true,
    "practice_completed": true,
    "is_completed": true
  }
}
```

#### 5.4.11 获取阶段测验

**GET** `/assessments/:id`

**响应**:
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "title": "计算模块阶段测验",
    "questions": [
      {"id": "uuid", "type": "fill_blank", "stem_html": "3 + 5 = ___"}
    ]
  }
}
```

#### 5.4.12 提交阶段测验

**POST** `/assessments/:id/submit`

**请求体**:
```json
{
  "answers": [
    {"question_id": "uuid", "answer": "8"}
  ]
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "score": 95,
    "total": 100,
    "correct_count": 19,
    "incorrect_count": 1
  }
}
```

#### 5.4.13 导入习题(docx)

**POST** `/admin/questions/import` (multipart/form-data)

**表单字段**:
- `file`: docx文件
- `session_id`: 课时ID

**响应**:
```json
{
  "success": true,
  "data": {
    "total": 10,
    "success_count": 9,
    "failed_count": 1,
    "imported": [
      {"external_id": "Q001", "type": "single_choice", "status": "success"},
      {"external_id": "Q003", "type": "multiple_choice", "status": "failed", "error": "缺少ANSWER字段"}
    ]
  }
}
```

**错误码**: `INVALID_FILE_TYPE`, `IMPORT_FAILED`

#### 5.4.14 绑定课时视频

**POST** `/admin/sessions/:id/video`

**请求体**:
```json
{
  "video_storage_key": "videos/grade3/session-01.mp4"
}
```

**响应**:
```json
{
  "success": true,
  "data": {
    "session_id": "uuid",
    "video_storage_key": "videos/grade3/session-01.mp4"
  }
}
```

### 5.5 错误码总表

| 错误码 | 说明 |
|--------|------|
| UNAUTHORIZED | 未登录或Token过期 |
| FORBIDDEN | 无权限访问 |
| NOT_FOUND | 资源不存在 |
| VALIDATION_ERROR | 参数校验失败 |
| PREMIUM_REQUIRED | 需要付费解锁 |
| INVALID_PHONE | 手机号格式错误 |
| SMS_RATE_LIMIT | 验证码发送过于频繁 |
| SMS_SEND_FAILED | 短信发送失败 |
| INVALID_CODE | 验证码错误 |
| CODE_EXPIRED | 验证码过期 |
| INVALID_FILE_TYPE | 文件类型不支持 |
| IMPORT_FAILED | 导入失败 |
| SIGN_URL_FAILED | 视频签名失败 |
| VIDEO_ACCESS_DENIED | 视频访问受限 |

---

## 6. 页面原型设计

### 6.1 页面清单

| 页面 | 路由 | 权限 | 说明 |
|------|------|------|------|
| 首页/课程大纲 | `/` | 公开 | 展示课程模块和课时列表 |
| 登录/注册 | `/login` | 公开 | 手机号验证码 |
| 课时详情 | `/session/:id` | 登录 | 视频播放+知识点 |
| 练习题 | `/session/:id/practice` | 登录+权限 | 做练习题 |
| 阶段测验 | `/assessment/:id` | 登录+权限 | 模块测验 |
| 个人中心 | `/profile` | 登录 | 个人信息+学习统计 |
| 管理后台-课时列表 | `/admin/sessions` | 教师 | 课时列表+视频绑定 |
| 管理后台-习题导入 | `/admin/questions` | 教师 | 导入docx |
| 管理后台-知识点导入 | `/admin/knowledge` | 教师 | 导入知识点 |
| 管理后台-用户管理 | `/admin/users` | 教师 | 用户列表+付费开通 |

### 6.2 页面流程图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            用户学习流程                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│                        ┌─────────────┐                                      │
│                        │   访问首页  │                                      │
│                        └──────┬──────┘                                      │
│                               │                                             │
│                 ┌─────────────┼─────────────┐                               │
│                 ▼             ▼                                             │
│           ┌─────────┐   ┌─────────────┐                                    │
│           │  浏览   │   │ 登录/注册   │                                    │
│           │ 课程大纲│   │ (短信验证)  │                                    │
│           └────┬────┘   └──────┬──────┘                                    │
│                │              │                                             │
│                │              └──────┬──────┘                               │
│                │                    │                                       │
│                │                    ▼                                       │
│                │            ┌─────────────┐                                 │
│                │            │   选择课时  │                                 │
│                │            └──────┬──────┘                                 │
│                │                   │                                        │
│                │     ┌─────────────┼─────────────┐                          │
│                │     ▼             ▼             ▼                          │
│                │  ┌──────┐    ┌──────┐    ┌──────────┐                     │
│                │  │免费  │    │付费  │    │ 付费课时 │                     │
│                │  │课时  │    │课时  │    │ 已解锁   │                     │
│                │  │(1-5) │    │(6+)  │    │          │                     │
│                │  └──┬───┘    └──┬───┘    └────┬─────┘                     │
│                │     │           │             │                            │
│                │     │           ▼             │                            │
│                │     │     ┌──────────┐        │                            │
│                │     │     │ 显示锁定 │        │                            │
│                │     │     │ 联系付费 │        │                            │
│                │     │     └──────────┘        │                            │
│                │     │                         │                            │
│                │     └────────────┬────────────┘                            │
│                │                  │                                         │
│                │                  ▼                                         │
│                │          ┌─────────────┐                                   │
│                │          │  观看视频   │                                   │
│                │          │  (带水印)   │                                   │
│                │          └──────┬──────┘                                   │
│                │                 │                                          │
│                │                 ▼                                          │
│                │          ┌─────────────┐                                   │
│                │          │  做练习题   │◀─────┐                            │
│                │          └──────┬──────┘      │                            │
│                │                 │             │                            │
│                │                 ▼             │                            │
│                │          ┌─────────────┐      │                            │
│                │          │  查看答案   │      │                            │
│                │          │  和解析     │      │                            │
│                │          └──────┬──────┘      │                            │
│                │                 │             │                            │
│                │       ┌─────────┼─────────┐   │                            │
│                │       ▼         ▼         ▼   │                            │
│                │  ┌────────┐ ┌────────┐ ┌──────┴───┐                       │
│                │  │完成课时│ │下一节课│ │重做练习  │                       │
│                │  └────────┘ └────────┘ └──────────┘                       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 7. 技术架构

### 7.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              技术架构图                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│                         ┌───────────────────┐                               │
│                         │     用户浏览器    │                               │
│                         │  React + Ant Design│                              │
│                         │  + KaTeX + Video.js│                              │
│                         └─────────┬─────────┘                               │
│                                   │                                         │
│                                   │ HTTPS                                   │
│                                   ▼                                         │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                            Nginx                                      │  │
│  │  ┌─────────────────┐  ┌─────────────────┐                             │  │
│  │  │   静态资源      │  │   API 代理      │                             │  │
│  │  │  /static/*      │  │  /api/* → :3000 │                             │  │
│  │  └─────────────────┘  └─────────────────┘                             │  │
│  └───────────────────────────────────────────────────────────────────────┘  │
│                                   │                                         │
│                                   │                                         │
│                                   ▼                                         │
│  ┌───────────────────────────────────────────────────────────────────────┐  │
│  │                        NestJS 后端服务                                │  │
│  │                                                                       │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │  │
│  │  │    Auth     │  │   Course    │  │  Question   │  │   Admin     │  │  │
│  │  │   Module    │  │   Module    │  │   Module    │  │   Module    │  │  │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘  │  │
│  │                                                                       │  │
│  │  ┌──────────────────────────────────────────────────────────────┐    │  │
│  │  │                     Common Layer                              │    │  │
│  │  │  Guards │ Interceptors │ Filters │ Pipes │ Decorators        │    │  │
│  │  └──────────────────────────────────────────────────────────────┘    │  │
│  │                                                                       │  │
│  └───────────────────────────────────┬───────────────────────────────────┘  │
│                                      │                                      │
│                    ┌─────────────────┼─────────────────┐                    │
│                    ▼                 ▼                 ▼                    │
│           ┌───────────────┐  ┌────────────────────┐  ┌───────────────┐     │
│           │  PostgreSQL   │  │  Cloudflare R2     │  │     Redis     │     │
│           │               │  │  (视频对象存储)    │  │   (可选)      │     │
│           │  · users      │  │  · mp4 objects     │  │   · cache     │     │
│           │  · modules    │  │  · signed URLs     │  │               │     │
│           │  · sessions   │  └────────────────────┘  └───────────────┘     │
│           │  · questions  │                                               │
│           │  · progress   │                                               │
│           │  · logs       │                                               │
│           └───────────────┘                                               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 7.2 技术选型明细

| 层级 | 技术 | 版本 | 说明 |
|------|------|------|------|
| **前端框架** | React | 18.x | 主流UI库 |
| **前端语言** | TypeScript | 5.x | 类型安全 |
| **构建工具** | Vite | 5.x | 快速热更新 |
| **UI组件** | Ant Design | 5.x | 企业级组件库 |
| **公式渲染** | KaTeX | 0.16.x | 轻量LaTeX渲染 |
| **视频播放** | Video.js / HTML5 | - | MP4播放 |
| **状态管理** | Zustand | 4.x | 轻量状态库 |
| **HTTP客户端** | Axios | 1.x | API调用 |
| **后端框架** | NestJS | 10.x | 企业级Node框架 |
| **ORM** | Prisma | 5.x | 类型安全ORM |
| **认证** | Passport + JWT | - | 认证中间件 |
| **短信服务** | 阿里云短信 | - | 手机号验证码 |
| **文件上传** | Multer | - | 文件处理 |
| **DOCX解析** | mammoth | - | Word文档解析 |
| **数据库** | PostgreSQL | 15+ | 关系型数据库 |
| **对象存储** | Cloudflare R2 | - | mp4存储 + 签名URL |
| **缓存** | Redis | 7.x | 可选，会话缓存 |
| **Web服务器** | Nginx | 1.24+ | 反向代理+静态服务 |
| **容器化** | Docker | 24.x | 部署容器化 |
| **编排** | docker-compose | 2.x | 多容器编排 |

### 7.3 Docker 服务编排

```yaml
# docker-compose.yml 结构

services:
  # 前端服务
  frontend:
    build: ./frontend
    ports: ["3001:80"]

  # 后端服务
  backend:
    build: ./backend
    ports: ["3000:3000"]
    depends_on: [postgres]
    environment:
      DATABASE_URL: ...
      JWT_SECRET: ...

  # 数据库
  postgres:
    image: postgres:15
    volumes: [postgres_data:/var/lib/postgresql/data]
    environment:
      POSTGRES_DB: mathcourse
      POSTGRES_USER: ...
      POSTGRES_PASSWORD: ...

  # 反向代理
  nginx:
    image: nginx:1.24
    ports: ["80:80", "443:443"]
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf
    depends_on: [frontend, backend]

volumes:
  postgres_data:
```

---

## 8. 非功能性需求

### 8.1 性能要求

| 指标 | 目标值 |
|------|--------|
| 页面首屏加载 | < 3秒 |
| API响应时间 | < 500ms (P95) |
| 视频起播时间 | < 2秒 |
| 并发用户数 | 100+ |

### 8.2 安全要求

| 类别 | 措施 |
|------|------|
| 传输安全 | HTTPS强制 |
| 短信安全 | 验证码有效期+频率限制 |
| API认证 | JWT Token |
| XSS防护 | 输入过滤+输出转义 |
| CSRF防护 | SameSite Cookie |
| SQL注入 | 参数化查询(Prisma) |
| 视频防盗 | 水印 + 签名URL(时效) |

### 8.3 可用性要求

| 指标 | 目标值 |
|------|--------|
| 可用性 | 99.5% |
| 数据备份 | 每日自动备份 |
| 故障恢复 | < 4小时 |

### 8.4 兼容性要求

| 类别 | 支持范围 |
|------|----------|
| 浏览器 | Chrome 90+, Firefox 90+, Safari 14+, Edge 90+ |
| 设备 | 桌面端优先，平板适配 |
| 分辨率 | 1280×720 及以上 |

---

## 9. 开发计划

### 9.1 里程碑规划

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              开发里程碑                                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  Phase 1: 基础框架                                                          │
│  ├── 初始化前后端项目结构                                                    │
│  ├── Docker + docker-compose 配置                                           │
│  ├── 数据库 Schema 设计 (Prisma)                                            │
│  └── 基础 API 框架搭建                                                       │
│                                                                             │
│  Phase 2: 用户认证                                                          │
│  ├── 短信验证码登录/登出 API                                                 │
│  ├── JWT 认证中间件                                                         │
│  ├── 前端登录页面(手机号验证码)                                             │
│  └── 路由守卫 + 权限控制                                                     │
│                                                                             │
│  Phase 3: 课程展示                                                          │
│  ├── 模块/课时 CRUD API                                                      │
│  ├── 课程大纲页面 (参考intro.png)                                            │
│  ├── 课时详情页面                                                            │
│  └── 左侧导航 + 右侧内容布局                                                  │
│                                                                             │
│  Phase 4: 视频播放                                                          │
│  ├── 视频播放器集成                                                         │
│  ├── 水印组件开发                                                           │
│  ├── 播放进度记录                                                           │
│  └── Cloudflare 签名URL生成                                                 │
│                                                                             │
│  Phase 5: 习题系统                                                          │
│  ├── 习题展示页面                                                           │
│  ├── LaTeX 公式渲染 (KaTeX)                                                 │
│  ├── 答题交互 + 答案校验                                                     │
│  └── 答案解析展示                                                           │
│                                                                             │
│  Phase 6: 阶段测验                                                          │
│  ├── 测验题目编排                                                           │
│  ├── 测验作答页面                                                           │
│  └── 自动评分 + 结果展示                                                    │
│                                                                             │
│  Phase 7: 付费机制                                                          │
│  ├── 付费内容访问控制                                                        │
│  ├── 锁定提示 UI                                                            │
│  └── 学习进度统计                                                           │
│                                                                             │
│  Phase 8: 管理后台                                                          │
│  ├── 教师后台框架                                                           │
│  ├── 课时列表 + 视频绑定                                                     │
│  ├── docx 习题导入功能                                                       │
│  ├── 知识点导入功能                                                         │
│  └── 用户付费权限管理                                                        │
│                                                                             │
│  Phase 9: 测试上线                                                          │
│  ├── 功能测试 + 修复                                                        │
│  ├── 性能优化                                                               │
│  ├── 服务器部署                                                             │
│  └── 上线监控                                                               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 9.2 任务分解

| 阶段 | 任务 | 优先级 |
|------|------|--------|
| **P1 基础框架** | 前端项目初始化 (Vite + React + TS) | P0 |
| | 后端项目初始化 (NestJS) | P0 |
| | Prisma Schema 定义 | P0 |
| | Docker 配置 | P0 |
| **P2 用户认证** | 短信发送 API + 页面 | P0 |
| | 验证码登录 API + 页面 | P0 |
| | JWT 中间件 | P0 |
| | 用户信息 API | P1 |
| **P3 课程展示** | 课程大纲页面 | P0 |
| | 模块/课时 API | P0 |
| | 搜索筛选功能 | P2 |
| **P4 视频播放** | 视频播放器 | P0 |
| | 水印组件 | P0 |
| | 进度记录 | P1 |
| | 签名URL播放 | P1 |
| **P5 习题系统** | 习题展示 | P0 |
| | KaTeX 集成 | P0 |
| | 答题交互 | P0 |
| | 习题导入 | P1 |
| **P6 阶段测验** | 测验题目编排 | P1 |
| | 测验作答与评分 | P1 |
| **P7 付费机制** | 访问控制 | P0 |
| | 锁定 UI | P1 |
| **P8 管理后台** | 课时列表 + 视频绑定 | P1 |
| | 习题导入 | P1 |
| | 知识点导入 | P2 |
| | 用户管理 | P2 |
| **P9 上线** | 测试 | P0 |
| | 部署 | P0 |

---

## 10. 附录

### 10.1 习题模板格式 (template.docx)

```
MathCourse Question Template

Rules:
- One question per block between [QUESTION] and [/QUESTION].
- TYPE supports: single_choice | multiple_choice | fill_blank
- STEM supports LaTeX with $...$ or \(...\).
- For fill_blank, use ___ to mark each blank in STEM.
- ANSWER for fill_blank uses order of blanks, separated by || if multiple.

Example: single_choice
[QUESTION]
ID: Q001
TYPE: single_choice
STEM: The perimeter of a square with side length 3 is ___.
OPTION_A: 6
OPTION_B: 9
OPTION_C: 12
OPTION_D: 15
ANSWER: C
EXPLANATION: Perimeter = 4 * side = 12.
[/QUESTION]

Example: fill_blank
[QUESTION]
ID: Q002
TYPE: fill_blank
STEM: 3 + 5 = ___
ANSWER: 8
EXPLANATION: 3 + 5 = 8.
[/QUESTION]

Example: multiple_choice
[QUESTION]
ID: Q003
TYPE: multiple_choice
STEM: Which of the following are even numbers?
OPTION_A: 2
OPTION_B: 3
OPTION_C: 4
OPTION_D: 5
ANSWER: A,C
EXPLANATION: 2 and 4 are even numbers.
[/QUESTION]
```

### 10.2 环境变量清单

```bash
# 后端环境变量
DATABASE_URL=postgresql://user:pass@postgres:5432/mathcourse
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=7d
ALIYUN_SMS_ACCESS_KEY_ID=...
ALIYUN_SMS_ACCESS_KEY_SECRET=...
ALIYUN_SMS_SIGN_NAME=...
ALIYUN_SMS_TEMPLATE_CODE=...
CLOUDFLARE_R2_ENDPOINT=...
CLOUDFLARE_R2_ACCESS_KEY_ID=...
CLOUDFLARE_R2_SECRET_ACCESS_KEY=...
CLOUDFLARE_R2_BUCKET=...
SIGNED_URL_EXPIRES_IN=600
MAX_FILE_SIZE=50MB

# 前端环境变量
VITE_API_BASE_URL=/api/v1
VITE_SIGNED_URL_REFRESH_GAP=60
```

### 10.3 错误码定义

| 错误码 | 说明 |
|--------|------|
| UNAUTHORIZED | 未登录或Token过期 |
| FORBIDDEN | 无权限访问 |
| NOT_FOUND | 资源不存在 |
| VALIDATION_ERROR | 参数校验失败 |
| PREMIUM_REQUIRED | 需要付费解锁 |
| INVALID_PHONE | 手机号格式错误 |
| SMS_RATE_LIMIT | 验证码发送过于频繁 |
| SMS_SEND_FAILED | 短信发送失败 |
| INVALID_CODE | 验证码错误 |
| CODE_EXPIRED | 验证码过期 |
| FILE_TOO_LARGE | 文件过大 |
| INVALID_FILE_TYPE | 文件类型不支持 |
| IMPORT_FAILED | 导入失败 |
| SIGN_URL_FAILED | 视频签名失败 |
| VIDEO_ACCESS_DENIED | 视频访问受限 |

---

**文档版本历史**

| 版本 | 日期 | 修改内容 | 作者 |
|------|------|----------|------|
| v1.0 | 2025-01-25 | 初始版本 | Claude Code |

---

> 本文档为产品需求文档初稿，后续根据实际开发情况可能会有调整。

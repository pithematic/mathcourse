# 课程内容目录说明

本目录存放小学奥数课程的所有内容文件，包括课程配置、习题和相关素材。

## 目录结构

```
课程内容/
├── modules.json              # 模块配置（计算、几何、数论等）
├── sessions.json             # 课时配置（60节课的基本信息）
├── README.md                 # 本说明文件
│
├── sessions/                 # 课时详细内容
│   ├── 01/                   # 第1课时
│   │   ├── session.json      # 课时元数据（知识点、难度、时长）
│   │   ├── video.json        # 视频配置（R2存储key）
│   │   └── questions/        # 习题目录
│   │       ├── 01_01.txt     # 第1题
│   │       ├── 01_01_fig1.jpg# 第1题的图片（如有）
│   │       ├── 01_02.txt     # 第2题
│   │       └── ...
│   ├── 02/                   # 第2课时
│   └── ...
│
├── 讲义pdf/                  # 原始讲义PDF文件
└── *.mp4                     # 原始视频文件（待上传到R2）
```

## 文件格式说明

### modules.json

```json
{
  "id": "calc",           // 模块ID（英文标识）
  "name": "计算模块",      // 模块名称
  "description": "...",   // 模块描述
  "icon": "calculator",   // 图标名称
  "color": "#6366F1",     // 主题色
  "sort_order": 1         // 排序
}
```

### sessions.json

```json
{
  "index": 1,                 // 课时序号（1-60）
  "module_id": "calc",        // 所属模块ID
  "title": "交换律和结合律",   // 课时标题
  "subtitle": "...",          // 副标题/简介
  "is_free": true             // 是否免费（1-5节为true）
}
```

### session.json（课时元数据）

```json
{
  "key_points": ["知识点1", "知识点2"],  // 核心知识点列表
  "difficulty": 2,                       // 难度等级（1-5）
  "video_duration": 1800                 // 视频时长（秒）
}
```

### video.json（视频配置）

```json
{
  "storage_key": "videos/grade3/session-01.mp4",  // R2存储key
  "local_file": "../../交换律和结合律.mp4"         // 本地文件路径（参考）
}
```

### 习题文件 (*.txt)

**命名规则**: `{sessionIndex}_{questionIndex}.txt`

**示例**: `01_01.txt` = 第1课时第1题

```
TYPE: single_choice
STEM: 计算：$25 \times 17 \times 4 = $ ___
OPTION_A: 1500
OPTION_B: 1600
OPTION_C: 1700
OPTION_D: 1800
ANSWER: C
EXPLANATION: 运用乘法交换律...
DIFFICULTY: 2
TAGS: 乘法交换律,简便计算
```

**字段说明**:

| 字段 | 必填 | 说明 |
|------|:----:|------|
| TYPE | ✓ | `single_choice` / `multiple_choice` / `fill_blank` |
| STEM | ✓ | 题干，支持 LaTeX `$...$`，图片 `![描述](fig1)` |
| OPTION_A~D | 选择题 | 选项内容 |
| ANSWER | ✓ | 单选:`C` / 多选:`A,C` / 填空:`答案1 \|\| 答案2` |
| EXPLANATION | ✓ | 答案解析 |
| DIFFICULTY | | 难度1-5，省略时继承课时 |
| TAGS | | 知识点标签，逗号分隔 |

### 图片文件 (*.jpg)

**命名规则**: `{sessionIndex}_{questionIndex}_fig{N}.jpg`

**示例**: `01_05_fig1.jpg` = 第1课时第5题的图1

在题干中引用: `![几何图形](fig1)`

## 导入流程

1. 按照上述格式准备文件
2. 登录教师管理后台
3. 选择课时，上传该课时的所有 txt 和 jpg 文件
4. 系统解析并预览
5. 确认后导入数据库

## 注意事项

- 所有文本文件使用 **UTF-8** 编码（无BOM）
- LaTeX 公式使用 `$...$` 包裹
- 填空题的多个空用 `___` 表示，答案用 `||` 分隔
- 图片建议 JPG 格式，宽度不超过 800px

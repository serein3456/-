# H5 动画课件：三重积分换序演示

> 基于 React + Three.js 的交互式三重积分换序教学课件，支持 LaTeX 输入、3D 积分区域可视化、拖拽排序换序、AI 智能问答等功能。

## 项目概述

本项目旨在通过 3D 可视化和交互式操作，帮助学生直观理解三重积分的积分顺序交换原理。用户输入三重积分表达式后，系统自动解析并生成 3D 积分区域，支持拖拽变量卡片改变积分顺序，配合分步教学讲解和 AI 问答，实现沉浸式学习体验。

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | React 19 + TypeScript 6 |
| 构建工具 | Vite 8 |
| 3D 渲染 | Three.js + @react-three/fiber + @react-three/drei |
| 样式方案 | Tailwind CSS v4 |
| 状态管理 | Zustand 5 |
| 拖拽排序 | @dnd-kit/core + @dnd-kit/sortable |
| 动画效果 | Framer Motion 12 |
| 数学渲染 | KaTeX + react-markdown + remark-math + rehype-katex |
| AI 接口 | 阿里云百炼 DashScope API（Qwen 大模型） |

## 项目结构

```
math-integral-courseware/
├── src/
│   ├── components/
│   │   ├── input/              # 积分输入模块
│   │   │   ├── IntegralInput.tsx    # 积分输入主组件
│   │   │   ├── FormulaEditor.tsx    # 公式编辑器
│   │   │   └── ParseButton.tsx      # 解析按钮
│   │   ├── drag/               # 拖拽排序模块
│   │   │   ├── DragSortArea.tsx     # 拖拽排序区域
│   │   │   └── VariableCard.tsx     # 变量卡片
│   │   ├── viewer3d/           # 3D 可视化模块
│   │   │   ├── Scene3D.tsx          # 3D 场景容器
│   │   │   ├── GeometryRenderer.tsx # 积分区域几何体渲染
│   │   │   ├── CameraController.tsx # 相机控制器
│   │   │   ├── CoordinateAxes.tsx   # 坐标轴
│   │   │   ├── ProjectionPlanes.tsx # 投影平面
│   │   │   └── SceneOverlay.tsx     # 场景覆盖层（重置/旋转按钮）
│   │   ├── teaching/           # 教学面板模块
│   │   │   ├── TeachingPanel.tsx    # 教学面板容器
│   │   │   ├── TeachingCard.tsx     # 教学卡片
│   │   │   ├── MarkdownRenderer.tsx # Markdown/LaTeX 渲染器
│   │   │   ├── NavigationButtons.tsx# 步骤导航按钮
│   │   │   ├── ProgressIndicator.tsx# 进度指示器
│   │   │   ├── QuestionInput.tsx    # AI 问答输入框
│   │   │   ├── OutputBox.tsx        # AI 问答输出框
│   │   │   └── PaperPlaneIcon.tsx   # 发送图标
│   │   └── layout/             # 布局模块
│   │       ├── DesktopLayout.tsx    # 桌面端布局
│   │       ├── MobileLayout.tsx     # 移动端布局
│   │       └── Header.tsx           # 页面头部
│   ├── store/
│   │   ├── useAppStore.ts      # Zustand 全局状态
│   │   └── types.ts            # 类型定义
│   ├── utils/
│   │   ├── latexParser.ts      # LaTeX 积分表达式解析器
│   │   ├── expressionEvaluator.ts # 数学表达式求值器
│   │   ├── geometryGenerator.ts # 3D 几何体生成器
│   │   ├── llmClient.ts        # LLM API 客户端
│   │   └── promptTemplates.ts  # LLM 提示词模板
│   ├── services/
│   │   └── llmService.ts       # LLM 服务编排层
│   ├── data/
│   │   └── sampleTeachingCards.ts # 示例教学卡片（降级方案）
│   ├── App.tsx                 # 应用入口（响应式切换）
│   ├── main.tsx                # 渲染入口
│   └── index.css               # 全局样式
├── .env.local                  # 环境变量（API Key）
├── .env.example                # 环境变量示例
├── index.html                  # HTML 模板
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## 开发进度

### 已完成模块

#### 1. 项目初始化与基础架构 ✅
- Vite 8 + React 19 + TypeScript 6 项目搭建
- Tailwind CSS v4 配置
- Zustand 状态管理（`useAppStore`）完整实现
- 类型系统定义（`ParsedIntegral`、`TeachingCard`、`QAItem` 等接口）

#### 2. 积分输入模块 ✅
- LaTeX 格式积分表达式输入（`IntegralInput.tsx`）
- 公式编辑器（`FormulaEditor.tsx`）
- 解析按钮与示例积分快速填充（`ParseButton.tsx`）
- 内置示例：$\int_0^1 dx \int_0^x dy \int_0^y dz$

#### 3. LaTeX 解析器 ✅
- 完整的 LaTeX 三重积分表达式解析（`latexParser.ts`）
- 支持提取变量名、积分上下限、被积函数
- 变量顺序识别：外层 → 中层 → 内层
- 数学表达式求值器（`expressionEvaluator.ts`）：递归下降解析，支持四则运算、幂运算、三角函数等

#### 4. 3D 可视化模块 ✅
- Three.js + R3F 3D 场景（`Scene3D.tsx`）
- **6 面独立几何体生成**（`geometryGenerator.ts`）：外层最小/最大面、中层下/上面、内层下/上面
- **逐面独立高亮**（`GeometryRenderer.tsx`）：每个面拥有独立的 `MeshPhysicalMaterial`，支持 9 种高亮标签映射到对应面
- 坐标轴渲染（`CoordinateAxes.tsx`）
- 投影平面（`ProjectionPlanes.tsx`）：XY/XZ/YZ 三个半透明投影面
- 相机控制器（`CameraController.tsx`）：
  - `highlight` 模式：锁定旋转，固定视角
  - `rotate` 模式：自动旋转（0.3 rad/s）
- 场景覆盖层（`SceneOverlay.tsx`）：重置视角按钮 + 自动旋转切换按钮
- OrbitControls 集成，支持缩放/平移/旋转

#### 5. 拖拽排序模块 ✅
- @dnd-kit 拖拽排序（`DragSortArea.tsx`）
- 变量卡片（`VariableCard.tsx`）：显示变量名、积分限、被积函数
- 拖拽换序后自动重新生成 3D 几何体

#### 6. 教学面板模块 ✅
- 分步教学卡片展示（`TeachingPanel.tsx`）
- **Markdown + LaTeX 渲染**（`MarkdownRenderer.tsx`）：react-markdown + remark-math + rehype-katex
- 步骤导航按钮（`NavigationButtons.tsx`）：上一步/下一步
- 进度指示器（`ProgressIndicator.tsx`）
- **高亮联动**：教学步骤切换时自动同步 3D 场景高亮状态
- Framer Motion 卡片切换动画（`AnimatePresence` mode="wait"）

#### 7. AI 问答模块（UI 层） ✅
- 问答输入框（`QuestionInput.tsx`）：Enter 发送、加载状态
- 问答输出框（`OutputBox.tsx`）：聊天气泡样式、自动滚动、Markdown 渲染
- 发送图标（`PaperPlaneIcon.tsx`）
- LLM 服务编排层（`llmService.ts`）：含降级方案（API 失败时使用示例卡片）
- 提示词模板（`promptTemplates.ts`）：系统提示 + 消息构建器
- DashScope API 客户端（`llmClient.ts`）：OpenAI 兼容接口

#### 8. 响应式布局 ✅
- 桌面端布局（`DesktopLayout.tsx`）：左侧 3D 场景 + 右侧教学面板/输入
- 移动端布局（`MobileLayout.tsx`）：底部三 Tab（3D 场景 / 输入 / 教学）
- `window.innerWidth < 768` 断点自动切换
- Header 紧凑模式适配移动端

### 待完成模块

#### 1. AI 问答 API 接通 🔴
- **状态**：代码已完成，但 API Key 未激活
- **问题**：阿里云百炼平台返回 403 `AccessDenied.Unpurchased`
- **解决方案**：
  1. 登录 [阿里云百炼控制台](https://bailian.console.aliyun.com/)
  2. 在模型广场开通 `qwen-plus` 或 `qwen-turbo` 模型
  3. 更新 `.env.local` 中的 `VITE_QWEN_MODEL` 为已开通的模型名
- **降级方案**：已实现，API 失败时自动使用 `sampleTeachingCards.ts` 中的 5 张示例卡片

#### 2. 积分区域动画过渡 ⏳
- 拖拽换序后 3D 几何体的平滑变形动画
- 当前实现为即时切换，缺少过渡效果

#### 3. 更多积分示例 ⏳
- 当前仅内置 1 个示例积分
- PRD 要求提供 3-5 个典型示例（如柱坐标、球坐标换序等）

#### 4. 教学内容完善 ⏳
- LLM 接通后需测试并优化提示词模板
- 确保生成的教学卡片内容准确、教学逻辑清晰
- 补充更多高亮标签与 3D 场景的联动映射

#### 5. UI/UX 优化 ⏳
- 深色/浅色主题切换
- 移动端手势操作优化（双指缩放 3D 场景等）
- 加载状态与错误提示的视觉优化
- 无障碍访问（a11y）支持

#### 6. 性能优化 ⏳
- 3D 几何体网格密度自适应（根据设备性能调整采样精度）
- 组件懒加载与代码分割
- LLM 流式输出（SSE）支持

#### 7. 测试与部署 ⏳
- 单元测试（Vitest）
- E2E 测试（Playwright）
- Vercel / Netlify 静态部署配置

## 快速开始

### 环境要求
- Node.js >= 18
- npm >= 9

### 安装依赖

```bash
npm install
```

### 配置环境变量

复制 `.env.example` 为 `.env.local`，填入你的 API Key：

```env
VITE_QWEN_API_KEY=your_api_key_here
VITE_QWEN_MODEL=qwen-plus
VITE_QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
```

> 注意：需要在阿里云百炼平台开通对应模型后 API Key 才能使用。未开通时系统将自动降级为示例教学模式。

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
npm run preview
```

## 功能演示流程

1. **输入积分**：在输入区域输入或点击示例按钮加载三重积分表达式
2. **解析表达式**：点击"解析"按钮，系统解析 LaTeX 并生成 3D 积分区域
3. **查看 3D 场景**：在 3D 视图中旋转、缩放查看积分区域，使用重置/自动旋转按钮
4. **拖拽换序**：拖拽变量卡片改变积分顺序，3D 场景实时更新
5. **分步学习**：点击"开始教学"进入分步教学模式，逐步查看换序推导过程
6. **AI 问答**：在问答区域输入问题，获取 AI 解答（需 API Key 已激活）

## 参考文档

- [PRD 文档](./docs/H5动画课件_三次积分换序演示_PRD.md) — 产品需求文档
- [开发方案](./docs/H5动画课件_三次积分换序演示_开发方案.md) — 技术开发方案

## 许可证

暂不开源

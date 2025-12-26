# AI Commit 信息生成器

通过 AI（Claude 或 OpenAI）自动分析你的 Git 暂存区变更，生成符合规范的 commit 信息。

[English](./README.md) | 简体中文

## 功能特性

- ✨ 自动分析 Git 暂存区变更（diff）
- 📝 生成符合 [Conventional Commits](https://www.conventionalcommits.org/) 规范的 commit 信息
- 🤖 支持多个 AI 服务提供商：Claude 和 OpenAI
- 🔌 支持官方 API 和中转 API
- 🌍 **支持多语言**：可生成中文、英文、日语、韩语等多种语言的 commit message
- 🎯 直接集成到 VS Code 源代码管理面板
- ⚙️ 可配置模型和参数

## 安装方式

### 从源码安装

1. 克隆此仓库
2. 运行 `npm install` 安装依赖
3. 运行 `npm run compile` 编译 TypeScript
4. 按 F5 打开新的 VS Code 窗口加载扩展

### 从 VSIX 安装（即将支持）

从发布页面下载 `.vsix` 文件，然后通过以下命令安装：
```bash
code --install-extension ai-commit-message-generator-0.1.0.vsix
```

## 配置说明

使用插件前，需要配置 AI 服务提供商和 API 密钥：

1. 打开 VS Code 设置（Ctrl+,）
2. 搜索 "aiCommit"
3. 配置以下设置

### 完全支持中转/代理 API ⚡

插件完全支持中转 API 服务！如果你使用的是中转服务而非官方 API：

- **Claude 中转**：设置 `aiCommit.claudeBaseUrl` 为你的中转服务地址（例如：`https://api.example.com/v1`）
- **OpenAI 中转**：设置 `aiCommit.openaiBaseUrl` 为你的中转服务地址（例如：`https://api.example.com/v1`）

如果不配置或留空，则使用官方 API 地址。

### 必需配置

- **AI 服务提供商**：选择 `claude` 或 `openai`
- **API 密钥**：为所选提供商设置 API 密钥
  - Claude：从 [Anthropic 控制台](https://console.anthropic.com/) 获取
  - OpenAI：从 [OpenAI 平台](https://platform.openai.com/) 获取

### 可选配置

- **Claude 模型**：手动输入使用的 Claude 模型名称（默认：`claude-3-5-sonnet-20241022`）
  - 支持任意模型：`claude-3-5-sonnet-20241022`、`claude-3-opus-20240229`、`claude-3-haiku-20240307` 等
  - 可以输入任何新模型或自定义模型名称
- **Claude Base URL**：自定义 Claude API 地址（用于中转服务）
- **OpenAI 模型**：手动输入使用的 OpenAI 模型名称（默认：`gpt-4-turbo-preview`）
  - 支持任意模型：`gpt-4-turbo-preview`、`gpt-4`、`gpt-4o`、`gpt-3.5-turbo` 等
  - 可以输入任何新模型或自定义模型名称
- **OpenAI Base URL**：自定义 OpenAI API 地址（用于中转服务）
- **最大 Diff 大小**：最大 diff 字符数（默认：50000）
- **启用日志**：启用调试日志到输出面板（默认：false）
- **语言设置**：选择生成 commit message 的语言（默认：English）
  - 支持：English（英语）、中文、日本語（日语）、한국어（韩语）、Français（法语）、Deutsch（德语）、Español（西班牙语）
  - 选择 "Custom" 可以输入任意语言名称
- **自定义语言**：当语言设置为 "Custom" 时，手动输入语言名称（如：Русский、Português 等）
- **详细 Commit 信息**：生成包含详细正文的 commit message（默认：开启）
  - 开启时：生成包含标题和详细正文的完整 commit，**按功能点分组**列出所有变更，每个功能点说明实现了什么以及涉及的文件
  - 关闭时：仅生成简短的标题行

### 配置示例

**使用官方 Claude API：**
```json
{
  "aiCommit.provider": "claude",
  "aiCommit.claudeApiKey": "sk-ant-xxxxx",
  "aiCommit.claudeModel": "claude-3-5-sonnet-20241022",
  "aiCommit.maxDiffSize": 50000
}
```

**使用 Claude 中转 API：**
```json
{
  "aiCommit.provider": "claude",
  "aiCommit.claudeApiKey": "your-proxy-api-key",
  "aiCommit.claudeBaseUrl": "https://api.example.com/v1",
  "aiCommit.claudeModel": "claude-3-5-sonnet-20241022",
  "aiCommit.maxDiffSize": 50000
}
```

**使用 OpenAI 中转 API：**
```json
{
  "aiCommit.provider": "openai",
  "aiCommit.openaiApiKey": "your-proxy-api-key",
  "aiCommit.openaiBaseUrl": "https://api.example.com/v1",
  "aiCommit.openaiModel": "gpt-4-turbo-preview"
}
```

**使用自定义模型（如最新的 GPT-4o）：**
```json
{
  "aiCommit.provider": "openai",
  "aiCommit.openaiApiKey": "your-api-key",
  "aiCommit.openaiModel": "gpt-4o"
}
```

或使用最新的 Claude 模型：
```json
{
  "aiCommit.provider": "claude",
  "aiCommit.claudeApiKey": "your-api-key",
  "aiCommit.claudeModel": "claude-3-5-sonnet-20241022"
}
```

**生成中文 commit message：**
```json
{
  "aiCommit.provider": "claude",
  "aiCommit.claudeApiKey": "your-api-key",
  "aiCommit.language": "中文"
}
```

**使用自定义语言（如俄语）：**
```json
{
  "aiCommit.provider": "openai",
  "aiCommit.openaiApiKey": "your-api-key",
  "aiCommit.language": "Custom",
  "aiCommit.customLanguage": "Русский"
}
```

## 使用方法

1. 在项目中修改代码
2. 使用 `git add` 或 VS Code 源代码管理面板暂存文件
3. 点击源代码管理面板工具栏中的 ✨ 图标，或者
4. 打开命令面板（Ctrl+Shift+P）运行 **"AI: Generate Commit Message"** 命令
5. 等待 AI 分析你的变更
6. 查看并编辑生成的 commit 信息（如需要）
7. 提交你的变更

## 工作原理

1. 插件使用 `git diff --cached` 读取暂存区的变更
2. 将 diff 内容和文件统计信息发送给 AI 服务提供商
3. AI 分析变更并生成符合 Conventional Commits 格式的 commit 信息
4. 生成的信息自动填充到源代码管理的 commit 输入框

## Conventional Commits 格式

插件生成的 commit 信息格式如下：

### 简短模式

```
<类型>(<范围>): <描述>
```

### 详细模式（默认）

```
<类型>(<范围>): <简短描述>

<空行>
- 功能特性1的高层次描述
- 功能特性2的高层次描述
- 功能特性3的高层次描述
```

**重要说明：**
- ✅ 从**用户/开发者角度**描述添加了什么**能力/功能**
- ✅ 每个点应该是一个**完整的功能特性**
- ✅ 关注**做了什么**，而不是**改了什么文件**
- ❌ 不要列举文件名作为要点
- ❌ 不要太详细的实现细节
- 目标：3-5 个主要功能点

### 示例对比

**简短模式（`aiCommit.detailedMessage: false`）：**
```
feat(auth): 添加用户登录功能
```

**详细模式（`aiCommit.detailedMessage: true`，默认）：**
```
feat(auth): 实现完整的用户认证系统

- 实现用户登录和注册功能，支持基于 JWT 的 token 认证机制
- 添加密码加密和安全的会话管理功能
- 创建全局认证状态管理，可在整个应用中访问用户状态
```

**更复杂场景的示例：**
```
feat(payment): 添加支付处理功能

- 集成 Stripe 支付网关，支持信用卡和数字钱包支付
- 实现交易历史记录追踪和收据生成功能
- 添加退款和纠纷处理工作流
```

### 类型说明

- `feat`: 新功能
- `fix`: Bug 修复
- `docs`: 文档变更
- `style`: 代码格式变更（格式化、缺少分号等）
- `refactor`: 重构代码（不改变功能）
- `test`: 添加或更新测试
- `chore`: 维护任务（构建、依赖等）
- `perf`: 性能优化
- `ci`: CI/CD 变更
- `build`: 构建系统变更
- `revert`: 回滚之前的提交

### 示例

```
feat(auth): 添加用户登录功能
fix(api): 修复用户服务中的空指针异常
docs(readme): 更新安装说明
refactor(utils): 简化日期格式化逻辑
```

## 成本考虑

此插件使用 AI API，可能会产生费用：

- **Claude API**：按 token 计费（输入 + 输出）
- **OpenAI API**：按 token 计费（输入 + 输出）

管理成本的方法：
- 设置 `maxDiffSize` 限制发送给 AI 的 diff 大小
- 对于简单的提交使用更便宜的模型
- 当 diff 大小超过限制时，插件会发出警告

## 常见问题

### "未找到 Git 仓库"
确保你打开的文件夹包含 Git 仓库。

### "未找到暂存的变更"
请先使用 `git add` 或源代码管理面板暂存文件。

### "未配置 API 密钥"
前往设置并为所选的 AI 服务提供商配置 API 密钥。

### "获取暂存区 diff 失败"
确保已安装 Git 并且可以从命令行访问。

### 中转 API 连接失败
- 检查 `baseUrl` 配置是否正确（通常以 `/v1` 结尾）
- 确认 API 密钥有效
- 检查网络连接是否正常
- 确认中转服务支持所选的模型

## 隐私和安全

- API 密钥存储在 VS Code 设置中（默认未加密）
- 你的代码变更会发送到第三方 AI 服务
- 不要提交敏感文件或凭据
- 建议为敏感文件使用 `.gitignore`
- 使用中转服务时，请确保服务提供商可信

## 开发

### 项目结构

```
vscode-plug/
├── src/
│   ├── extension.ts              # 扩展入口
│   ├── commands/
│   │   └── generateCommit.ts     # 主命令逻辑
│   ├── services/
│   │   ├── gitService.ts         # Git 操作
│   │   ├── aiService.ts          # AI 服务工厂
│   │   ├── claudeService.ts      # Claude API 实现
│   │   └── openaiService.ts      # OpenAI API 实现
│   ├── utils/
│   │   └── config.ts             # 配置管理
│   └── types/
│       └── index.ts              # TypeScript 类型
├── package.json                  # 扩展清单
└── tsconfig.json                 # TypeScript 配置
```

### 构建

```bash
npm install
npm run compile
```

### 测试

```bash
npm run test
```

### 调试

在 VS Code 中按 F5 启动扩展开发主机。

## 路线图

- [ ] 支持自定义 commit 信息模板
- [ ] 多语言支持（中文、西班牙语等）
- [ ] Commit 历史记录和收藏
- [ ] 键盘快捷键
- [ ] Diff 预览
- [ ] 批量处理多个仓库
- [ ] 支持更多 AI 提供商

## 贡献

欢迎贡献！请随时提交 issues 或 pull requests。

## 许可证

MIT

## 致谢

构建工具：
- [Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript)
- [OpenAI SDK](https://github.com/openai/openai-node)
- [VS Code Extension API](https://code.visualstudio.com/api)

---

如果这个插件对你有帮助，欢迎给个 ⭐️！

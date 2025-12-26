# VS Code 插件发布指南

本文档介绍如何发布 AI Commit Message Generator 插件。

## 准备工作

### 1. 完善 package.json

在发布前，需要更新以下字段：

```json
{
  "publisher": "your-publisher-name",  // 改成你的发布者名称
  "author": {
    "name": "Your Name"                // 改成你的名字
  },
  "repository": {
    "url": "https://github.com/your-username/vscode-plug"  // 改成你的仓库地址
  },
  "bugs": {
    "url": "https://github.com/your-username/vscode-plug/issues"
  },
  "homepage": "https://github.com/your-username/vscode-plug#readme"
}
```

### 2. 准备图标（可选但推荐）

创建一个 128x128 像素的 PNG 图标，命名为 `icon.png`，放在项目根目录。

如果不需要图标，从 package.json 中删除 `"icon": "icon.png"` 这一行。

### 3. 创建 LICENSE 文件

```bash
# 创建 MIT 许可证文件
cat > LICENSE << 'EOF'
MIT License

Copyright (c) 2024 Your Name

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
EOF
```

## 方式一：发布到 VS Code 市场（官方）

### 步骤 1：安装 vsce 工具

```bash
npm install -g @vscode/vsce
```

### 步骤 2：创建 Azure DevOps 账号和 Personal Access Token

1. 访问 [Azure DevOps](https://dev.azure.com/)
2. 使用 Microsoft 账号登录（免费）
3. 点击右上角头像 → "Personal access tokens"
4. 点击 "New Token"
5. 配置 Token：
   - Name: `vsce`
   - Organization: 选择 "All accessible organizations"
   - Expiration: 选择有效期
   - Scopes: 选择 **"Marketplace" → "Manage"**
6. 点击 "Create"，**复制并保存 Token**（只显示一次）

### 步骤 3：创建发布者账号

```bash
# 创建发布者
vsce create-publisher your-publisher-name
```

按提示输入：
- Personal Access Token（刚才创建的）
- Publisher name（发布者显示名称）
- Email

### 步骤 4：登录

```bash
vsce login your-publisher-name
```

输入你的 Personal Access Token。

### 步骤 5：打包插件

```bash
# 编译代码
npm run compile

# 打包成 .vsix 文件
vsce package
```

这会生成 `ai-commit-message-generator-0.1.0.vsix` 文件。

### 步骤 6：发布到市场

```bash
vsce publish
```

或者先打包后上传：
```bash
vsce package
# 然后访问 https://marketplace.visualstudio.com/manage 手动上传
```

## 方式二：本地安装和分发（不发布到市场）

### 打包为 .vsix 文件

```bash
# 1. 安装 vsce（如果还没安装）
npm install -g @vscode/vsce

# 2. 编译代码
npm run compile

# 3. 打包
vsce package
```

生成的 `ai-commit-message-generator-0.1.0.vsix` 文件可以：

### 本地安装

```bash
code --install-extension ai-commit-message-generator-0.1.0.vsix
```

或者在 VS Code 中：
1. 打开扩展视图（Ctrl+Shift+X）
2. 点击右上角 "..." → "从 VSIX 安装"
3. 选择 .vsix 文件

### 分享给他人

- 将 .vsix 文件直接分享给其他人
- 他们可以用上面的方法安装
- 或者上传到自己的服务器供下载

## 方式三：发布到 GitHub Releases

### 1. 初始化 Git 仓库

```bash
git init
git add .
git commit -m "Initial commit"
```

### 2. 创建 GitHub 仓库

1. 访问 [GitHub](https://github.com/)
2. 点击 "New repository"
3. 填写仓库名称（如 `vscode-commit-ai`）
4. 创建仓库

### 3. 推送代码

```bash
git remote add origin https://github.com/your-username/vscode-commit-ai.git
git branch -M main
git push -u origin main
```

### 4. 打包并创建 Release

```bash
# 打包
npm run compile
vsce package

# 创建 Git tag
git tag v0.1.0
git push origin v0.1.0
```

### 5. 在 GitHub 上创建 Release

1. 访问你的仓库页面
2. 点击 "Releases" → "Create a new release"
3. 选择刚创建的 tag `v0.1.0`
4. 填写 Release 标题和说明
5. 上传 `.vsix` 文件
6. 点击 "Publish release"

用户可以从 GitHub Releases 下载 .vsix 文件安装。

## 更新插件版本

### 1. 更新版本号

```bash
# 自动更新版本号（可选 patch/minor/major）
npm version patch
```

或手动修改 `package.json` 中的 `version` 字段。

### 2. 重新编译和发布

```bash
npm run compile
vsce publish
```

或者只是打包：
```bash
vsce package
```

## 发布检查清单

在发布前，确认以下事项：

- [ ] `package.json` 中的所有 URL 都已更新
- [ ] `publisher` 字段已改为你的发布者名称
- [ ] 版本号正确
- [ ] README.md 文档完整
- [ ] 代码已编译（`npm run compile`）
- [ ] 没有未提交的更改
- [ ] 已创建 LICENSE 文件
- [ ] 图标文件存在（如果配置了）
- [ ] 已测试插件功能正常

## 常见问题

### Q: 打包时出现 "Missing publisher name" 错误
A: 在 `package.json` 中设置 `publisher` 字段。

### Q: 如何撤回已发布的版本？
A: 使用 `vsce unpublish your-publisher-name.extension-name@version`

### Q: 如何更新插件信息？
A: 修改 `package.json` 后重新发布即可。

### Q: 不想发布到市场，只想内部使用
A: 使用方式二，打包成 .vsix 文件分发即可。

### Q: 发布需要付费吗？
A: 不需要，VS Code 市场完全免费。

## 插件市场链接

发布成功后，插件会出现在：
- VS Code 扩展市场：`https://marketplace.visualstudio.com/items?itemName=your-publisher-name.ai-commit-message-generator`
- 可以直接在 VS Code 中搜索 "AI Commit Message Generator" 安装

## 推荐：添加 CI/CD 自动发布

可以使用 GitHub Actions 自动发布，创建 `.github/workflows/publish.yml`：

```yaml
name: Publish Extension

on:
  release:
    types: [created]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 20
      - run: npm install
      - run: npm run compile
      - run: npx vsce publish -p ${{ secrets.VSCE_TOKEN }}
```

在 GitHub 仓库设置中添加 Secret `VSCE_TOKEN`（值为你的 Personal Access Token）。

## 维护建议

- 定期更新依赖：`npm update`
- 关注用户反馈和 Issues
- 及时修复 Bug 并发布新版本
- 保持 README 文档最新
- 添加 CHANGELOG.md 记录版本变更

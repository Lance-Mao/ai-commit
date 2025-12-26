# 图标设置说明

## 当前状态
- ✅ 已创建 `icon.svg` - Git 风格的蓝色图标
- ⚠️ 需要转换为 PNG 格式

## 转换步骤

### 方法 1：使用在线工具（推荐）

1. 访问 [CloudConvert](https://cloudconvert.com/svg-to-png) 或 [SVG to PNG Converter](https://svgtopng.com/)
2. 上传 `icon.svg` 文件
3. 设置尺寸为 **128x128** 像素
4. 下载转换后的 `icon.png`
5. 将 `icon.png` 放在项目根目录

### 方法 2：使用 ImageMagick（命令行）

如果已安装 ImageMagick：

```bash
convert icon.svg -resize 128x128 icon.png
```

### 方法 3：使用在线 SVG 编辑器

1. 访问 [Inkscape](https://inkscape.org/release/) 或在线 SVG 编辑器
2. 打开 `icon.svg`
3. 导出为 PNG，设置 128x128 像素
4. 保存为 `icon.png`

### 方法 4：使用 VS Code 扩展

1. 安装 "SVG" 扩展
2. 右键 `icon.svg` → "Export PNG"
3. 设置尺寸为 128x128

## 完成后

转换完成后：
1. 确保 `icon.png` 在项目根目录
2. 运行 `npm run package` 重新打包
3. 图标会显示在 VS Code 扩展市场

## 图标要求

- 格式：PNG
- 尺寸：128x128 像素
- 位置：项目根目录 `icon.png`
- 背景：建议透明背景

## 当前配置

`package.json` 中已配置：
```json
{
  "icon": "icon.png"
}
```

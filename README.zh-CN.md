# Aurora Glass 极光玻璃主题

Aurora Glass 是一款 Pi Roam 深色主题。极光在半透明面板后缓慢移动，调高面板深度能让文字更清晰。只想保留玻璃效果时，选 **纯暗（Pure Dark）** 即可。

<p align="center"><img src="assets/logo.svg" width="88" alt=""></p>

[English](README.md) · [在线预览](https://bestdonger.github.io/pi-roam-aurora-glass/) · [版本下载](https://github.com/bestdonger/pi-roam-aurora-glass/releases)

[![Check](https://github.com/bestdonger/pi-roam-aurora-glass/actions/workflows/check.yml/badge.svg)](https://github.com/bestdonger/pi-roam-aurora-glass/actions/workflows/check.yml) [![MIT](https://img.shields.io/badge/license-MIT-96FFEC)](LICENSE) ![Version](https://img.shields.io/badge/version-1.1.0-A5A1FF) ![Pi Roam](https://img.shields.io/badge/Pi_Roam-1.10–1.11-83CFFA)

以下图片使用虚构的示例会话和主题的实际渲染代码。设置面板为插件原组件，对话区为交互预览。

![极光在 Pi Roam 对话区和侧栏后方移动](assets/previews/aurora.gif)

## 安装

适配 Pi Roam `^1.10.0`。主题只对 Pi Roam 实例的所有者生效，其他用户的网页外观保持不变。

**从 `local.aurora-glass` 迁移时，请先记下当前设置，再到「Plugins」停用旧插件。** 公开版的插件 ID 为 `bestdonger.aurora-glass`。同时启用两个版本可能导致样式和快捷键冲突。首次使用公开版时，如果还没有保存过设置，插件会从同一浏览器配置、同一 Pi Roam 站点导入旧版偏好，并保留原记录。

**Git**

在运行 Pi Roam 的机器上执行以下命令，或将以 `git:` 开头的完整来源粘贴到「Plugins → Add plugin」。

```sh
pi-roam plugin install git:github.com/bestdonger/pi-roam-aurora-glass@v1.1.0
```

**npm（待发布）**

1.1.0 发布到 npm 后，也可以用以下命令安装。两种方式任选其一。

```sh
pi-roam plugin install npm:pi-roam-aurora-glass@1.1.0
```

## 开始使用

按 **⌘K** 或 **Ctrl+K** 打开命令菜单，搜索 `Aurora Glass`，选择「Aurora Glass 极光设置」。面板支持简体中文和英文，调整时实时预览并自动保存。按 **Esc** 关闭面板。

按 **⌘⇧G** 或 **Ctrl+Shift+G** 在极光主题和 Pi Roam 原生外观之间切换。要修改原生配色，请先关闭极光。要移除插件，请打开「Plugins」。

![开启极光主题前后的 Pi Roam 界面](assets/screenshots/compare.webp)

## 调整外观

| 设置 | 默认值 | 调节建议 |
| --- | --- | --- |
| 背景 | 极光 | 选择「纯暗」 时不加载背景画布。 |
| 强调色 | `#96FFEC` | 可选五种预设色，也可输入 `#RRGGBB`。格式有误或颜色过暗时保留上次有效值。 |
| 面板深度 | 28% | 调高后，侧栏和主面板的底色更深。 |
| 磨砂强度 | 22px | 调低后，玻璃背后的细节更清晰。设为零可关闭磨砂。 |
| 极光亮度 | 72% | 阅读时如果觉得光带太亮，可以调低亮度。 |
| 极光动画 | 开启，标准速度 | 可单独暂停背景动画，保留界面交互动效。 |
| 渲染模式 | 自动 | 自动模式为侧栏、输入框和浮层添加磨砂。高质量模式还会为导航栏添加磨砂。节能模式关闭磨砂、暂停极光并缩短过渡时间。 |

切到其他标签页或开启系统的「减少动态效果」时，极光动画会暂停。恢复默认设置会同时启用主题。

<details>
<summary>查看实时调节效果</summary>

![通过设置面板实时调整外观](assets/previews/settings.gif)

</details>

## 主题图集

| Aurora | Midnight |
| --- | --- |
| ![Aurora](assets/screenshots/Aurora.webp) | ![Midnight](assets/screenshots/Midnight.webp) |
| **Nebula** | **Glacier** |
| ![Nebula](assets/screenshots/Nebula.webp) | ![Glacier](assets/screenshots/Glacier.webp) |
| **Forest** | **纯暗（Pure Dark）** |
| ![Forest](assets/screenshots/Forest.webp) | ![Pure Dark](assets/screenshots/Pure-Dark.webp) |

<details>
<summary>查看强调色、设置面板、工具输出和窄窗口效果</summary>

![强调色选项](assets/screenshots/accents.webp)
![设置面板](assets/screenshots/settings.webp)
![对话中的工具输出](assets/screenshots/tools.webp)
![窄窗口下的 Pi Roam](assets/screenshots/narrow.webp)

</details>

## 隐私与适用范围

浏览器在本地绘制背景，偏好设置保存在 `localStorage`。同一浏览器配置下，访问同一 Pi Roam 源的标签页共享设置。浏览器禁止保存时，调整仅对当前页面生效。插件不发送使用统计，也不依赖远程壁纸服务。

终端内容、嵌入网页、独立预览和系统窗口控件保留原有样式。Pi Roam 升级后，部分样式可能需要调整。遇到布局异常时，请先关闭主题对比，再附上已隐去敏感信息的截图[反馈问题](https://github.com/bestdonger/pi-roam-aurora-glass/issues/new/choose)。

## 本地开发

在仓库根目录依次执行以下命令。

```sh
npm ci
npm run check
npx playwright install chromium
npm test
npm run build
```

[贡献指南](CONTRIBUTING.md) · [安全问题反馈](SECURITY.md) · [更新日志](CHANGELOG.md) · [MIT 许可证](LICENSE)

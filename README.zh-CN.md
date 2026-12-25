# Aurora Glass 极光玻璃主题

Aurora Glass 为 Pi Roam 的浅色和深色界面添加半透明玻璃面板和极光背景，可按需开启动画。选择**纯色（Pure）**可隐藏极光，保留玻璃效果。

<p align="center"><img src="assets/logo.svg" width="88" alt=""></p>

[English](README.md) · [在线预览](https://bestdonger.github.io/pi-roam-aurora-glass/) · [版本下载](https://github.com/bestdonger/pi-roam-aurora-glass/releases)

[![Check](https://github.com/bestdonger/pi-roam-aurora-glass/actions/workflows/check.yml/badge.svg)](https://github.com/bestdonger/pi-roam-aurora-glass/actions/workflows/check.yml) [![MIT](https://img.shields.io/badge/license-MIT-96FFEC)](LICENSE) ![Version](https://img.shields.io/badge/version-1.4.1-A5A1FF) ![Pi Roam](https://img.shields.io/badge/Pi_Roam-1.10–1.11-83CFFA)

在线预览和下方图集展示深色模式，使用虚构的示例会话。

![极光在 Pi Roam 对话区和侧栏后方移动](assets/previews/aurora.gif)

## 安装

适配 Pi Roam `^1.10.0`。主题只对 Pi Roam 实例的所有者生效，其他用户的网页外观保持不变。

**从 `local.aurora-glass` 迁移时，请先记下当前设置，再到「Plugins」停用旧插件。** 公开版的插件 ID 为 `bestdonger.aurora-glass`。同时启用两个版本可能导致样式和快捷键冲突。首次使用公开版时，如果还没有保存过设置，插件会从同一浏览器配置、同一 Pi Roam 站点导入旧版偏好，并保留原记录。

如果已经通过其他来源安装了 `bestdonger.aurora-glass`，请先在「插件」中移除原安装源，保留已保存的数据。然后在运行 Pi Roam 的机器上执行以下命令。

```sh
pi-roam plugin install git:github.com/bestdonger/pi-roam-aurora-glass@v1.4.1
```

**配置迁移与回退**

首次使用新版时，原有外观设置会导入深色模式，浅色模式使用独立的默认值。新版写入 `bestdonger.aurora-glass.appearance.v2`，保留原键 `bestdonger.aurora-glass.appearance`。

插件分别校验两套外观。若新版配置完全损坏，启动时会保留原始数据，首次编辑时先备份再保存。若备份或保存失败，面板会提示更改仅在当前页面生效。同一站点的多个标签页按字段合并修改，同一字段以最后保存的值为准。

要回退到仅支持深色的 v1.1.0，请移除当前安装源，再在运行 Pi Roam 的机器上执行以下命令。旧版读取升级前的设置，不会读取新版中的改动。

```sh
pi-roam plugin install git:github.com/bestdonger/pi-roam-aurora-glass@v1.1.0
```

## 开始使用

在 Pi Roam「偏好设置 → 外观 → 主题」选择**浅色、深色或跟随系统**。跟随系统时，系统切换明暗外观后，插件会立即切换到对应的配置，无需刷新。

按 **⌘K** 或 **Ctrl+K** 打开命令菜单，搜索 `Aurora Glass`，选择「Aurora Glass 极光设置」。面板支持简体中文和英文，调整时实时预览并自动保存。按 **Esc** 关闭面板。

按 **⌘⇧G** 或 **Ctrl+Shift+G** 在极光主题和 Pi Roam 原生外观之间切换。开关插件会保留 Pi Roam 的主题选择。

拖动聊天列左侧或右侧边缘，消息和输入框会一起调整宽度。双击边缘恢复默认宽度。也可以按 Tab 聚焦边缘，用左右方向键调整，按 Enter 重置。同一浏览器和站点的会话共享宽度，聊天区域小于 688px 时自动适应窗口。

![开启极光主题前后的 Pi Roam 界面](assets/screenshots/compare.webp)

## 调整外观

设置面板只编辑当前生效的外观。浅色和深色分别保存下列参数，恢复默认值也只重置当前外观。

浅色下，极光交织翡翠青与淡紫，午夜从靛蓝渐变到银灰，星云融合玫瑰粉和杏桃橙，冰川铺开斜向冰蓝光带，森林透出鼠尾草绿与金色柔光。纯色保持白底。调低亮度只会减弱光带，保留背景色。

升级时，旧版浅色默认值 `#007F73` 会自动跟随外观。若你曾手动选择同一颜色，请再选一次即可固定。其他自定义颜色继续保留。

| 设置 | 调节建议 |
| --- | --- |
| 背景 | 六种预设都支持明暗外观。「纯色」使用浅色或深色底，不加载极光画布。 |
| 强调色 | 浅色默认跟随外观。选择预设色或输入 `#RRGGBB` 后，切换背景时保留手选颜色。深色默认 `#96FFEC`。 |
| 面板深度 | 调高可减少背景透出，让文字更清晰。 |
| 磨砂强度 | 调低可看清玻璃后的细节，设为零可关闭磨砂。 |
| 极光亮度 | 光带影响阅读时可调低亮度。 |

两种外观共享动画和渲染设置。首次使用时默认选择「自动」，背景静止，交互动效关闭。可手动开启极光动画并调整速度。渲染模式中的「自动」控制磨砂效果，「高质量」增加导航栏磨砂，「节能」关闭磨砂并暂停极光。切到其他标签页或开启系统的「减少动态效果」时，极光动画会暂停。

切换明暗主题时，「标准」过渡为 250 毫秒，「轻柔」为 150 毫秒。选择「节能」、关闭交互动效或在系统中开启「减少动态效果」时，主题立即切换。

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
| **Forest** | **纯色（Pure）** |
| ![Forest](assets/screenshots/Forest.webp) | ![Pure](assets/screenshots/Pure-Dark.webp) |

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

# Go Mod Finder (Web browser Extension)

[![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Edge Add-ons](https://img.shields.io/badge/Edge%20Add--ons-Store-blue.svg)](https://microsoftedge.microsoft.com/addons/detail/go-mod-finder/elchgjdeengilbmcpdcggmofbmljpdda)
> 极速查找！Go Mod Finder 是一款专为 Go 开发者设计的 Chrome 扩展程序，帮助您根据本地 Go 版本，快速匹配兼容的 Go 模块依赖版本，彻底告别版本冲突。

## ✨ 核心特性

* **版本精准匹配：** 输入本地 Go 版本（例如 `1.22`），自动遍历 Go Proxy，查找与您环境兼容的最新依赖版本。
* **兼容性检查：** 通过解析模块的 `go.mod` 文件，精确对比所需的最低 Go 版本与您的本地版本。
* **一键复制：** 找到兼容版本后，即时生成并提供 `go get module@version` 命令，方便快捷地添加到您的项目。
* **网络优化：** 根据用户 UI 语言自动选择 Go 代理 (`proxy.golang.org` 或 `goproxy.cn`)，确保查询速度最快。

## 🖥️ 安装和使用

### 方式一：从 Microsoft Edge 附加组件商店安装 (推荐)

[点击此处安装 Go Mod Finder](https://microsoftedge.microsoft.com/addons/detail/go-mod-finder/elchgjdeengilbmcpdcggmofbmljpdda)

### 方式二：手动安装 (开发者)

1.  将本项目代码克隆或下载到本地。
2.  打开 Chrome/Edge 浏览器，访问 `chrome://extensions/` 或者 `edge://extensions/`。
3.  开启右上角的 **“开发者模式”**。
4.  点击 **“加载已解压的扩展程序”**，选择您下载的 `go-mod-finder` 文件夹。
5.  点击地址栏右侧的扩展程序图标，打开面板即可使用。

## 🛠️ 如何使用

1.  **输入本地 Go 版本：** 在第一个输入框中，输入您本地环境使用的 Go 版本，例如 `1.22`。
2.  **输入模块路径：** 在第二个输入框中，输入您需要查找的 Go 模块路径，例如 `github.com/gin-gonic/gin`。
3.  **点击查找：** 点击 **`🔍 查找兼容版本`** 按钮。
4.  **获取命令：** 扩展程序将显示兼容的最新版本，并提供可一键复制的 `go get` 命令。

## 🚀 项目结构

本扩展程序遵循标准的 Manifest V3 架构。

| 文件名 | 职责 |
| :--- | :--- |
| `manifest.json` | 扩展程序配置清单，定义权限和入口。 |
| `background.js` | 后台服务工作线程，处理网络请求、版本排序和兼容性核心逻辑。 |
| `popup.html` | 用户界面 (UI) 结构和样式。 |
| `popup.js` | UI 交互逻辑、输入验证和与 `background.js` 的消息通信。 |
| `images/` | 包含所有扩展程序图标文件。 |

## 🤝 贡献

欢迎对本项目进行贡献！如果您有任何 bug 报告、功能建议或代码改进，请随时通过以下方式联系：

1.  在 [GitHub Issues](https://github.com/GuguLH/go-mod-finder/issues) 提交问题和建议。
2.  Fork 本项目并提交 Pull Request (PR)。

## 📝 许可证

本项目使用 **MIT 许可证**。详见 [LICENSE](LICENSE) 文件。

# Github下载器（Github-down）

开源且永久免费的 GitHub 加速下载工具 · v1.0.0 · 白色企业官网风界面 · 适用于 Windows / macOS / Linux

- 🌐 **在线体验（豆包版）**：<https://4mp7jsafswyhf.doubao.link/app/app_17n0gkcxwc7>
- 💻 **GitHub 仓库**：<https://github.com/kaiserdadi/github-down>

## 界面预览

**新手教程 · 流程演示**（循环播放：粘贴链接 → 解析资产 → 下载完成；模拟画面，不会真实下载）

![Github下载器 - 新手教程流程演示](assets/demo-tutorial.gif)

**下载页 · 解析 Release 资产**（示例：搜索并解析 BaaRai/ARTEX）

![Github下载器 - 下载页解析资产](assets/screenshot-download.png)

**工具库 · 下载记录与检查更新**（真实下载过的文件记录在本机，可按系统筛选、检查更新、重新下载）

![Github下载器 - 工具库](assets/screenshot-library.png)

## 目录结构

```
github-down/（仓库：https://github.com/kaiserdadi/github-down）
├── index.html      完整界面与全部功能（单文件，内联 CSS/JS，无外部依赖）
├── main.js         桌面版主进程（Electron）：窗口、选择文件夹、写文件
├── preload.js      桌面版预加载桥：把「选择文件夹 / 写入文件」暴露给页面
├── package.json    桌面版依赖与打包配置
├── assets/         界面预览图（README 用）
├── LICENSE         MIT 开源协议
└── README.md       本说明
```

## 用法一：直接当网页用（免安装，任何系统）

1. 用 **Chrome / Edge** 双击打开 `index.html`（也可以拖进浏览器窗口）。
2. 粘贴 GitHub 链接 → 点「解析链接」→ 点「下载」。
3. 「保存到 ▾」可选「选择文件夹…」，选桌面或任意文件夹，文件直接写进去；不选则保存到浏览器默认下载文件夹。
4. 若某条线路被浏览器跨域拦住，会自动交给浏览器自己下载（进度看浏览器下载栏）。

说明：解析依赖 `api.github.com`；下载走「加速线路」（gh-proxy.com / ghproxy.net / 直连）。下载记录、线路、Token 存在本机浏览器 localStorage。

## 用法二：桌面客户端（Electron，Windows / Linux / macOS 通用）

需要先装好 [Node.js](https://nodejs.org/) 18 及以上版本，然后在本目录（`github-down/`）执行：

```bash
npm install        # 安装依赖（首次需要联网，会下载 Electron）
npm start          # 直接运行桌面版
```

打包成安装包（产物在 `release/` 目录）：

```bash
npm run dist:win     # Windows：NSIS 安装包 + 免安装 portable
npm run dist:linux   # Linux：AppImage + deb
npm run dist:mac     # macOS：dmg
```

> 在哪个系统上打包就产出哪个系统的安装包（例如 Windows 版需要在 Windows 上执行 `npm run dist:win`）。

桌面版比网页版多做的事：
- 「保存到 ▾ → 选择文件夹…」调用的是**系统原生文件夹对话框**，选桌面/下载/任意目录都行，下载完成后由主进程直接把文件写入该文件夹（同名文件自动改名为 `xxx (1).ext`）。
- 未选文件夹时保存到系统默认下载目录。
- 页面里的「在 GitHub 打开」等外链用系统浏览器打开，不会把应用窗口带走。

## 功能一览

| 页面 | 功能 |
| --- | --- |
| 下载 | 解析仓库 / Release / 指定版本 / 单个资产 / raw 链接；资产列表按系统标注「推荐 · 适配当前系统」；真实进度、速度、实际线路；取消 / 重试 / 全部下载；保存位置自选 |
| 搜索 | 关键词搜索 GitHub 仓库，按星标从多到少显示前 10 条；点击结果直接解析该仓库 Release 并下载 |
| 新手教程 | 三步上手说明 + 循环播放的流程演示（模拟画面与示例数据，不会真实下载） |
| 加速线路 | 线路测速（延迟 ms）、切换当前线路、添加自定义加速前缀、连通性检测（GitHub API / 直连 / 当前线路）、线路策略（自动切换 / 仅直连） |
| 工具库 | 记录真实下载过的文件（本机保存），按 Windows / macOS / Linux 筛选，检查更新、一键更新、重新下载 |
| 设置 | GitHub Token（匿名 60 次/小时 → 填 Token 5000 次/小时）、保存位置、下载完成系统通知、清空本机记录 |

## 注意事项

- 解析与检查更新受 GitHub API 匿名限流（60 次/小时），在「设置」里填 GitHub Token 可提高到 5000 次/小时，Token 只保存在本机。
- 进度条能否显示取决于线路是否允许浏览器跨域读取响应头；`gh-proxy.com` 支持，若拿不到进度会自动换线路，最终回退为浏览器原生下载。
- 大文件通过浏览器 fetch 读入内存后保存，超大文件（GB 级）建议直接用浏览器原生下载回退。
- 本项目开源且永久免费，代码即全部内容，可自行修改与分发（MIT）。

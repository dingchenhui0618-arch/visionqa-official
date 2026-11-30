# VisionQA 官网

面向内容团队的「判断层」官网。静态站点，无运行时框架依赖。

- 线上：https://visionqa.dionysusding.cn/
- 官网源码：https://github.com/dingchenhui0618-arch/visionqa-official
- 产品仓库：https://github.com/dingchenhui0618-arch/VisionQA
- 内容依据：`D:/Projects/creator-canvas-studio`（VisionQA Workbench，v0.9.315）与本机 VisionQA 阶段会话记录

![官网首屏](docs/hero-workbench.png)

完整页面：`docs/site-desktop.png`（1440）、`docs/site-tablet.png`（1024）、`docs/site-mobile.png`（390）。

## 定位

VisionQA 不是「再做一个创作工具」。它是一张创作画布：找爆款、拆结构、复刻画面、视觉评审、交付存档，每一步都留在同一张画布和同一条运行记录上。

页面用 12 个节点把这件事讲完：检索 → 拆解 → 入库 → 复刻 → 抽帧 → 分镜 → 画布 → 智能体 → 评审 → 修正 → 封存 → 回执。

## 首页右侧的工作台

右边不是产品截图，是一块用 HTML/CSS 画出来的**可交互工作台示意**，和真实工作台同构：

- 工具轨、画布节点（分镜条 / 主片 / 时间线）、智能体侧栏、运行步骤、底部状态栏。
- 点画布节点切换选中，侧栏换成该节点的信息；「画布 / 智能体 / 评审」三个视图可切；缩放 60–140%；主片可播放；「继续运行」会推进节点，走完 4 步后状态变为「评审就绪 · 需人工确认」。
- 所有状态都是界面示意，不冒充接口返回；文案里的坐标与结论来自 VisualReview 契约。

## 设计系统

- **底色**：近黑 #07080a，纸面段落 #f1f0eb；彩色只用于证据与状态，不做装饰渐变。
- **字体**：自托管 Geist + Geist Mono；中文回退苹方 / 微软雅黑 / Noto Sans SC。
- **间距**：4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128。
- **栅格**：1320px shell，12 列语义，桌面 / 平板 / 手机三档。
- **动效**：滚动揭示、运行步骤、播放与缩放；prefers-reduced-motion 全关。
- **可访问性**：键盘焦点、跳转链接、语义标题、替代文本、对比度与横向溢出检查。

## 目录

    index.html                  页面结构（含工作台与评审画布两块界面示意）
    styles.css                  设计 token 与全部样式
    main.js                     导航 / 揭示 / 工作台交互 / 评审标记联动
    og.html / og.png            1200×630 社交卡片（og.html 是源，og.png 由脚本渲染）
    assets/img/app-*.webp       真实工作台界面截图
    assets/img/og-workbench.webp 社交卡片右侧的工作台渲染图
    assets/fonts/*.woff2        Geist / Geist Mono
    scripts/build.mjs           生成 dist
    scripts/serve.mjs           本地静态服务
    scripts/shots.py            1440 / 1024 / 390 真实 Chromium 截图
    scripts/live.py             线上复测截图与 `live-qa.json`
    scripts/qa.py               交互与可访问性检查（视图切换、节点选择、缩放、播放、运行、标记联动、手机菜单、六档宽度）
    scripts/ogshot.py           截取工作台示意 → assets/img/og-workbench.webp
    scripts/og.py               从 og.html 渲染 og.png
    scripts/deploy.sh           服务器侧解包与切换脚本
    deploy/nginx.conf           nginx 静态站点配置
    docs/                       真实渲染截图（本地与线上）

## 本地运行

    cd D:/Projects/visionqa-official
    node scripts/build.mjs
    node scripts/serve.mjs dist 4178
    # http://127.0.0.1:4178/

截图、交互检查与卡片（需要 Playwright Chromium）：

    $py = "C:/Users/123/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe"
    & $py scripts/shots.py     # docs/site-desktop.png · site-tablet.png · site-mobile.png
    & $py scripts/qa.py        # scripts/qa.json
    & $py scripts/ogshot.py    # assets/img/og-workbench.webp（先起本地服务）
    & $py scripts/og.py        # og.png（1200×630）
    & $py scripts/live.py      # docs/live-desktop.png · live-mobile.png · scripts/live-qa.json

截图脚本在强制揭示 `[data-reveal]` 之后等 1.2s 再截，等的是 275ms 阶梯延迟加过渡；不等就会把整块内容截成空白。

## 部署

目标机与密钥记录在 `.local/deploy-target.md`（不入库）。域名与证书已就绪。

    # 1) 构建并打包
    node scripts/build.mjs
    $ts = Get-Date -Format yyyyMMddHHmmss
    tar -czf "site-$ts.tgz" -C dist .

    # 2) 上传
    scp -i "$env:USERPROFILE/.ssh/<deploy-key>" "site-$ts.tgz" root@<deploy-host>:/tmp/

    # 3) 解包到 release，原子切换 current，再 reload nginx
    ssh -i "$env:USERPROFILE/.ssh/<deploy-key>" root@<deploy-host> \
      "set -e; BASE=/www/wwwroot/visionqa.dionysusding.cn/official; \
       mkdir -p \$BASE/releases/site-$ts; tar -xzf /tmp/site-$ts.tgz -C \$BASE/releases/site-$ts; \
       chown -R www:www \$BASE; ln -sfn \$BASE/releases/site-$ts \$BASE/current; \
       nginx -t && systemctl reload nginx"

回滚：把 `official/current` 指回上一版 release 目录，再 `systemctl reload nginx`。首次切换到静态站时，把 deploy/nginx.conf 覆盖到服务器的 `/etc/nginx/conf.d/visionqa.dionysusding.cn.conf`（先备份）。

## 线上核验

| 项目 | 结果 |
| --- | --- |
| release | `site-20261130135600`（`official/current` 符号链接） |
| 首页 | 200，Content-Type text/html，nginx 1.30.2 |
| `/api/health` | 200 `{"ok":true,"service":"visionqa-official"}` |
| `/og.png` | 200，189133 字节，sha256 `CEFDAA92…26F1C68B` |
| 横向溢出 | 320 / 390 / 768 / 1024 / 1440 / 1920 六档均为 0 |
| 控制台错误 / 失败请求 | 0 / 0 |
| 工作台交互 | 视图切换、节点选择、缩放 110%、播放、运行到 4/4 全部通过 |
| 评审联动 | 悬停第 2 条结论，画布上 02 框高亮 |

线上渲染截图：`docs/live-desktop.png`、`docs/live-mobile.png`。

## 事实边界

- 产品截图来自 creator-canvas-studio/docs 的真实界面；首页与评审区的画布是 HTML/CSS 绘制的界面示意，不是客户素材，也不代表真实运行结果。
- 页面上的「需人工确认 / 阻断 / 无法判断」是 VisualReview 契约的示例，不代表模型准确率。
- 价格、SLA、客户数量、性能结论均未在页面上编造；内测申请指向 GitHub Issues。
- 默认 Mock；真实多模态 Provider 需要宿主在本地显式配置。

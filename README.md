# VisionQA 官网

面向内容团队的「判断层」官网。静态站点，无运行时框架依赖。

- 线上：https://visionqa.dionysusding.cn/
- 官网源码：https://github.com/dingchenhui0618-arch/visionqa-official
- 产品仓库：https://github.com/dingchenhui0618-arch/VisionQA
- 内容依据：`D:/Projects/creator-canvas-studio`（VisionQA Workbench，v0.9.315）与本机 VisionQA 阶段会话记录

![官网首屏](docs/site-desktop.png)

## 定位

VisionQA 不是「再做一个创作工具」。它站在判断侧：找爆款、拆结构、复刻画面、视觉评审、交付存档，每一步都留下可复查的证据。

页面用 12 个节点把这件事讲完：检索 → 拆解 → 入库 → 复刻 → 抽帧 → 分镜 → 画布 → 智能体 → 评审 → 修正 → 封存 → 回执。

## 设计系统

- **底色**：近黑 #07080a，纸面段落 #f1f0eb；彩色只用于证据/状态，不做装饰渐变。
- **字体**：自托管 Geist + Geist Mono；中文回退苹方 / 微软雅黑 / Noto Sans SC。
- **间距**：4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128。
- **栅格**：1320px shell，12 列语义，桌面 / 平板 / 手机三档。
- **动效**：滚动揭示、评审标注切换、修正前后拖动；prefers-reduced-motion 全关。
- **可访问性**：键盘焦点、跳转链接、语义标题、替代文本、对比度与横向溢出检查。

## 目录

    index.html            页面结构
    styles.css            设计 token 与全部样式
    main.js               导航 / 揭示 / 对比 / 复制
    og.html / og.png      1200×630 社交卡片（og.html 是源，og.png 由脚本渲染）
    assets/img/*.webp     产品实拍与合成测试素材
    assets/fonts/*.woff2  Geist / Geist Mono
    scripts/build.mjs     生成 dist（index / 404 / og.html / 静态资源）
    scripts/serve.mjs     本地静态服务
    scripts/shots.py      1440 / 1024 / 390 真实 Chromium 截图
    scripts/live.py       线上复测截图与 `live-qa.json`
    scripts/qa.py         交互与可访问性检查（锚点、图片、溢出、标注切换、对比滑块、手机菜单）
    scripts/og.py         从 og.html 渲染 og.png
    scripts/deploy.sh     服务器侧解包与切换脚本
    deploy/nginx.conf     nginx 静态站点配置
    docs/                 真实渲染截图（本地与线上）

## 本地运行

    cd D:/Projects/visionqa-official
    node scripts/build.mjs
    node scripts/serve.mjs dist 4178
    # http://127.0.0.1:4178/

截图、交互检查与社交卡片（需要 Playwright Chromium）：

    $py = "C:/Users/123/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe"
    & $py scripts/shots.py     # docs/site-desktop.png · site-tablet.png · site-mobile.png
    & $py scripts/qa.py        # scripts/qa.json
    & $py scripts/og.py        # og.png（1200×630）
    & $py scripts/live.py      # docs/live-desktop.png · live-mobile.png · scripts/live-qa.json

截图脚本会在强制揭示 `[data-reveal]` 之后等 1.2s 再截，等的是 275ms 的阶梯延迟加过渡；不等就会把整块内容截成空白。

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

## 线上核验（2026-11-30）

| 项目 | 结果 |
| --- | --- |
| release | `site-20261130131800`（`official/current` 符号链接） |
| 首页 | 200，Content-Type text/html，nginx 1.30.2 |
| `/api/health` | 200 `{"ok":true,"service":"visionqa-official"}` |
| `/og.png` | 200，234358 字节，sha256 `74253230…84e8d5c` |
| 横向溢出 | 1440 / 1024 / 390 三档均为 0 |
| 控制台错误 / 失败请求 | 0 / 0 |
| 社交卡片 | og:image 为绝对地址，1200×630，渲染自 og.html |

线上渲染截图：`docs/live-desktop.png`、`docs/live-mobile.png`。

## 事实边界

- 产品截图来自 creator-canvas-studio/docs 的真实界面；模特图为合成测试素材（`D:/VisionQA/data/repair_benchmark_v0.1`），不是客户案例。
- 页面上的「需人工确认 / 阻断 / 无法判断」是 VisualReview 契约的示例，不代表模型准确率。
- 价格、SLA、客户数量、性能结论均未在页面上编造；内测申请指向 GitHub Issues。
- 默认 Mock；真实多模态 Provider 需要宿主在本地显式配置。

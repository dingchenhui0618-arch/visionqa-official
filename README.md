# VisionQA 官网

有据可查的视觉评审与内容创作工作台的官网。静态站点，无运行时框架依赖。

- 线上：https://visionqa.dionysusding.cn/
- 工作台：https://visionqa.cn
- 产品仓库：https://github.com/dingchenhui0618-arch/VisionQA
- 官网源码：https://github.com/dingchenhui0618-arch/visionqa-official

![官网首屏](docs/hero-workbench.png)

## 定位

VisionQA 不是「再做一个创作工具」。它是一张内容工作台：找参考、拆结构、出片、评审、上线看数据，每一步都留下证据。

结论只有三种——**通过 / 需人工确认 / 不通过**；每条判断必须指向画面上的具体区域（像素锚点）；定位不到证据的，一律写「无法判断」。

## 页面结构

| 区块 | 内容 |
| --- | --- |
| Hero | 左侧定位与事实；右侧「产品卷轴」：六张工作面卡片，可拖动、点选、自动播放 |
| 01 工作台 | 六张真实界面截图组成的联系表（contact sheet），指针移动时轻微倾斜 |
| 02 流水线 | 爆款雷达 → 模板库 → 一键复刻 → 画布与出片 → 视觉评审 → 数据看板 |
| 03 视觉评审 | 真实评审界面 + 三分类结论卡（不通过 / 需人工确认 / 无法判断） |
| 04 交付 | 复刻 Spec 与交片校验：前 5 步完成、mp4/h264、≤64 MB、时长/比例、首帧非黑 |
| 05 边界 | 只出预览成片、不承诺 SLA、Beta 边界、不转存原片 |
| 06 入口 | 进入工作台 / GitHub / 反馈 |
| 404 | 物理掉落的卡片场景 + 回到首页（Matter.js） |

![404 页面](docs/404-desktop.png)

## 交互

- **产品卷轴**：指针拖动（阈值 40px）或点卡片切换；左右按钮、自动播放（4.2s）、键盘 ← →；进度尺与计数同步；`prefers-reduced-motion` 下不自动播放。
- **联系表**：指针在容器内移动时整块做 ≤2.4° 的透视倾斜，离开复位；单元格悬停放大 3%。
- **404**：Matter.js 物理场景，8 张彩色卡片掉落、可拖动；窗口缩放时重建边界并同步卡片尺寸。
- **导航**：滚动高亮、进度条、手机菜单（Esc 关闭）、跳转链接。

## 设计系统

- **底色**：近黑 #07080a，纸面段落 #f1f0eb；彩色只用于证据与状态。
- **字体**：自托管 Geist + Geist Mono；中文回退苹方 / 微软雅黑 / Noto Sans SC。
- **间距**：4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128。
- **栅格**：1320px shell；桌面 / 平板 / 手机三档。
- **可访问性**：跳转链接、语义标题、替代文本、键盘可操作、对比度与横向溢出检查。

## 目录

    index.html                  首页结构
    404.html                    404（Matter.js 物理场景）
    styles.css                  设计 token 与全部样式
    main.js                     导航 / 揭示 / 产品卷轴 / 联系表
    og.html / og.png            1200×630 社交卡片（og.html 是源）
    assets/img/reel/*.svg       产品卷轴的六张封面（程序化 SVG）
    assets/img/shots/*.webp     真实产品界面（已裁掉账号与侧栏）
    assets/vendor/matter.min.js 404 物理引擎（MIT）
    assets/fonts/*.woff2        Geist / Geist Mono
    scripts/build.mjs           生成 dist
    scripts/serve.mjs           本地静态服务
    scripts/shots.py            1440 / 1024 / 390 真实 Chromium 截图
    scripts/live.py             线上复测截图与 live-qa.json
    scripts/qa.py               交互与可访问性检查（卷轴、联系表、导航、404、六档宽度）
    scripts/og.py               从 og.html 渲染 og.png
    scripts/deploy.sh           服务器侧解包与切换脚本
    deploy/nginx.conf           nginx 静态站点配置
    docs/                       真实渲染截图

## 本地运行

    cd D:/Projects/visionqa-official
    node scripts/build.mjs
    node scripts/serve.mjs dist 4178
    # http://127.0.0.1:4178/

截图与检查：

    $py = "C:/Users/123/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe"
    & $py scripts/shots.py     # docs/site-desktop.png · site-tablet.png · site-mobile.png
    & $py scripts/qa.py        # scripts/qa.json
    & $py scripts/og.py        # og.png（1200×630）
    & $py scripts/live.py      # docs/live-desktop.png · live-mobile.png · scripts/live-qa.json

截图脚本在强制揭示 `[data-reveal]` 之后等 1.2s 再截，等的是 275ms 阶梯延迟加过渡；不等就会把整块内容截成空白。

## 部署

目标机与密钥记录在 `.local/deploy-target.md`（不入库）。域名与证书已就绪。

    node scripts/build.mjs
    $ts = Get-Date -Format yyyyMMddHHmmss
    tar -czf "site-$ts.tgz" -C dist .
    scp -i "$env:USERPROFILE/.ssh/<deploy-key>" "site-$ts.tgz" root@<deploy-host>:/tmp/
    ssh -i "$env:USERPROFILE/.ssh/<deploy-key>" root@<deploy-host> \
      "set -e; BASE=/www/wwwroot/visionqa.dionysusding.cn/official; \
       mkdir -p \$BASE/releases/site-$ts; tar -xzf /tmp/site-$ts.tgz -C \$BASE/releases/site-$ts; \
       chown -R www:www \$BASE; ln -sfn \$BASE/releases/site-$ts \$BASE/current; \
       nginx -t && systemctl reload nginx"

回滚：把 `official/current` 指回上一版 release，再 `systemctl reload nginx`。

## 线上核验

| 项目 | 结果 |
| --- | --- |
| release | `site-20261204142500`（`official/current` 符号链接） |
| 首页 | 200，text/html，nginx 1.30.2 |
| `/api/health` | 200 `{"ok":true,"service":"visionqa-official"}` |
| `/og.png` | 200，183598 字节，sha256 `81102BA5…9E631196` |
| 横向溢出 | 320 / 390 / 768 / 1024 / 1440 / 1920 六档均为 0 |
| 控制台错误 / 失败请求 | 0 / 0 |
| 卷轴 | 点选、上一张/下一张、播放、计数 05/06 通过 |
| 联系表 | 倾斜 transform 生效 |
| 404 | 8 张卡片落位、无 JS 错误、无横向溢出 |

线上渲染截图：`docs/live-desktop.png`、`docs/live-mobile.png`。

## 素材与许可

- 界面截图来自产品仓库 `D:/Projects/VisionQA/docs`，已裁掉侧栏与账号信息；页面上的「demo 数据」不代表客户采用或生产稳定性。
- 版式参考 **React Bits Pro**（项目已获授权）的 ElasticReel / ContactSheet / 404 场景；本仓库的实现是用原生 HTML/CSS/JS 重写的，**未复制其源码**。
- 404 物理引擎为 [Matter.js](https://brm.io/matter-js/)（MIT），本地 vendor 化，未走 CDN。
- 产品源码按 PolyForm Noncommercial 1.0.0 授权；本仓库只包含官网静态资源。

## 事实边界

- 执行器 v1 只出预览成片（`renderer=preview-montage`），不是动效引擎。
- 不承诺 SLA；公开测试阶段，可用性与数据保留以实际部署为准。
- 工作流节点编排仍是 Beta，仅管理员可用。
- 只保存公开内容的链接与结构，不下载、不转存原片；素材、音乐与出镜授权由使用者自行确认。

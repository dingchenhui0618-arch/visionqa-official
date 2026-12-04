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
| Hero（白底） | 居中标题 + 七张工作面卡片墙。**纯白底、只用黑白灰**，卡片去色；waves 画成浅灰。指针在区域内移动时卡片做 3D 倾斜，进场逐张上浮；导航在 Hero 范围内反色为黑字，滚出 Hero 回到深色玻璃 |
| 01 联系表 | **第二个整屏区块**：WebGL 照片流从中心向外涌出。可拖动、点击放大（Esc 关闭）、方向键推流、空格暂停；滚轮不劫持，停在画面上也能直接滚到下一屏。当前是八张占位人像，替换方式见下文 |
| 02 工作台 | 六张真实界面截图组成的联系表，指针移动时整块轻微倾斜 |
| 03 流水线 | 爆款雷达 → 模板库 → 一键复刻 → 画布与出片 → 视觉评审 → 数据看板 |
| 04 视觉评审 | 真实评审界面 + 三分类结论卡（不通过 / 需人工确认 / 无法判断） |
| 05 交付 | 复刻 Spec 与交片校验：前 5 步完成、mp4/h264、≤64 MB、时长/比例、首帧非黑 |
| 06 边界 | 只出预览成片、不承诺 SLA、Beta 边界、不转存原片 |
| 07 入口 | 进入工作台 / GitHub / 反馈 |
| 08 动效 | **页尾整屏铺满**：Matter.js 物理场景，八张彩色卡片掉落、可拖动、可「重新落下」。无边框、无圆角、无阴影，左右直接顶到视口边缘；地面抬高 56px，卡片不会压住底部提示与按钮 |
| 404 | 静态 404 页：大号描边 404 + 回首页（物理动效已移到首页 08 区） |

![联系表](docs/gallery.png)

![首页动效区](docs/playground.png)

![手机首屏](docs/mobile-hero.png)

## 交互

- **Hero 卡片墙**：以 Hero2 的版式为参照——居中标题、两列 + 三张单卡的错落网格；指针在区域内移动时，每张卡片按「与指针的距离」计算 rotateX / rotateY（±18°，弹簧式插值），离开归零。
- **导航反色**：`main.js` 的 `heroStage` 按滚动位置切换 `nav.dataset.tone` 与 `body.dataset.navTone`；Hero 内是黑字 / 浅线，滚过后回到深色玻璃。
- **波浪背景**：Canvas 画三条正弦波，颜色与透明度读 `--wave-rgb` / `--wave-alpha`，所以白底 Hero 里自动变成浅灰线；`prefers-reduced-motion` 下只画静止一帧。
- **进场**：七张卡片错峰 260–680ms 上浮，`translate` 与 `opacity` 独立于倾斜用的 `transform`，两者不打架。
- **联系表**：three.js 逐帧绘制，18 张卡片沿螺旋从中心流向边缘并「显影」；拖动改变半径与自转、悬停减速、点击把一张放大到画面中央并显示标题、Esc 关闭、方向键推流、空格暂停。**不劫持滚轮**——指针停在画面上时滚轮照常滚页面，整屏区块不会把人卡住。进入视口才开始请求动画帧，滚出视口立刻停，`prefers-reduced-motion` 只渲一帧静止画面。
- **工作台联系表**：指针移动时整块做 ≤2.4° 的透视倾斜，离开复位。
- **动效区**：Matter.js 重力、拖拽约束、限速与窗口缩放重建边界；「重新落下」把八张卡片送回顶部；进入视口才初始化，不拖慢首屏。Matter 自带的 `wheel` 监听会 `preventDefault`，已在初始化后摘掉，页尾也能一直滚到底。
- **404**：纯静态，无脚本。

## 设计系统

- **底色**：近黑 #07080a，纸面段落 #f1f0eb；彩色只用于证据与状态。
- **Hero**：白底 #fff，文字 #0a0a0b，辅助文字 #5f636b / #7c8087，分隔线 rgba(10,10,11,.10)；卡片图走 `grayscale(1)`，按钮黑底白字 + 浅灰次级，不用绿点与紫色强调。
- **字体**：自托管 Geist + Geist Mono；中文回退苹方 / 微软雅黑 / Noto Sans SC。
- **间距**：4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128。
- **栅格**：1320px shell；桌面 / 平板 / 手机三档。联系表与动效区是例外：故意整屏铺满，不套 shell。

## 目录

    index.html                      首页结构
    404.html                        404（静态）
    styles.css                      设计 token 与全部样式
    main.js                         导航 / 揭示 / 波浪 / 卡片倾斜 / 联系表倾斜 / 物理动效
    og.html / og.png                1200×630 社交卡片（og.html 是源）
    assets/img/reel/*.svg           卡片墙的七张封面（程序化 SVG）
    assets/img/shots/*.webp         真实产品界面（已裁掉侧栏与账号）
    assets/img/contact/*.webp       联系表的八张占位人像（替换成自己的图即可）
    assets/contact-sheet.js         联系表打包产物（esbuild，内含 three.js）
    assets/vendor/matter.min.js     动效区物理引擎（MIT）
    scripts/contact-sheet.src.ts    联系表源码（从组件抽出、去掉 React 包装）
    scripts/vendor/three.module.js  three.js r169（MIT，只参与打包，不进 dist）
    scripts/build.mjs               生成 dist
    scripts/serve.mjs               本地静态服务
    scripts/shots.py                1440 / 1024 / 390 真实 Chromium 截图
    scripts/live.py                 线上复测截图与 live-qa.json
    scripts/qa.py                   交互与可访问性检查（导航反色、联系表、动效区、404、六档宽度）
    scripts/og.py                   从 og.html 渲染 og.png
    scripts/deploy.sh               服务器侧解包与切换脚本
    deploy/nginx.conf               nginx 静态站点配置
    docs/                           真实渲染截图

## 联系表：怎么换图

联系表内容写在 `scripts/contact-sheet.src.ts` 的 `contactItems` 里，改完重新打包：

    npx --yes esbuild scripts/contact-sheet.src.ts --bundle --minify --format=esm --target=es2020 --outfile=assets/contact-sheet.js
    node scripts/build.mjs

两种改法：

1. **只换图**：按同名覆盖 `assets/img/contact/*.webp`（建议 4:5 竖图、单张 ≤300 KB）。文案沿用现有标题。
2. **换图 + 换文案 + 改数量**：改 `contactItems` 的 `src` / `title` / `subtitle`，数组长度随意；卡片数由挂载时的 `count`（默认 18）决定，与图片数量无关。

样式参数集中在 `mountContactSheet` 的 `settings`：`size` 卡片大小、`speed` 流速、`aspect` 比例、`radius` 圆角、`develop` 显影、`edgeFade` 边缘渐隐、`hoverSlow` 悬停减速。

## 本地运行

    cd D:/Projects/visionqa-official
    node scripts/build.mjs
    node scripts/serve.mjs dist 4178
    # http://127.0.0.1:4178/

截图与检查：

    $py = "C:/Users/123/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe"
    & $py scripts/shots.py     # docs/site-desktop.png · site-tablet.png · site-mobile.png · hero-workbench.png · gallery.png · playground.png · mobile-hero.png
    & $py scripts/qa.py        # scripts/qa.json
    & $py scripts/og.py        # og.png（1200×630）
    & $py scripts/live.py      # docs/live-desktop.png · live-mobile.png · scripts/live-qa.json

截图脚本的三个细节，缺一个就会截坏：

1. 先强制揭示 `[data-reveal]`，再以 80% 视口高度滚一遍页面，触发动效区的 IntersectionObserver 与物理落卡。
2. 联系表是 WebGL，会一直重绘。截图前把它 focus 后按空格（`held`）暂停，并用 `window.__csDebug().frames` 确认帧号不再增长；这个探针只在地址带 `?csdebug=1` 时挂载，线上默认没有。
3. 用默认 headless 参数（ANGLE / SwiftShader 自带的快路径）。显式加 `--use-gl=angle --use-angle=swiftshader` 会慢四倍且截图偶发失败；整页一次性截图在软件渲染下同样会失败，所以改成按屏截取再用 Pillow 拼接。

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
| release | `site-20261204182833`（`official/current` 符号链接） |
| 首页 | 200，text/html，nginx 1.30.2 |
| `/api/health` | 200 `{"ok":true,"service":"visionqa-official"}` |
| `/assets/contact-sheet.js` | 200，495443 字节 |
| `/assets/img/contact/sienna.webp` | 200，176002 字节 |
| 横向溢出 | 320 / 390 / 768 / 1024 / 1440 / 1920 六档均为 0 |
| 控制台错误 / 失败请求 | 0 / 0；14 张 `<img>` 全部加载 |
| 导航反色 | Hero 内 `tone=light`（黑字白底），滚出 Hero 回 `dark` |
| Hero | 白底 `rgb(255,255,255)`，7 张卡片全部进场，指针倾斜 transform 生效 |
| 联系表 | 整屏 1000px，canvas 1440×999，18 张卡片，帧号持续增长，无回退提示 |
| 工作台联系表 | 指针移动后整块倾斜（computed transform 带 perspective），离开复位 |
| 动效区 | 8 张卡片落位且停在 HUD 之上、可拖动、「重新落下」复位；整屏铺满、无边框 |
| 404 | 线上未知路径返回 404，静态页无脚本错误 |

线上渲染截图：`docs/live-desktop.png`、`docs/live-mobile.png`。

## 素材与许可

- 界面截图来自产品仓库 `D:/Projects/VisionQA/docs`，已裁掉侧栏与账号信息；demo 数据不代表客户采用或生产稳定性。
- 版式参照 **React Bits Pro** 的 Hero2 卡片墙、ContactSheet 联系表与 404 场景（项目已获授权）。联系表是把这个组件的 three.js 部分抽出来、去掉 React 包装后接在本站上，所以 `scripts/contact-sheet.src.ts` 里的着色器与 `createStream` 与上游一致；其余版式是用原生 HTML/CSS/JS 重写的。
- 联系表的八张人像来自 React Bits Pro 的演示素材，**是占位图**，上线前应替换为自有图片；文件名与替换方法见上文。
- three.js 为 r169（MIT），随包打进 `assets/contact-sheet.js`，不进 `dist`。
- 物理引擎为 [Matter.js](https://brm.io/matter-js/)（MIT），本地 vendor 化，未走 CDN。
- 产品源码按 PolyForm Noncommercial 1.0.0 授权；本仓库只包含官网静态资源。

## 事实边界

- 执行器 v1 只出预览成片（`renderer=preview-montage`），不是动效引擎。
- 不承诺 SLA；公开测试阶段，可用性与数据保留以实际部署为准。
- 工作流节点编排仍是 Beta，仅管理员可用。
- 只保存公开内容的链接与结构，不下载、不转存原片；素材、音乐与出镜授权由使用者自行确认。

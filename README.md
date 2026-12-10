# VisionQA 官网

有据可查的合规评审工作台的官网。静态站点，无运行时框架依赖。

- 线上：https://visionqa.cn/（官网根路径）
- 工作台：https://visionqa.cn/workbench/（登录态由顶部「登录 / 进入工作台」按钮判断）
- 旧域名 https://visionqa.dionysusding.cn/ 已 301 到新域名
- 产品仓库：https://github.com/dingchenhui0618-arch/VisionQA
- 官网源码：https://github.com/dingchenhui0618-arch/visionqa-official

![官网首屏](docs/hero-workbench.png)

## 定位

VisionQA 不是「再做一个内容工具」。它是一张内容合规工作台：收样本、拆风险、对规则、出证据、出结论、交评审单，每一步都留下证据。

结论只有三种——**通过 / 需人工确认 / 不通过**；每条判断必须指向画面上的具体区域（像素锚点）并给出条款依据；定位不到依据的，一律写「无法判断」。

## 页面结构

| 区块 | 内容 |
| --- | --- |
| Hero（白底） | 居中标题「每一帧，都有依据。」+ 副标「六个工作面接成一条链，跑完一次能复用下一次；效果不靠感觉，靠播放说话。」+ 七张工作面卡片墙（两列错落 + 三张单卡）。指针在区域内移动时每张卡按距离做 rotateX / rotateY（±18°，弹簧插值），进场逐张上浮。**纯白底、只用黑白灰**，卡片去色；导航压在白底上时反色为黑字 |
| 01 作品墙 | **第二个整屏区块**：WebGL 作品流从中心向外涌出，19 条作品（9 张作品图 + 10 条 3 秒无声循环；墙面同时 18 张，多出的一条在流里轮换），**每条按自己原始比例出卡（3:4、2:3、9:16、16:9 混排，不裁不压扁）**，图片 900 宽 webp，视频 720 宽 H.264、单条 ≤0.3 MB。可拖动、点击放大（Esc 关闭）、方向键推流、空格暂停（同时暂停视频）；滚轮不劫持，停在画面上也能直接滚到下一屏。数据在 `scripts/contact-sheet.src.ts` 的 `contactItems`（打包进 `assets/contact-sheet.js`），素材在 `assets/img/works-wall-v2/` |
| 02 工作台 | **浅底、居中、单张大卡 + 六颗胶囊**（参照 DeepSeek 官网的功能展示写法）：六块**渲染界面**，版式各不相同——① 爆款雷达：检索结果 + 拆解任务（pending→parsing→ready，产出钩子·分镜·依据）；② 智能体接入：三个小组（电商选题 / 素材复刻 / 合规答疑）+ 配对码 + Claude Code / Codex / WorkBuddy / 豆包 / DeepSeek 的对话流；③ 快捷创作：一句话输入 + 参数条 + 六条样片（前五条是成片首帧带播放标识与时长，最后一条是三视图设定，只出图不出片、不挂播放键）；④ 无限画布：照真实画布渲染的状态条 + 工具轨 + 2×2 四张卡（左上角色·儿童、右上角色·工人、左下场景·室内、右下场景·站台）按原图比例 118×66 排布，四根虚线统一汇到右侧 104×150 的竖版成片节点（p4 当封面，只有封面与播放键）+ 缩放条；⑤ 合规评审：平台/类型/参数 + 判成三档 + 四条命中（带条款依据与整改建议）+ 最近判定；⑥ 数据看板：三格 KPI + 作品表现表 + 待确认候选 + 未采集，全部按真实页面口径 |
| 03 链路 | **一条内容走完六个环节**：找参考 → 拆结构 → 一键复刻 → 出片 → 合规审核 → 看数据，六步串在同一条内容记录上（桌面 3×2） |
| 04 一键复刻 | 左：一张单子四步落地（dry-run / 10 分钟租约 / 四重预算闸 / 交片校验）；右：`replicate-1 / spec.json` 真字段；底部如实写「执行器 v1 只出预览成片」 |
| 05 合规审核 | 评审单 + `review.json` 校验：结论带区域、条款可追溯、整改建议可执行、复查可回看 |
| 06 关于 | WebGL 字形变形（React Bits Pro 的 about-13 移植成原生 TS）：大字「我们，」+ 四个词轮播（**爱较真 / 说实话 / 干细活 / 不糊弄**，3.6 秒一换、悬停跳转、可点选），四栏各配一句人话；导语只写「我们自己也在做内容」（不写人数、不写个人经历）。旧的六条「边界」卡片整块删除，也不写「我们不是什么」；关于页不再放链接卡（开源仓库与邮箱已挪到 07） |
| 07 入口 | 右侧一行联系方式（邮箱 + 公司官网 wavisionai.cn，都可点）压在三颗按钮上方；按钮为 进入工作台 / GitHub / 反馈（页尾，整页到此结束） |
| 404 | 静态 404 页：大号描边 404 + 回首页 |
| /docs/ | **二级页：文档**。左侧粘性目录（开始 / 机制 / 帮助）+ 右侧正文：注册与进入、六个工作面（表格）、一键复刻（Spec 字段表 + 四步 + 预览片边界）、合规审核（查什么 / 判定三分类）、数据看板口径、积分与配额、常见问题、边界与安全；目录跟着滚动高亮 |
| /survey/ | **二级页：调研问卷**。9 题（单选胶囊 / 多选最多 2 项 / 联系方式选填），提交后在本地整理成一段文字，可复制或一键 mailto；没有后端，不落库 |
| 顶部导航 | 功能（#workbench）/ 文档（/docs/）/ 关于（#about）+ 登录态按钮（未登录显示「登录」→ /workbench/#/login；已登录显示「进入工作台」→ /workbench/，由 main.js 读同源 /api/me 决定） |

![六个工作面](docs/workbench-panels.png)

![作品墙](docs/gallery.png)

2026-12-10 换片并按成片类型改名：作品墙的古装真人剧、电商信息流、现代真人剧、猫狗宠物剧、电商口播、职场真人剧六格是 3 秒无声循环（720 宽 H.264），第 18/19 格改为海外真人剧、海外口播；登录页左侧卷轴同步换封面、视频与名字，点开按原始比例播放；实拍见 [docs/login-video-open.png](docs/login-video-open.png)。

![06 关于：每一帧，可核对 / 有依据 / 能复现 / 说得清](docs/about.png)

![手机首屏](docs/mobile-hero.png)

## 交互

- **Hero 功能墙**：五格 bento（3 + 2 半格），走 `[data-reveal]` 的「从下方弹出」，同板块内 70ms 逐条错开；原来的卡片墙 3D 倾斜已随 2026-12-07 改版下线（`main.js` 里整套 tilt 逻辑删除）。
- **导航反色**：`main.js` 的 `heroStage` 按滚动位置切换 `nav.dataset.tone` 与 `body.dataset.navTone`；Hero 内是黑字 / 浅线，滚过后回到深色玻璃。
- **板块从下方弹出**：每个板块进入视口时整体从下方 64px 处弹出一次（`translateY(64px) scale(.97)` → 原位，`transform-origin: 50% 100%`），同一板块内逐条错开 70ms；`IntersectionObserver` 触发后立即 `unobserve`，**只播一次**。`prefers-reduced-motion` 下直接显示，不做位移。
- **波浪背景**：Canvas 画三条正弦波，颜色与透明度读 `--wave-rgb` / `--wave-alpha`，所以白底 Hero 里自动变成浅灰线；`prefers-reduced-motion` 下只画静止一帧。
- **风险样本**：three.js 逐帧绘制，18 张卡片沿螺旋从中心流向边缘并「显影」；拖动改变半径与自转、悬停减速、点击把一张放大到画面中央并显示风险名与依据、Esc 关闭、方向键推流、空格暂停。**不劫持滚轮**——指针停在画面上时滚轮照常滚页面。进入视口才开始请求动画帧，滚出视口立刻停。
- **工作台自动轮换**：A1→A2→A3→B1→B2→B3 每 5 秒自动切一块（`AUTO_MS`，2026-12-08 从 2 秒放宽，好让 A2 的对话和 B3 的计数演得完），卡片左右各一个圆形切换按钮（`‹ ›`，44px、细描边、悬停反色，宽屏才出现，≤1180px 隐藏），点一下就等于点对应胶囊、同样重新计时；交叉淡入淡出（淡出 220ms → 全透明那一刻换内容 → 淡入，实测在 opacity=0 时才换标题，不会半透明闪字）；**鼠标移进这一屏就暂停**（派发 `pointerenter` 才算，触屏的 `pointerType=touch` 会被忽略，键盘 focusin 同样暂停），移开重新计时；另外「板块不在视口里」和「标签页切到后台」也会停，不白跑定时器。截图脚本靠派发 `pointerenter` 定住画面。
- **工作台功能展示**：六颗胶囊切换六个工作面的渲染界面（内容在 `main.js` 的 `PANELS` 数组里，每块一个 HTML 片段），支持左右方向键；六块高度锁死在同一档（`.mock__body` 430px，切面板不跳高）；卡片浅底、圆角 24px、细描边，左下角是 macOS 三色窗口控件，导航滚到这一屏同样反色为黑字。
- **面板里的活物**：② 智能体接入——你先在右侧发一句，五个智能体按 1150ms 逐条回，整段停一拍再从头来，中间不留空白帧；对话框上方的护栏上有一只像素螃蟹：先向右横移到护栏右头，再原路走回左头，在左头脚下一滑掉到输入框那行、摔倒消失，然后从面板顶部（窗口标题条位置）重新落下、砸回护栏左头，站起来接着向右走——周而复始（16s 一轮）。螃蟹挂在整列 `.rms__right` 上而不是护栏条里，所以能上下跑出护栏；横向用 `left: calc(100% - var(--cw))` 自适应，纵向掉到 `top: calc(100% - 62px)` 正好压在输入框上。⑥ 数据看板——播放数是逗号原值，从 0 涨到 75,247 后每 2.2s 跳一次，「每万播放成本」跟着重算（430 / 7.5247 万 = 57.14），三格 KPI 与下方表格同一口径（51,247 + 24,000、250 + 180）。
> 02 工作台里用到的图：`assets/img/board/*.webp` 是真实生产图（角色三视图 / 场景参考），`assets/img/works/*.webp` 是已交付作品的成片首帧，`assets/img/agents/*` 是各家品牌标与 App 图标（Claude #D97757 橙 / Codex 黑 / DeepSeek #4D6BFE 蓝；WorkBuddy 与豆包是从各自 `.exe` 里取的真实图标），都按各自品牌色显示、不压灰阶。图标 URL 带 `?v=2`：这三个 SVG 之前被浏览器按 30 天长缓存住了旧的黑白版本，改颜色后必须换 URL 才会重新取。

- **跟手卡片**：卡片照登录页 `TiltCard` 的克制——≤2.6° 倾角、≤6px 位移、260ms 缓动，指针离开归零，`prefers-reduced-motion` 下完全不跟手；卡片下面垫一层径向地影 + 四层阴影。
- **静态资源版本号**：nginx 给 `styles.css` / `main.js` / `contact-sheet.js` 发的是 30 天 `immutable` 缓存，`scripts/build.mjs` 会给它们的 URL 加 `?v=<sha256 前 10 位>`——改完样式或脚本，用户刷新一次就能拿到新版本，不会被旧 bundle 卡住。
- **页尾**：没有传统 footer。整行「VisionQA」是**实心大字**（8.5% 白、**不带描边**），`filter: blur(5px)` + `mask-image` 让它从 26% 往下逐渐化开（虚化明显、底边是渐隐不是硬裁），背后再垫一层 `blur(64px)` 的极淡径向光（`.site-end__haze`）。版权与备案号是**同一行 8px 灰字**，绝对定位在页脚最底部居中、压在化开的大字上：`© 2026 VisionQA · 浙ICP备2026105233号-1`（备案号链到 `beian.miit.gov.cn`）。
- **404**：纯静态，无脚本。

## 设计系统

- **底色**：近黑 #07080a，纸面段落 #f1f0eb；彩色只用于证据与状态。
- **Hero**：白底 #fff，文字 #0a0a0b，辅助文字 #5f636b / #7c8087，分隔线 rgba(10,10,11,.10)；卡片图走 `grayscale(1)`，按钮黑底白字 + 浅灰次级，不用绿点与紫色强调。
- **字体**：自托管 Geist + Geist Mono；中文回退苹方 / 微软雅黑 / Noto Sans SC。
- **间距**：4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128。
- **栅格**：1320px shell；桌面 / 平板 / 手机三档。风险样本是例外：故意整屏铺满，不套 shell。

## 目录

    index.html                      首页结构
    404.html                        404（静态）
    styles.css                      设计 token 与全部样式
    main.js                         导航 / 板块进场 / 波浪 / 卡片倾斜 / 评审台倾斜
    og.html / og.png                1200×630 社交卡片（og.html 是源）
    assets/img/reel/*.svg           卡片墙的七张封面（程序化 SVG）
    assets/img/shots/*.webp         真实产品界面（已裁掉侧栏与账号）
    assets/img/works-wall-v2/*.webp 作品墙 9 张作品图（900 宽，按各自原始比例）
    assets/img/works-wall-v2/*.mp4  作品墙 10 条 3 秒无声循环（720 宽 H.264，单条 ≤0.3 MB）
    assets/contact-sheet.js         作品墙打包产物（esbuild，内含 three.js）
    assets/about-morph.js           关于页字形变形打包产物（esbuild，内含 three.js）
    scripts/about-morph.src.ts      about-13 的原生移植（WebGL 字形变形，无 React）
    scripts/contact-sheet.src.ts    联系表组件源码（从组件抽出、去掉 React 包装）
    scripts/vendor/three.module.js  three.js r169（MIT，只参与打包，不进 dist）
    scripts/build.mjs               生成 dist，并给静态资源加版本号
    scripts/serve.mjs               本地静态服务
    scripts/shots.py                1440 / 1024 / 390 真实 Chromium 截图
    scripts/live.py                 线上复测截图与 live-qa.json
    scripts/qa.py                   交互与可访问性检查（导航反色、风险样本、滚到底、404、六档宽度）
    scripts/og.py                   从 og.html 渲染 og.png
    scripts/deploy.sh               服务器侧解包与切换脚本
    deploy/nginx.conf               nginx 静态站点配置
    docs/                           真实渲染截图

## 作品墙：怎么换作品

作品写在 `scripts/contact-sheet.src.ts` 的 `contactItems` 里，`title` 是作品名，`subtitle` 是「品类 · 形式 · 比例」。改完重新打包：

    npx --yes esbuild scripts/contact-sheet.src.ts --bundle --minify --format=esm --target=es2020 --outfile=assets/contact-sheet.js
    node scripts/build.mjs

三条硬规则：

1. **不裁不压扁**：卡片宽高按图片/视频自身比例算（`card.sw = 高 × 自身比例`），所以 3:4、2:3、9:16、16:9 可以混排；新素材直接用原图转 webp（900 宽、q84）即可。
2. **视频当封面**：在条目上加 `video: true`，卡片会按视频原始比例、静音自动循环播放。素材请先转成 3 秒无声循环（720 宽、CRF 30、`-an -movflags +faststart`），单条控制在 0.4 MB 内；三条视频同时解码已经够重，别再加。
3. **暂停联动**：空格暂停、滚出视口、切到后台、`prefers-reduced-motion` 都会把视频一起暂停，回来再播。

样式参数集中在 `mountContactSheet` 的 `settings`：`size` 卡片大小、`speed` 流速、`aspect` 加载前的回落比例、`radius` 圆角、`develop` 显影、`edgeFade` 边缘渐隐、`hoverSlow` 悬停减速。

## 本地运行

    cd D:/Projects/visionqa-official
    node scripts/build.mjs
    node scripts/serve.mjs dist 4178
    # http://127.0.0.1:4178/

截图与检查：

    $py = "C:/Users/123/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/python/python.exe"
    & $py scripts/shots.py     # docs/site-desktop.png · site-tablet.png · site-mobile.png · hero-workbench.png · gallery.png · about.png · mobile-hero.png
    & $py scripts/qa.py        # scripts/qa.json
    & $py scripts/og.py        # og.png（1200×630）
    & $py scripts/live.py      # docs/live-desktop.png · live-mobile.png · scripts/live-qa.json

截图脚本的三个细节，缺一个就会截坏：

1. 先强制揭示 `[data-reveal]`，再以 80% 视口高度滚一遍页面，让进入视口才启动的模块全部就位。
2. 风险样本是 WebGL，会一直重绘。截图前把它 focus 后按空格（`held`）暂停，并用 `window.__csDebug().frames` 确认帧号不再增长；这个探针只在地址带 `?csdebug=1` 时挂载，线上默认没有。
3. 用默认 headless 参数（ANGLE / SwiftShader 自带的快路径）。显式加 `--use-gl=angle --use-angle=swiftshader` 会慢四倍且截图偶发失败；整页一次性截图在软件渲染下同样会失败，所以改成按屏截取再用 Pillow 拼接。

## 部署（2026-12-09 合并后）

目标机与密钥记录在 `.local/deploy-target.md`（不入库）。**官网和工作台现在同一台机器、同一个 vhost**：

| 路径 | 内容 | 谁发 |
| --- | --- | --- |
| `https://visionqa.cn/` | 本仓库的静态站 | 本仓库 `scripts/deploy.sh` |
| `https://visionqa.cn/workbench/` | 工作台（Vite `base=/workbench/` 产物） | 产品仓库 `D:\Projects\VisionQA` |
| `/api/` `/media/` `/print/` `/mcp` `/visionchat.md` | Node 8799 | 产品仓库 |

    本地：node scripts/build.mjs
          $ts = Get-Date -Format yyyyMMddHHmmss
          tar -czf "site-$ts.tgz" -C dist .
    上传：scp site-$ts.tgz scripts/deploy.sh root@<deploy-host>:/tmp/
    发布：ssh root@<deploy-host> "bash /tmp/deploy.sh $ts"

`deploy.sh` 用 `rsync -a --delete --exclude 'workbench/'` 铺到 `/www/wwwroot/visionqa.cn/site`，**不会碰工作台目录**，也不需要重载 nginx（vhost 由产品仓库模板渲染）。

回滚：把上一版 `site-$ts.tgz` 再跑一次 `deploy.sh` 即可（工作台目录不受影响）。

## 线上核验

| 项目 | 结果 |
| --- | --- |
| 站点形态 | 官网 `/`（静态，/www/wwwroot/visionqa.cn/site）+ 工作台 `/workbench/`（同 vhost，Node 8799 供 /api） |
| 首页 | 200，text/html，nginx 1.30.2 |
| `/workbench/` | 200，1032 字节（Vite base=/workbench/ 的 index.html，资源全在 /workbench/assets/） |
| `/api/health` | 200（Node 健康检查，仍是工作台的后端） |
| `/api/me` | 401 `{"error":"未登录"}`（顶部按钮据此显示「登录」） |
| 老链接 | `visionqa.cn/#/projects` 这类 hash 地址在 index.html 里 `location.replace('/workbench/' + hash)`，实测跳到 `/workbench/#/projects`；`#about` 这类锚点不受影响 |
| 顶部登录态按钮 | 无会话：显示「登录」→ `/workbench/#/login`（headless 实测）；用户真实浏览器有会话：显示「进入工作台」→ `/workbench/`（`data-auth="in"`，2026-12-09 实测） |
| `/assets/contact-sheet.js` | 200，501094 字节（版本号 `?v=ea582c9bd5`） |
| `/assets/img/works-wall-v2/p01-necklace.webp` | 200，103688 字节 |
| `/assets/img/works-wall-v2/v13-skin.mp4` | 200（Range 206），118115 字节 |
| `/assets/img/works-wall-v2/v16-icefilm.mp4` | 200（Range 206），174220 字节 |
| `/assets/img/works-wall-v2/v20-apple.mp4` | 200，36972 字节（2026-12-10 换片） |
| `/assets/img/works-wall-v2/v25-cedar.mp4` | 200，199430 字节（2026-12-10 换片） |
| `/assets/about-morph.js` | 200，490789 字节（版本号 `?v=8eb94950c2`） |
| 横向溢出 | 320 / 390 / 768 / 1024 / 1440 / 1920 六档均为 0 |
| 控制台错误 / 失败请求 | 0 / 0；14 张 `<img>` 全部加载 |
| 导航反色 | Hero 内 `tone=light`（黑字白底），滚出 Hero 回 `dark` |
| Hero | 白底 `rgb(255,255,255)`，7 张卡片全部进场，指针倾斜 transform 生效 |
| 板块进场 | 31 个 `[data-reveal]` 分属 8 个板块，初始 `translateY(64px) scale(.97)`，进入视口后全部归位且只播一次 |
| 关于页字形变形 | canvas 墨迹 332×112 与 DOM 文字 337×112 对齐（误差 ≤2%）；`data-active` 3.6 秒从 0 推进到 1，悬停第 3 栏跳到 2；console 0 错误 |
| 作品墙 | 整屏 1000px，canvas 1440×999，18 张卡片；每条按自身比例出卡（3:4 / 2:3 / 16:9 混排，17 个不同宽高比），4 条视频 `readyState=4`、`currentTime` 持续前进，帧号持续增长 |
| 工作台联系表 | 指针移动后整块倾斜（computed transform 带 perspective），离开复位 |
| 滚动 | 指针压在风险样本上滚轮，`scrollY` 直达 `scrollHeight - innerHeight`，不会停在第二屏 |
| 页尾描边字 | 2px 描边 + 5% 填充，整行完整露出，不与正文重叠 |
| 404 | 线上未知路径返回 404，静态页无脚本错误 |

线上渲染截图：`docs/live-desktop.png`、`docs/live-mobile.png`。

## 素材与许可

- 界面截图来自产品仓库 `D:/Projects/VisionQA/docs`，已裁掉侧栏与账号信息；demo 数据不代表客户采用或生产稳定性。
- 版式参照 **React Bits Pro** 的 Hero2 卡片墙、ContactSheet 联系表、About 13（关于页字形变形）与 404 场景（项目已获授权）。联系表是把这个组件的 three.js 部分抽出来、去掉 React 包装后接在本站上，所以 `scripts/contact-sheet.src.ts` 里的着色器与 `createStream` 与上游一致；其余版式是用原生 HTML/CSS/JS 重写的。
- 作品墙的 15 张图与 4 条视频由业主提供：12 张为业主发来的作品截图（附件转 webp），4 张取自 [lumoai.art/beta](https://lumoai.art/beta/) 的公开案例图，4 条循环从业主素材（仿真人皮肤 / 真人作品 / 电商素材 / 短剧《冰封之门》）各截 3 秒重压。**素材版权归业主或其上游作者**，上线前如需替换，按上文「作品墙：怎么换作品」做。
- three.js 为 r169（MIT），随包打进 `assets/contact-sheet.js`，不进 `dist`。
- 产品源码按 PolyForm Noncommercial 1.0.0 授权；本仓库只包含官网静态资源。

## 事实边界

- 评审器 v1 只给判定与整改建议，不替人签字（`reviewer=rule+vision`）。
- 不承诺 SLA；公开测试阶段，可用性与数据保留以实际部署为准。
- 规则库与逐帧检测仍是 Beta，仅管理员可用。
- 只保存公开内容的链接与结构，不下载、不转存原片；素材、音乐与出镜授权由使用者自行确认。

# visionqa.cn 访问统计接入

2026-12-25，visionqa.cn 接入自托管 [Umami](https://umami.is/)，后台为 [data.wavisionai.cn](https://data.wavisionai.cn/)。统计由页面中的 tracker 直接上报，未改业务接口或登录逻辑。

![Umami 中 visionqa.cn 的 Last 24 hours 统计](umami-visionqa-stats.png)

截图来自真实后台：上线后用浏览器分别打开首页与工作台，Umami 显示 Visitors 1、Visits 1、Views 2。数字来自这一次测试访问（首页 + 工作台两个 pageview），不是用户增长、采用量或生产稳定性结论。

## 接入方式

站点在 Umami 中的名称是 `visionqa.cn`，website id 为 `2da5a913-4b13-49de-a7c6-61508f9d89a6`。页面在 `</head>` 前加入一行：

```html
<script defer src="https://data.wavisionai.cn/script.js" data-website-id="2da5a913-4b13-49de-a7c6-61508f9d89a6" data-domains="visionqa.cn"></script>
```

- `defer` 不阻塞页面渲染；脚本来自统计服务自己的域名。
- `data-domains="visionqa.cn"` 让 tracker 只在正式域名上报。localhost、预览域名或其它主机即使加载到该页面也不会写入这套统计。
- 本次只用 tracker 的自动 pageview；没有接入自定义事件，也没有在官网调用 `identify` 上报身份。

接入覆盖官网六个源页面和产品仓库的工作台入口：

| 仓库 | 页面 |
| --- | --- |
| visionqa-official | `index.html`、`404.html`、`og.html`、`pages/docs.html`、`pages/survey.html`、`pages/compliance.html` |
| VisionQA | `index.html`（构建后对应 `/workbench/` 入口） |

官方仓库执行 `node scripts/build.mjs` 后，`dist` 中上述六个 HTML 各有一个 tracker；`404.html` 也带统计。产品仓库的工作台入口是 Vite 的 `index.html`。

## 上线记录

发布前对现网 `/www/wwwroot/visionqa.cn/site` 与本地 `dist` 做了逐文件对比：两边均为 133 个文件，117 个 SHA-256 相同，16 个不同。差异中六个是待注入 tracker 的 HTML，另外十个是与本次无关的资源。同时，线上工作台显示 v0.9.451，和本地产品 HEAD（r496）的版本记录不一致。

因此**没有运行整站 `scripts/deploy.sh`**，没有修改 nginx、Node 服务或数据表。本次只对以下现网 HTML 做最小注入：`index.html`、`404.html`、`og.html`、`docs/index.html`、`survey/index.html`、`compliance/index.html`、`workbench/index.html`。每个文件只加一行 tracker（+149 B），原权限 0644、所有者 (uid/gid 1001) 保持不变；写入前备份、写入后回读核对，未触碰其它文件。

改前备份位于服务器 `/root/visionqa-umami-backup-20261225T1509/`（仅 root 可读），其中保留了七个原文件和 `manifest.json`。回滚时把备份中的相对路径文件写回 `/www/wwwroot/visionqa.cn/site/` 即可；统计接入不需要重载 nginx。

> 注意：官方仓库当前源码构建与现网并非逐文件一致。未来发版前仍应先对比 `dist` 与现网，不能把本次最小上线当作以后整站覆盖发布的依据。工作台的源码改动也需要经其正常构建与发布链路交付，本次未重建或发布整个工作台。

## 线上验收

2026-12-25 15:09–15:15（Asia/Shanghai）在真实 Chromium 中完成验证：

1. **公开页面可达且带脚本**：`/`、`/docs/`、`/survey/`、`/compliance/`、`/og.html`、`/workbench/` 返回 200；`/404.html` 返回 404 但页面包含 tracker。每页脚本只有一个，域名、id 与 `data-domains` 正确。`https://data.wavisionai.cn/script.js` 返回 200、`application/javascript`。
2. **浏览器中 tracker 已运行**：首页与 `/workbench/#/overview` 都可取到 `window.umami`，首页无 console error；两个页面的 `/api/send` 请求均返回 200。工作台此时显示 v0.9.451。
3. **后台收到数据**：Umami 的 `/api/websites/2da5a913-4b13-49de-a7c6-61508f9d89a6/stats` 在测试访问后返回 `pageviews: 2`、`visitors: 1`、`visits: 1`、`bounces: 0`、`totaltime: 3`；Pages 为 `/` 与 `/workbench/#/overview` 各 1 次，Browser 为 Chrome 1、Country 为 China 1。
4. **数据库可见**：`website_event` 从 0 变为 2 条（15:11:56 首页、15:11:59 工作台），`session` 从 0 变为 1 条，distinct visitor 1、visits 1；标题与 path 和真实页面一致。
5. **真实后台截图**：见文首；用管理员账号登录 `data.wavisionai.cn` 后打开 `visionqa.cn` 的 Overview，选择 Last 24 hours。截图没有包含密码、登录 token 或完整 UA。

后台入口：`https://data.wavisionai.cn/login` → Websites → `visionqa.cn`。查看统计需要管理员权限；接入与验收文档不收凭据、不发认证 token，也不记录完整 session/visit id。本文只发布聚合数字和一帧后台 UI 截图。

## 回顾

- 这次不是“部署了统计代码就算完成”：以线上浏览器发出的 `/api/send` 200、Umami API 与 PostgreSQL 记录、后台截图三方相符作为完成依据。
- 现网的 117 个共同文件是此次最小注入的安全边界；其余 16 个差异没有动。若以后要对齐，应该另开任务核对它们各自的来源和发布窗口。

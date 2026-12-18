// Generated from VisionQA src/components/support-site.ts. Same-origin, standalone.
// src/styles/support-widget.css?inline
var support_widget_default = ":host {\n  all: initial;\n  --bg: #fff;\n  --surface: #f4f4f5;\n  --border: #dedee0;\n  --text: #161618;\n  --sc-muted: #606065;\n  --accent: #111214;\n  --s: 4px;\n  --m: 8px;\n  --l: 12px;\n  --pad: 16px;\n  --edge: 24px;\n  --touch: 32px;\n  --launch: 48px;\n  --room: 64px;\n  --bottom: calc(var(--edge) + env(safe-area-inset-bottom, 0px));\n  color-scheme: light;\n  font: 14px/1.5 var(--font-ui, Figtree, \"Alibaba PuHuiTi 3.0\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif);\n  color: var(--text);\n  letter-spacing: normal;\n  text-align: left;\n}\n* { box-sizing: border-box }\n[hidden] { display: none !important }\np { margin: 0 }\nbutton, input, textarea { color: inherit; font: inherit; outline-offset: 2px }\nbutton {\n  border: 0; padding: 0 var(--m); min-height: var(--touch); border-radius: 10px;\n  background: transparent; cursor: pointer; transition: background-color .16s ease-out;\n}\nbutton:hover { background: var(--surface) }\nbutton:active { background: var(--border) }\nbutton:focus-visible, .sc-panel input:focus-visible, .sc-panel textarea:focus-visible { outline: 2px solid var(--text) }\nbutton:disabled { cursor: default; color: var(--sc-muted) }\nsvg { display: block; width: 21px; height: 21px; fill: none; stroke: currentColor; stroke-width: 1.65; stroke-linecap: round; stroke-linejoin: round }\n#launch, #panel { position: fixed; inset: auto var(--edge) var(--bottom) auto; z-index: var(--vq-support-layer, 55) }\n#launch, #send { display: grid; place-items: center; background: var(--accent); color: white; font-weight: 600 }\n.sc-launch:hover, .sc-send:hover { background: #343438 }\n.sc-launch:active, .sc-send:active { background: #000 }\n#launch { width: var(--launch); height: var(--launch); border-radius: 50%; box-shadow: 0 2px 8px #0002, 0 0 0 1px #fff8 }\n#launch svg { width: 24px; height: 24px }\n#launch b { position: absolute; right: -4px; top: -4px; font-size: 12px; color: white; background: var(--accent); padding: 0 var(--s); border: 2px solid white; border-radius: 14px }\n#panel {\n  width: min(372px, calc(100vw - 2 * var(--edge)));\n  height: min(590px, calc(100dvh - var(--bottom) - var(--edge)));\n  display: flex; flex-direction: column; overflow: hidden;\n  border-radius: 14px; background: var(--bg); box-shadow: 0 8px 42px #0002, 0 0 0 1px #0001;\n}\nheader, footer, #tools, #preview > div { display: flex; align-items: center; gap: var(--m) }\nheader { padding: var(--l) var(--pad); border-bottom: 1px solid var(--border); gap: var(--l) }\nheader strong { font-size: 15px }\nheader > svg { height: 26px; width: 26px }\nheader div { flex: 1 }\nsmall { display: block; font-size: 12px; color: var(--sc-muted) }\n#close, #cancel { padding: var(--m) }\n#body, #preview { overscroll-behavior: contain; overflow-y: auto; overflow-wrap: anywhere; scroll-padding: 12px }\n#body { flex: 1; padding: var(--pad); overflow-anchor: none }\n#welcome { margin: var(--l) 0 var(--edge) }\n#welcome strong { font-size: 20px; letter-spacing: -.02em }\n#welcome p { margin-top: var(--m); color: var(--sc-muted); font-size: 13px }\n#faqs { margin-top: var(--l) }\n#faqs button { width: 100%; min-height: 44px; border-top: 1px solid var(--border); border-radius: 0; padding: var(--l) var(--s); text-align: left; display: flex; justify-content: space-between; gap: var(--m) }\n#faqs button::after { content: \"\"; flex: none; width: 6px; height: 6px; border: solid var(--sc-muted); border-width: 1px 1px 0 0; transform: rotate(45deg); margin: var(--m) var(--s) }\narticle { margin-bottom: var(--pad); display: flex; flex-direction: column; align-items: flex-start }\narticle small { margin: 0 var(--s) var(--s); font-variant-numeric: tabular-nums }\narticle > div { padding: var(--m) var(--l); border-radius: 6px 14px 14px; background: var(--surface); white-space: pre-wrap; max-width: 90% }\n.own { align-items: flex-end }\n.own > div { border-radius: 14px 6px 14px 14px; background: var(--accent); color: white }\narticle p { font-size: 13px; line-height: 1.7 }\narticle > div:not(:empty) p { margin-top: 4px }\nimg { display: block; object-fit: contain; max-width: 144px; max-height: 144px; margin-top: var(--m); border-radius: 6px }\n#older, #new { color: var(--sc-muted); display: block; margin: 0 auto var(--m); font-size: 13px }\n#new { text-decoration: underline }\n#tools { border-top: 1px solid var(--border); padding: var(--m); gap: var(--s); font-size: 13px; flex-wrap: wrap }\n#tools button[aria-expanded=true] { background: var(--surface) }\nform { border-radius: 14px; border: 1px solid var(--border); margin: 0 var(--l) var(--l); padding: var(--m) var(--l) }\nform:focus-within { border-color: var(--text) }\ntextarea, #contact { width: 100%; display: block; background: none; border: 0; outline: none !important; padding: 4px 0; resize: none }\n#contact { margin-bottom: var(--s); border-bottom: 1px solid var(--border) }\ninput::placeholder, textarea::placeholder { color: var(--sc-muted) }\nfooter, #preview > div { justify-content: space-between }\n#send { font-size: 13px; padding: 0 var(--l); white-space: nowrap }\n#send:disabled { background: var(--surface); color: var(--sc-muted) }\n#preview { margin: 0 var(--l) var(--m); padding: var(--m) var(--l); background: var(--surface); border-radius: 10px; max-height: 42%; font-size: 13px }\n#preview p { white-space: pre-wrap }\n#preview label { display: flex; align-items: center; gap: var(--s); min-height: 32px; cursor: pointer }\ninput[type=checkbox] { accent-color: var(--accent) }\n#preview img { margin: 0 0 8px; max-height: 80px }\n#preview small { margin-top: var(--s) }\n#error { color: #812b25; padding: 0 var(--pad) var(--l); font-size: 13px }\n@media (max-width: 720px) {\n  :host { --edge: 12px; --launch: 44px }\n  #launch { bottom: calc(var(--bottom) + var(--room)) }\n  #panel { height: min(610px, calc(100dvh - var(--bottom) - var(--edge) - env(safe-area-inset-top, 0px))) }\n  button { min-height: 36px }\n  textarea, #contact { font-size: 16px }\n}\n@media (max-height: 480px) {\n  :host { --edge: 8px }\n  #panel { overflow-y: auto; overscroll-behavior: contain }\n  header, #tools { padding-block: 4px }\n  #body { min-height: 92px }\n  #preview { flex: none; max-height: 160px }\n}\n@media (prefers-reduced-motion: reduce) { button { transition: none } }\n\n.sc-launch, .sc-send, form { transition: color .16s ease-out, background-color .16s ease-out, border-color .16s ease-out, text-underline-offset .16s ease-out; }\n@media (prefers-reduced-motion: reduce) { #launch, #send, form { transition: none; } }\n";
// src/api/support.ts
var taskEvent = "vq:support-task";
function sendId() {
	return Array.from(crypto.getRandomValues(/* @__PURE__ */ new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
}
function supportTime(at) {
	const date = new Date(at);
	const hhmm = date.toLocaleTimeString("zh-CN", {
		hour: "2-digit",
		minute: "2-digit",
		hour12: false
	});
	return date.toDateString() === (/* @__PURE__ */ new Date()).toDateString() ? hhmm : date.getMonth() + 1 + "/" + date.getDate() + " " + hhmm;
}
var errorText = (e) => e instanceof Error ? e.message : "连接中断，请重试";
var changedIdentity = (e) => [401, 403].includes(e?.status || 0) || errorText(e).includes("账号已变化");
async function supportCall(side, scope, options = {}) {
	const { query, body, keepalive } = options;
	const headers = { "X-VQ-Support": "1" };
	if (scope) headers["X-VQ-Scope"] = scope;
	if (body) headers["Content-Type"] = "application/json";
	let response;
	try {
		response = await fetch("/api/support/" + side + (query ? "?" + query : ""), {
			method: body ? "POST" : "GET",
			credentials: "same-origin",
			mode: "same-origin",
			cache: "no-store",
			headers,
			keepalive,
			signal: keepalive ? void 0 : AbortSignal.timeout(12e3),
			body: body && JSON.stringify({
				...body,
				scope
			})
		});
	} catch {
		throw new Error("连接中断，请检查网络后重试");
	}
	const result = await response.json().catch(() => null);
	if (!response.ok || !result?.ok) throw Object.assign(new Error(result?.error || "客服暂时不可用，请稍后再试"), { status: response.status });
	return result;
}
// src/components/support-client.ts
var headset = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M3 14v-3a9 9 0 0 1 18 0v5a5 5 0 0 1-5 5h-4\"/><rect x=\"3\" y=\"10\" width=\"4.5\" height=\"8\" rx=\"2\"/><rect x=\"16.5\" y=\"10\" width=\"4.5\" height=\"8\" rx=\"2\"/></svg>";
var closeIcon = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg>";
function node(tag, text, className = "") {
	const el = document.createElement(tag);
	el.className = className;
	el.textContent = text;
	return el;
}
function picture(src) {
	const img = document.createElement("img");
	img.alt = "用户选择的任务缩略图";
	img.src = src;
	return img;
}
function bubble(m) {
	const own = m.role === "client" || m.role === "question";
	const item = node("article", "", own ? "own" : "");
	item.append(node("small", (own ? "我" : m.role === "staff" ? "人工客服" : "常见问题") + " · " + supportTime(m.at)));
	const content = node("div", m.text);
	if (m.summary) content.append(node("p", m.summary));
	if (m.image) content.append(picture(m.image));
	item.append(content);
	return item;
}
function mountSupport(host, source) {
	const root = host.shadowRoot || host.attachShadow({ mode: "open" });
	root.innerHTML = `<style>${support_widget_default}</style>
    <button id="launch" class="sc-launch" aria-label="在线客服" aria-controls="panel" aria-expanded="false">${headset}<b hidden></b></button>
    <section id="panel" class="sc-panel" role="dialog" aria-labelledby="title" hidden>
      <header>${headset}<div><strong id="title">VisionQA 客服</strong><small id="status">正在连接</small></div>
        <button id="close" aria-label="收起客服">${closeIcon}</button></header>
      <div id="body">
        <div id="welcome"><strong>有什么可以帮你？</strong><p>选择常见问题，或直接发消息给人工客服。</p></div>
        <button id="older" hidden>查看更早的消息</button>
        <div id="log" role="log" aria-label="客服消息" aria-live="polite"></div>
        <div id="faqs"></div>
      </div>
      <button id="new" hidden>查看新消息</button>
      <div id="tools"><button id="questions">常见问题</button><button id="human">转人工</button>
        <button id="contactToggle" aria-expanded="false">留联系方式</button></div>
      <div id="preview" hidden>
        <div><strong>确认发送以下信息</strong><button id="refresh">刷新预览</button><button id="cancel" aria-label="取消附带任务">${closeIcon}</button></div>
        <p id="summary"></p><label hidden><input type="checkbox" id="include">附上结果缩略图</label><span id="photo"></span>
        <small>不含提示词、原图、链接或账户余额。请检查图片中是否有隐私信息。</small>
      </div>
      <form>
        <input id="contact" placeholder="邮箱或电话，仅用于跟进问题" aria-label="联系方式" maxlength="120" minlength="5" hidden>
        <textarea rows="2" aria-label="消息" maxlength="1500" placeholder="请描述遇到的问题"></textarea>
        <footer><small id="privacy"></small><button id="send" class="sc-send" type="submit">发送</button></footer>
      </form>
      <div id="error" role="alert" hidden></div>
    </section>`;
	const el = (selector) => root.querySelector(selector);
	const button = (id) => el("#" + id);
	const launch = button("launch"), panel = el("#panel"), log = el("#log"), body = el("#body");
	const contact = el("#contact"), input = el("textarea");
	const include = el("#include"), preview = el("#preview"), badge = el("b");
	const send = button("send"), faqs = el("#faqs"), older = button("older");
	const events = new AbortController();
	let disposed = false, scope = "", version = "", online = false, busy = false, connected = false;
	let first = 0, last = 0, read = 0, generation = 0, timer = 0, check = 0, questionOpen = false;
	let taskId = "", task, retryKey = "", retryBody = "";
	let previouslyOpened = false, pollError = false;
	try {
		previouslyOpened = localStorage.getItem("vq:support:used") === "1";
	} catch {}
	function error(message = "") {
		pollError = false;
		el("#error").textContent = message;
		el("#error").hidden = !message;
	}
	function update() {
		const disabled = !connected || busy;
		send.disabled = disabled || Boolean(taskId && !task) || !task && !input.value.trim();
		send.textContent = taskId ? "确认发送" : online ? "发送" : "发送留言";
		button("human").disabled = disabled || !!taskId;
		button("human").hidden = !online;
		button("questions").hidden = !faqs.childElementCount || !last;
		faqs.hidden = !!taskId || !!last && !questionOpen;
		el("#welcome").hidden = !!last || !!taskId;
		for (const item of faqs.querySelectorAll("button")) item.disabled = disabled;
		include.disabled = busy;
		button("cancel").disabled = busy;
		button("refresh").disabled = busy;
		older.disabled = busy;
		input.readOnly = contact.readOnly = busy || !connected;
		input.placeholder = taskId ? "补充说明（可选）" : online ? "请描述遇到的问题" : "留下问题，稍后在这里查看回复";
	}
	function cancelTask() {
		task = void 0;
		taskId = "";
		include.checked = false;
		preview.hidden = true;
		el("#photo").replaceChildren();
		el("#summary").textContent = "";
		el("label").hidden = true;
		update();
	}
	function reset() {
		check++;
		generation++;
		scope = version = contact.value = input.value = retryBody = "";
		contact.hidden = true;
		button("contactToggle").setAttribute("aria-expanded", "false");
		el("#privacy").textContent = "";
		el("#status").textContent = "正在连接";
		first = last = read = 0;
		connected = busy = online = questionOpen = false;
		older.hidden = badge.hidden = button("new").hidden = true;
		log.replaceChildren();
		faqs.replaceChildren();
		cancelTask();
		error();
	}
	function schedule(delay) {
		window.clearTimeout(timer);
		if (!disposed && !document.hidden && (!panel.hidden || previouslyOpened)) timer = window.setTimeout(() => void poll(), delay);
	}
	function failed(e) {
		if (changedIdentity(e)) {
			reset();
			schedule(500);
		}
		error(errorText(e));
	}
	function bottom() {
		return body.scrollHeight - body.scrollTop - body.clientHeight < 48;
	}
	function mark() {
		if (document.hidden || panel.hidden || !last || last <= read || !bottom()) return;
		const through = last, epoch = generation;
		read = through;
		button("new").hidden = true;
		supportCall("client", scope, { body: {
			action: "read",
			through
		} }).catch(() => {
			if (generation === epoch) read = 0;
		});
	}
	function jump() {
		body.scrollTop = body.scrollHeight;
		button("new").hidden = true;
		mark();
	}
	function showFaqs(items) {
		faqs.replaceChildren();
		for (const f of items) {
			const item = document.createElement("button");
			item.textContent = f.question;
			item.onclick = () => void post({
				action: "ask",
				faq: f.id
			});
			faqs.append(item);
		}
	}
	async function poll(back = false, forceBottom = false) {
		if (disposed || busy || document.hidden) return;
		const run = ++check, peek = panel.hidden;
		const query = new URLSearchParams();
		if (peek) query.set("peek", "1");
		else {
			if (version) query.set("faqVersion", version);
			if (back) query.set("before", String(first));
			else if (last) query.set("after", String(last));
		}
		window.clearTimeout(timer);
		try {
			const data = await supportCall("client", scope, { query });
			if (run !== check || disposed) return;
			scope = data.scope;
			if (peek) {
				badge.hidden = !data.unread;
				badge.textContent = data.unread > 99 ? "99+" : String(data.unread);
				launch.setAttribute("aria-label", "在线客服" + (data.unread ? "，" + data.unread + " 条未读" : ""));
				schedule(18e3);
				return;
			}
			if (!connected) {
				error();
				try {
					input.value = sessionStorage.getItem("vq:client:" + scope) || "";
				} catch {}
			}
			if (pollError) error();
			connected = true;
			const initial = !last;
			const follow = initial || forceBottom || bottom();
			const height = body.scrollHeight;
			version = data.faqVersion;
			online = data.online;
			el("#status").textContent = data.state === "closed" ? "本次已结束 · 发消息继续" : data.state === "offline" ? "已收到留言 · 稍后在这里查看回复" : !online ? "人工离线 · 可留言" : data.state === "active" ? "人工客服接待中" : data.state === "waiting" ? "已排队 · 等待接待" : "人工在线";
			el("#privacy").textContent = data.authenticated ? "请勿发送密码或验证码" : "访客回复仅在本浏览器可见";
			if (data.faqs) showFaqs(data.faqs);
			if (back || initial) older.hidden = !data.more;
			if (data.messages.length) {
				const items = data.messages.map(bubble);
				if (back || initial) first = data.messages[0].id;
				if (back) log.prepend(...items);
				else {
					log.append(...items);
					last = data.messages[data.messages.length - 1].id;
				}
			}
			update();
			if (back) body.scrollTop += body.scrollHeight - height;
			else if (data.messages.length && follow) jump();
			else if (data.messages.length) button("new").hidden = false;
			else mark();
			schedule(!back && !initial && data.more ? 50 : 3e3);
			return true;
		} catch (e) {
			if (run === check && !disposed) {
				failed(e);
				pollError = true;
				el("#status").textContent = "连接中断 · 正在重试";
				schedule(6e3);
			}
		}
		return false;
	}
	function remember() {
		if (!scope) return;
		try {
			const key = "vq:client:" + scope;
			if (input.value) sessionStorage.setItem(key, input.value);
			else sessionStorage.removeItem(key);
		} catch {}
	}
	async function post(payload) {
		if (!connected || busy) return;
		const epoch = generation;
		check++;
		busy = true;
		error();
		update();
		const fingerprint = JSON.stringify(payload);
		if (retryBody !== fingerprint) {
			retryBody = fingerprint;
			retryKey = sendId();
		}
		try {
			await supportCall("client", scope, { body: {
				...payload,
				source,
				request: retryKey
			} });
			if (epoch !== generation) return;
			retryBody = "";
			if (payload.action === "send") {
				input.value = contact.value = "";
				remember();
				contact.hidden = true;
				button("contactToggle").setAttribute("aria-expanded", "false");
				cancelTask();
			}
			questionOpen = false;
			busy = false;
			update();
			await poll(false, true);
		} catch (e) {
			if (epoch !== generation) return;
			busy = false;
			failed(e);
			update();
			schedule(3e3);
		}
	}
	async function review(id) {
		if (!connected || busy) return;
		const epoch = generation;
		taskId = id;
		task = void 0;
		busy = true;
		check++;
		error();
		preview.hidden = false;
		el("#summary").textContent = "正在核对任务";
		el("#photo").replaceChildren();
		update();
		try {
			const result = await supportCall("client", scope, { body: {
				action: "preview",
				taskId: id,
				includeImage: include.checked
			} });
			if (epoch !== generation) return;
			task = result.task;
			el("#summary").textContent = task.summary;
			el("label").hidden = !task.canShareImage;
			if (task.image) el("#photo").append(picture(task.image));
		} catch (e) {
			if (epoch !== generation) return;
			el("#summary").textContent = "未附加任务信息，请重试或取消。";
			failed(e);
		} finally {
			if (epoch === generation) {
				busy = false;
				update();
				schedule(3e3);
			}
		}
	}
	async function open(id = "") {
		if (busy) return;
		reset();
		launch.hidden = true;
		launch.setAttribute("aria-expanded", "true");
		panel.hidden = false;
		button("close").focus({ preventScroll: true });
		previouslyOpened = true;
		try {
			localStorage.setItem("vq:support:used", "1");
		} catch {}
		const epoch = generation;
		if (await poll() && id && epoch === generation) await review(id);
	}
	function close() {
		panel.hidden = true;
		launch.hidden = false;
		launch.setAttribute("aria-expanded", "false");
		reset();
		launch.focus({ preventScroll: true });
		schedule(1e3);
	}
	launch.onclick = () => void open();
	button("close").onclick = close;
	button("new").onclick = jump;
	button("cancel").onclick = () => {
		cancelTask();
		error();
	};
	button("refresh").onclick = () => void review(taskId);
	button("questions").onclick = () => {
		questionOpen = !questionOpen;
		update();
		if (questionOpen) jump();
	};
	button("human").onclick = () => void post({ action: "human" });
	button("contactToggle").onclick = () => {
		contact.hidden = !contact.hidden;
		if (contact.hidden) contact.value = "";
		else contact.focus();
		button("contactToggle").setAttribute("aria-expanded", String(!contact.hidden));
	};
	include.onchange = () => void review(taskId);
	older.onclick = () => void poll(true);
	body.onscroll = mark;
	input.oninput = () => {
		remember();
		update();
	};
	input.onkeydown = (e) => {
		if (!taskId && e.key === "Enter" && !e.isComposing && !e.shiftKey && !send.disabled) {
			e.preventDefault();
			el("form").requestSubmit();
		}
	};
	el("form").onsubmit = (e) => {
		e.preventDefault();
		if (send.disabled) return;
		post({
			action: "send",
			text: input.value.trim(),
			contact: contact.value.trim(),
			...task && taskId ? {
				taskId,
				confirmed: true,
				includeImage: include.checked,
				digest: task.digest
			} : {}
		});
	};
	panel.onkeydown = (e) => {
		e.stopPropagation();
		if (e.key === "Escape") close();
	};
	window.addEventListener(taskEvent, (e) => {
		const id = e.detail;
		if (typeof id === "string" && id) open(id);
	}, { signal: events.signal });
	document.addEventListener("visibilitychange", () => {
		if (!document.hidden && (previouslyOpened || !panel.hidden)) poll();
	}, { signal: events.signal });
	window.addEventListener("vq:auth-required", () => {
		if (!panel.hidden) close();
		else reset();
	}, { signal: events.signal });
	schedule(600);
	return () => {
		disposed = true;
		generation++;
		events.abort();
		window.clearTimeout(timer);
		root.replaceChildren();
	};
}
// src/components/support-site.ts
var host = document.createElement("div");
host.dataset.vqSupport = "";
document.body.append(host);
mountSupport(host, "site");

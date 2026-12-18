/* Local, illustrative snapshots only. No publication, collection or model calls. */
(() => {
  'use strict';
  const { register, icon, img, go } = window.VQStudio;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const button = (text, attrs) => `<button type="button" ${attrs}>${text}</button>`;
  const options = (values, key, active) => values.map((v, i) =>
    button(v, `data-${key}="${i}" aria-pressed="${active === i}"`)).join('');

  register(5, root => {
    const platforms = ['抖音', '小红书', '视频号'];
    const price = ['全网最低', '价格比较', '文案中有覆盖全网的价格承诺。', '删去缺少依据的全网比价。'];
    const absolute = ['最', '绝对化用语', '价格承诺使用了绝对化表述。', '换成具体的材质或设计描述。'];
    const original = '全网最低价格';
    const revision = '珍珠细链，草莓点缀';
    let platform = 0, stage = 0, touched = false;
    root.innerHTML = `
      <div class="vsr">
        <div class="vsr-head">
          <h3>合规评审</h3>
          <div class="vsr-switch" role="group" aria-label="选择发布平台">${options(platforms, 'market', 0)}</div>
        </div>
        <div class="vsr-photo">
          <img src="${img('wear')}" data-hero alt="草莓吊坠珍珠项链佩戴效果">
          <span class="vsr-stamp">${icon('scan-line', 15)} 广告文案</span>
          <div class="vsr-copy"><span>草莓珍珠项链</span>
            <strong><span>全网</span><span>最</span><span>低</span><span>价格</span><i></i></strong>
          </div>
          <i class="vsr-beam" aria-hidden="true"></i>
        </div>
        <div class="vsr-side">
          <div class="vsr-report" aria-live="polite"></div>
          <div class="vsr-actions">
            ${button('', 'class="vsr-next"')}
            <small>仅作发布前参考</small>
          </div>
        </div>
      </div>`;
    const el = root.querySelector('.vsr');
    const report = el.querySelector('.vsr-report');
    const next = el.querySelector('.vsr-next');
    const text = el.querySelector('.vsr-copy strong');
    const oldText = text.innerHTML;
    const glow = narrow => {
      text.classList.toggle('vsr-word', narrow);
      report.querySelectorAll('[data-hit]').forEach(row => {
        row.classList.toggle('vsr-current', (row.dataset.hit === '最') === narrow);
      });
    };
    function display() {
      const rules = platform === 0 ? [price, absolute] : [absolute];
      el.dataset.stage = stage;
      text.innerHTML = stage ? revision : oldText;
      const heading = stage === 0 ? `命中 ${rules.length} 条规则` : stage === 1 ? '修改示例' : '命中 0 条规则';
      const badge = [ '不可发布', '待复查', '可发布' ][stage];
      const details = !stage ? rules.map(([term, title, basis, fix]) =>
        button(`<span><b>${title}</b><em>${term}</em></span>
          <span><small>依据</small>${basis}</span><span><small>建议</small>${fix}</span>`, `data-hit="${term}"`)
      ).join('') : `
        <div class="vsr-diff">
          <div><small>原文</small><del>${original}</del></div>
          <div><small>修改后</small><b>${revision}</b></div>
          <p>${stage === 1 ? '用项链的设计细节代替价格比较。' : `已复查${platforms[platform]}文案，命中规则由 ${rules.length} 条减少至 0 条。`}</p>
        </div>`;
      report.innerHTML = `<div class="vsr-result"><b>${icon(['circle-alert', 'scan-line', 'shield-check'][stage], 21)}${heading}</b><span>${badge}</span></div>
        <div class="vsr-rules">${details}</div>`;
      next.innerHTML = ['查看修改示例', '重新检查', '查看原文'][stage] + icon(['arrow-right', 'scan-line', 'rotate-ccw'][stage]);
      if (!stage) glow(platform !== 0);
    }
    const beam = el.querySelector('.vsr-beam');
    let scanMotion;
    function scan() {
      scanMotion?.cancel();
      if (reduced.matches) return;
      scanMotion = beam.animate([
        { top: 0, opacity: 0 }, {opacity: 1, offset: .12},
        {opacity: 1, offset: .8}, {top: '100%', opacity: 0}
      ], {duration: 1150, easing: 'cubic-bezier(.42,0,.27,1)'});
    }
    el.addEventListener('click', () => { touched = true; }, true);
    el.querySelectorAll('[data-market]').forEach((btn, i) => btn.addEventListener('click', () => {
      if (platform === i) return;
      platform = i;
      el.querySelectorAll('[data-market]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      display();
      if (stage !== 1) scan();
    }));
    for (const event of ['pointerover', 'focusin', 'click']) {
      report.addEventListener(event, e => {
        const row = e.target.closest('[data-hit]');
        if (row) { touched = true; glow(row.dataset.hit === '最'); }
      });
    }
    next.addEventListener('click', () => {
      stage = (stage + 1) % 3;
      display();
      if (stage !== 1) scan();
      else scanMotion?.cancel();
    });
    let lastHit = false;
    root.addEventListener('vs:time', e => {
      if (touched || reduced.matches) return;
      if(e.detail<6900){
        const autoStage=e.detail<3650?0:e.detail<5350?1:2;
        if(autoStage!==stage){
          stage=autoStage; display();
          if(stage===2)scan();
        }
      }
      const second = e.detail > 1600 && e.detail < 3350;
      if (second !== lastHit) { lastHit = second; glow(second); }
    });
    display();
    return {
      start() { if (!touched && stage) {stage=0;display()} if (!stage) scan(); },
      stop() { scanMotion?.cancel(); }
    };
  });

  // Same five signals as the app. Missing collection days must split the path.
  const metrics = [
    ['播放量', 'eye'], ['互动量', 'heart'], ['粉丝数', 'users'],
    ['互动率', 'percent'], ['发布数', 'layers']
  ];
  const channels = ['抖音', '小红书', '视频号'];
  const posts = [
    ['wear', '草莓珍珠项链', 0, 5, 326420],
    ['beauty', '柔光妆容', 1, 3, 258100],
    ['street', '街头穿搭', 2, 1, 198640],
    ['outdoor', '轻量露营', 1, 6, 164352],
    ['gown', '日光下的白裙', 0, 9, 127410],
    ['coffee', '晨间慢磨', 1, 11, 79421],
    ['toast', '面包上的耳饰', 2, 17, 59003],
    ['apple', '苹果上的耳饰', 0, 23, 38040],
  ].map(([cover, title, site, age, plays]) => ({cover, title, site, age, plays}));
  const sample = [7.7, 9.5, 13.1, 15.8, 16.8, 17.1, 19.2, 19.2, 23.9, 24.8, 25.7, 26.5, 26.8, 29.8, 31.4, 32.6, 33, 35.3, 43.8, 44.7, 45.2, 54.8, 56.2, 59.1, 63.5, 74.6, 75.1, 80.9, 93.5, 100];
  const sum = rows => rows.reduce((total, p) => total + p.plays, 0);
  const date = age => new Date(Date.UTC(2026, 11, 16 - age)).toISOString().slice(5, 10).replace('-', '/');
  const table = sample.map((factor, i) => {
    const age = 29 - i;
    const published = posts.filter(post => post.age === age);
    const known = age !== 4 && age !== 21;
    const plays = Math.round(sum(posts) * factor / 100);
    const interactions = Math.round(plays * (.034 + .005 * Math.sin(i * .7) + .002 * Math.sin(i * .3)));
    const followers = 23846 - age * 148 - Math.round(Math.sin(age * 1.7) * 96);
    const values = known ? [plays, interactions, followers, interactions / plays * 100] : [null, null, null, null];
    return { age, day: date(age), published, values: [...values, published.length] };
  });
  const count = n => Math.round(n).toLocaleString('zh-CN');
  const format = (n, m) => n == null ? '未采集' : m === 3 ? n.toFixed(2) + '%' : count(n);
  const compact = n => n >= 10000 ? (n / 10000).toFixed(1) + '万' : count(n);
  const pct = (i, n) => i / (n - 1) * 100;

  function curve(points, key) {
    const values = points.map(p => p.values[key]);
    const known = values.filter(n => n !== null);
    const lo = Math.min(...known), hi = Math.max(...known);
    const y = values.map(v => v === null ? null : lo === hi ? 50 : 88 - (v - lo) / (hi - lo) * 76);
    let line = '';
    for (let i = 0; i < y.length; i++) {
      if (y[i] == null) continue;
      const x = pct(i, y.length) * 10;
      const mid = pct(i - .5, y.length) * 10;
      line += y[i-1] == null ? `M${x} ${y[i]}` : `C${mid} ${y[i-1]} ${mid} ${y[i]} ${x} ${y[i]}`;
    }
    return { line, y, lo, hi };
  }

  register(6, root => {
    const ranges = [7, 14, 30];
    let range = 1, key = 0, chosen = null, hover = null;
    let series, graph, totals, active = false, playing = false;
    root.innerHTML = `
      <div class="vsi">
        <div class="vsr-head">
          <h3>数据看板</h3><span class="vsi-sample">示例数据</span>
          <div class="vsr-switch" role="group" aria-label="趋势时间范围">${options(ranges.map(r => r + ' 天'), 'period', range)}</div>
        </div>
        <div class="vsi-trend">
          <div class="vsi-metrics" role="group" aria-label="趋势指标">
            ${metrics.map(([name, glyph], i) => button(`<span>${icon(glyph, 14)}${name}</span><b></b>`, `data-signal="${i}"`)).join('')}
          </div>
          <div class="vsi-plot" role="group" aria-label="按日期筛选作品，方向键移动，回车选择">
            <div class="vsi-axes" aria-hidden="true"></div>
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
              <path vector-effect="non-scaling-stroke" pathLength="1"></path>
            </svg>
            <div class="vsi-dates"></div>
            <div class="vsi-tip" hidden></div>
          </div>
        </div>
        <div class="vsi-panels">
          <div class="vsi-platforms">
            <div class="vsi-heading"><b>平台表现</b><small>播放占比</small></div>
            ${channels.map((name, i) => {
              const percentage = sum(posts.filter(p => p.site === i)) / sum(posts) * 100;
              return `<div class="vsi-bar"><span>${name}</span><i><i style="width:${percentage}%"></i></i><b>${percentage.toFixed(1)}%</b></div>`;
            }).join('')}
          </div>
          <div class="vsi-works">
            <div class="vsi-heading"><b>作品精选</b>${button('', 'class="vsi-clear" hidden aria-label="清除日期筛选"')}<small>按播放量</small></div>
            <div class="vsi-posts"></div>
          </div>
        </div>
        ${button(`<b>${icon('sparkles', 16)}Astra 洞察</b><span>项链收藏增量领先，试试补一张吊坠特写。</span>${icon('chevron-right', 16)}`, 'class="vsi-insight" aria-expanded="false"')}
        <div class="vsi-detail" hidden>
          <img src="${img('wear')}" alt="草莓珍珠项链">
          <div><b>${icon('sparkles', 16)} Astra 洞察</b><p>最近两次采集间，草莓珍珠项链的收藏增加 126 次，高于点赞、评论和转发增量。下一组可以突出吊坠与珍珠的连接细节。</p>
          ${button('制作同系列商品图' + icon('arrow-up-right', 16), 'class="vsi-make"')}</div>
          ${button(icon('x'), 'class="vsi-close" aria-label="关闭洞察"')}
        </div>
      </div>`;
    const el = root.querySelector('.vsi');
    const get = selector => el.querySelector(selector);
    const all = selector => [...el.querySelectorAll(selector)];
    const tip = get('.vsi-tip'), dates = get('.vsi-dates'), cards = get('.vsi-posts');
    const signals = all('[data-signal]');
    const nums = signals.map(b => b.querySelector('b'));
    const clear = get('.vsi-clear');
    function mark(age) {
      hover = age;
      const target = hover ?? chosen;
      const i = series.findIndex(p => p.age === target);
      const point = series[i];
      all('[data-day]').forEach((b, index) => {
        b.classList.toggle('vsi-on', index === (i === -1 ? series.length - 1 : i));
        b.setAttribute('aria-pressed', String(Number(b.dataset.day) === chosen));
      });
      all('[data-post]').forEach(b => b.classList.toggle('vsi-on', +b.dataset.post === target));
      tip.hidden = !point;
      if (!point) return;
      const post = point.published[0];
      tip.innerHTML = `<span>${point.day} · ${metrics[key][0]} <b>${format(point.values[key], key)}</b></span>` +
        (post ? `<span><img src="${img(post.cover)}" alt="">${post.title}</span>` : '<span>当日未发布作品</span>');
      const offset = i >= series.length / 2 ? -tip.offsetWidth - 10 : 10;
      tip.style.left = `clamp(-8px, calc(${pct(i, series.length)}% + ${offset}px), calc(100% - ${tip.offsetWidth - 8}px))`;
    }
    function showCards() {
      const filtered = posts.filter(p => chosen === null ? p.age < ranges[range] : p.age === chosen).slice(0, 4);
      clear.hidden = chosen === null;
      clear.innerHTML = chosen === null ? '' : date(chosen) + icon('x', 12);
      cards.innerHTML = filtered.map((p, i) => button(
        `<img ${i === 0 ? 'data-hero' : ''} src="${img(p.cover)}" alt="${p.title}"><span>${compact(p.plays)}</span>`,
        `data-post="${p.age}" aria-label="${p.title}，${date(p.age)} 发布，${count(p.plays)} 次播放" aria-pressed="${p.age === chosen}"`
      )).join('') || '<p>当天没有发布作品</p>';
      mark(null);
    }
    function choose(age) {
      chosen = chosen === age ? null : age;
      showCards();
    }
    function numbers(progress = 1) {
      nums.forEach((b, i) => {
        const n = totals[i] * progress;
        b.textContent = format(n, i);
        b.dataset.short = i === 3 ? format(n, i) : compact(n);
      });
    }
    function plot() {
      series = table.slice(-ranges[range]);
      graph = curve(series, key);
      totals = [...series.at(-1).values];
      totals[4] = series.reduce((n, p) => n + p.published.length, 0);
      signals.forEach((b, i) => b.setAttribute('aria-pressed', String(i === key)));
      all('[data-period]').forEach((b, i) => b.setAttribute('aria-pressed', String(i === range)));
      numbers();
      get('path[vector-effect]').setAttribute('d', graph.line);
      get('.vsi-axes').innerHTML = [graph.hi, graph.lo].map(v => `<span>${key === 3 ? format(v, key) : compact(v)}</span>`).join('');
      dates.innerHTML = series.map((p, i) => {
        const value = format(p.values[key], key);
        const x = pct(i, series.length);
        const major = i === 0 || i === series.length - 1 || (i % [2, 3, 7][range] === 0 && i < series.length - 2);
        const point = graph.y[i] === null
          ? `<small style="top:${(graph.y[i-1] + graph.y[i+1])/2}%">未采集</small>`
          : `<i style="top:${graph.y[i]}%"></i>`;
        return button(`${point}${major ? `<span>${p.day}</span>` : ''}`,
          `data-day="${p.age}" aria-label="${p.day}，${metrics[key][0]} ${value}，发布 ${p.published.length} 条作品" tabindex="${i === series.length - 1 ? '0' : '-1'}" style="left:${x}%;width:${100/(series.length - 1)}%"`);
      }).join('');
      mark(null);
    }
    const stroke = get('path[vector-effect]');
    const bars = all('.vsi-bar i i');
    let motions = [];
    function reveal() {
      motions.forEach(anim => anim.cancel());
      if (reduced.matches) return;
      motions = [
        stroke.animate({ strokeDashoffset: [1, 0] }, { duration: 950, easing: 'cubic-bezier(.33,.06,.31,1)' }),
        ...bars.map(bar => bar.animate({ transform: ['scaleX(.03)', 'scaleX(1)'] }, { duration: 650, easing: 'ease-out' }))
      ];
    }
    function endIntro() {
      if (playing) { playing = false; numbers(); mark(null); }
    }
    root.addEventListener('vs:time', e => {
      if (!active || !playing) return;
      if (reduced.matches) { endIntro(); return; }
      const ms = e.detail;
      if (ms < 1050) numbers(1 - Math.pow(1 - ms / 1050, 3));
      else if (ms < 1600) numbers();
      else if (ms > 3250) endIntro();
      else if (hover !== 5) { numbers(); mark(5); }
    });
    el.addEventListener('click', endIntro, true);
    el.addEventListener('focusin', endIntro, true);
    signals.forEach((b, i) => b.addEventListener('click', () => {
      if (i === key) return;
      key = i;
      plot();
      reveal();
    }));
    all('[data-period]').forEach((b, i) => b.addEventListener('click', () => {
      if (i === range) return;
      range = i;
      chosen = null;
      plot();
      showCards();
      reveal();
    }));
    clear.addEventListener('click', () => { choose(null); dates.querySelector('[tabindex="0"]').focus({ preventScroll: true }); });
    for (const [area, attribute] of [[dates, 'day'], [cards, 'post']]) {
      const find = e => e.target.closest(`[data-${attribute}]`);
      const preview = e => {
        const b = find(e);
        if (!b) return;
        endIntro();
        const age = Number(b.dataset[attribute]);
        if (hover !== age) mark(age);
      };
      area.addEventListener('pointerover', preview);
      area.addEventListener('focusin', preview);
      area.addEventListener('pointerleave', () => mark(null));
      area.addEventListener('focusout', () => mark(null));
      area.addEventListener('click', e => {
        const b = find(e);
        if (!b) return;
        const age = Number(b.dataset[attribute]);
        const keepFocus = b.matches(':focus-visible');
        choose(age);
        if (attribute === 'post' && keepFocus) get(`[data-post="${age}"]`)?.focus({preventScroll: true});
      });
    }
    dates.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      const sibling = e.key === 'ArrowLeft' ? e.target.previousElementSibling : e.target.nextElementSibling;
      if (sibling) {
        dates.querySelector('[tabindex="0"]').tabIndex = -1;
        sibling.tabIndex = 0;
        sibling.focus({preventScroll: true});
      }
    });
    const detail = get('.vsi-detail');
    const insight = get('.vsi-insight');
    function expand(open) {
      detail.hidden = !open;
      insight.setAttribute('aria-expanded', String(open));
      (open ? get('.vsi-make') : insight).focus({preventScroll: true});
    }
    insight.addEventListener('click', () => expand(detail.hidden));
    get('.vsi-close').addEventListener('click', () => expand(false));
    el.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      if (!detail.hidden) expand(false);
      else choose(null);
    });
    get('.vsi-make').addEventListener('click', () => {
      expand(false);
      go(3, {brief: '为草莓珍珠项链制作同系列细节图，突出草莓吊坠与珍珠的连接细节。'});
    });
    plot();
    showCards();
    return {
      start() { active = true; playing = !reduced.matches && chosen === null && detail.hidden; reveal(); },
      stop() { active = false; endIntro(); mark(null); motions.forEach(anim => anim.cancel()); }
    };
  });
})();

// 以試算表為準。禁止用網址、表單或 localStorage 覆寫部署及模式。
(() => {
  'use strict';
  const endpoint = 'https://script.google.com/macros/s/AKfycbySLIXtC3QOuakAM_EJujR-XAt0cxlnHcgrXlw205Au-gsDUozP-8AO1bn15u7fzqqq/exec';
  const lesson = document.querySelector('#lesson');
  const page = lesson.dataset.page;
  const status = document.querySelector('#status');
  let frame, controller, timer, generation = 0, showing = '';
  const decode = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  function clear() {
    frame?.remove();
    frame = null;
    showing = '';
    status.hidden = false;
    status.textContent = '正在確認開放狀態…';
    document.title = '神秘森林大冒險｜Scratch 程式能力認證';
  }
  function message(title, detail) {
    clear();
    const h = document.createElement('h1'), p = document.createElement('p');
    h.textContent = title;
    p.textContent = detail;
    const b = document.createElement('button');
    b.textContent = '重新確認';
    b.onclick = check;
    status.replaceChildren(h, p, b);
  }
  async function openPage(c, n) {
    // 預覽只會縮減功能，不能透過網址解鎖教學或解除維護。
    const preview = page === 'index.html' && c['網站模式'] === '教學模式'
      && (lesson.dataset.preview === 'exam' || new URLSearchParams(location.search).get('preview') === 'exam');
    const mode = preview ? '正式認證' : c['網站模式'];
    if (mode !== '正式認證' && mode !== '教學模式') {
      message('目前暫停開放', '請等候老師通知再開始。');
      return;
    }
    if (mode === '教學模式' && !c['教學資源（自動）']) throw Error('missing resource');
    if (mode === showing && frame) {
      const badge = frame.contentDocument?.querySelector('.live');
      if (badge && mode === '正式認證') badge.textContent = preview ? '認證預覽' : '正式認證';
      frame.hidden = false;
      status.hidden = true;
      return;
    }
    clear();
    let html;
    if (mode === '正式認證') {
      // 舊書籤與已開啟的頁面同樣只顯示正式試題。
      if (page !== 'index.html') {
        location.replace(new URL('./index.html', location.href));
        return;
      }
    } else {
      const key = await crypto.subtle.importKey('raw', decode(c['教學資源（自動）']), 'AES-GCM', false, ['decrypt']);
      const packet = decode(lesson.textContent.trim());
      const bytes = await crypto.subtle.decrypt({
        name:'AES-GCM', iv:packet.slice(0,12), additionalData:new TextEncoder().encode(page)
      }, key, packet.slice(12));
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      html = await new Response(stream).text();
    }
    if (n !== generation) return;
    const view = document.createElement('iframe');
    view.forestInfo = Object.fromEntries(["學校名稱","最新公告","認證截止日期","公版專案載點"].map(k => [k,c[k]]));
    view.title = mode + '｜神秘森林大冒險';
    view.addEventListener('load', () => {
      if (frame !== view) return;
      document.title = view.contentDocument?.title || view.title;
      if (mode === '正式認證') {
        const name = view.contentDocument?.querySelector('#school');
        if (name && c['學校名稱']) name.textContent = c['學校名稱'];
        const badge = view.contentDocument?.querySelector('.live');
        if (badge) badge.textContent = preview ? '認證預覽' : '正式認證';
      }
    });
    if (html) view.srcdoc = html;
    else view.src = './exam.html?v=510';
    frame = view;
    showing = mode;
    status.hidden = true;
    document.body.append(view);
    view.focus();
  }
  async function check() {
    const n = ++generation;
    clearTimeout(timer);
    controller?.abort();
    const req = controller = new AbortController();
    const deadline = setTimeout(() => req.abort(), 12000);
    const start = Date.now();
    try {
      const res = await fetch(endpoint + '?action=getConfig&t=' + start, {
        signal:req.signal, cache:'no-store', credentials:'omit', referrerPolicy:'no-referrer'
      });
      const result = await res.json();
      if (!res.ok || !result.ok || !result.config) throw Error('config');
      if (n === generation) await openPage(result.config, n);
    } catch {
      if (n === generation) message('暫時無法確認網站模式', '已暫停顯示內容。請確認網路，或請老師檢查設定。');
    } finally {
      clearTimeout(deadline);
      if (n === generation) timer = setTimeout(check, Math.max(1500, 15000 - (Date.now()-start)));
    }
  }
  function suspend() {
    generation++;
    clearTimeout(timer);
    controller?.abort();
    if (frame) frame.hidden = true;
    status.hidden = false;
    status.textContent = '正在確認開放狀態…';
  }
  document.addEventListener('visibilitychange', () => document.hidden ? suspend() : check());
  window.addEventListener('pagehide', () => { suspend(); clear(); });
  window.addEventListener('pageshow', e => { if (e.persisted) check(); });
  window.addEventListener('online', check);
  window.addEventListener('offline', () => {
    suspend();
    message('網路已中斷', '恢復連線後會重新確認網站模式。');
  });
  if (!document.hidden) check();
})();

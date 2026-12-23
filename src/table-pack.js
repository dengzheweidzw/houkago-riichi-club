// A single in-flight promise covers both the gallery preview and the game.
// CSS keeps its cascade position even if the lobby finished loading first.
const TablePack = (() => {
  const assets = new Map(), failed = new Set();
  function request(href, script) {
    if (assets.has(href)) return assets.get(href);
    const task = new Promise((resolve, reject) => {
      // Some HTTP caches remember a 404 across retries. Bypass just that
      // response while keeping the original versioned key for healthy files.
      const source = failed.has(href) ? href + '&retry=' + Date.now() : href;
      const node = document.createElement(script ? 'script' : 'link');
      node.onload = () => resolve();
      node.onerror = () => {
        node.remove();
        failed.add(href);
        assets.delete(href);
        reject(new Error('Missing ' + href));
      };
      if (script) {
        node.src = source;
        document.head.append(node);
      } else {
        node.rel = 'stylesheet';
        node.href = source;
        document.head.insertBefore(node, document.getElementById('lobbyStyle'));
      }
    });
    assets.set(href, task);
    return task;
  }
  let ready = false;
  function load() {
    return Promise.all([request('__TABLE_CSS__', false), request('__TABLE_JS__', true)]).then(() => {
      if (typeof Table === 'undefined' || typeof SkillScene === 'undefined') throw new Error('Incomplete bundle');
      ready = true;
    });
  }
  function open(run) {
    if (ready) return run();
    if (document.getElementById('waitTable')) return;
    const modal = document.createElement('dialog');
    modal.id = 'waitTable';
    modal.setAttribute('aria-label', '进入牌桌');
    modal.innerHTML = '<p role="status">正在准备牌桌…</p><button class="btn-glass">取消</button> <button class="btn-gold" hidden>重试</button>';
    const [cancel,retry] = modal.querySelectorAll('button');
    cancel.onclick = () => modal.close();
    modal.onclose = () => modal.remove();
    document.body.append(modal);
    modal.showModal();
    function proceed() {
      retry.hidden = true;
      modal.querySelector('p').textContent = '正在准备牌桌…';
      load().then(() => {
        if (!modal.open) return;
        modal.close();
        run();
      }, () => {
        modal.querySelector('p').textContent = '牌桌未加载成功，请检查网络';
        retry.hidden = false;
      });
    }
    retry.onclick = proceed;
    proceed();
  }
  // Let the lobby paint before spending bandwidth on table effects and logic.
  requestAnimationFrame(() => setTimeout(() => load().catch(() => {}), 0));
  return {open,load};
})();

(() => {
  const opener = document.getElementById('openInstall');
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let promptEvent;
  let service;
  let busy = false;
  let ready = false;
  let status = '正在检查离线资源…';

  function register() {
    if (!service && 'serviceWorker' in navigator && window.isSecureContext) {
      service = navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'})
        .then(() => navigator.serviceWorker.ready)
        .catch(() => {
          service = null;
          return null;
        });
    }
    return service;
  }
  // A release is never applied by reloading a hand in progress.
  function updateNotice() {
    if (document.getElementById('versionNotice')) return;
    const bar = document.createElement('aside');
    bar.id = 'versionNotice';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '新版本已就绪<button>刷新体验</button><button>稍后</button>';
    const [reload, dismiss] = bar.querySelectorAll('button');
    reload.onclick = () => location.reload();
    dismiss.onclick = () => bar.remove();
    document.getElementById('lobby').append(bar);
  }
  let controller = navigator.serviceWorker?.controller;
  let loaded = false, firstInstall = !controller;
  function warmVisible() {
    if (!loaded || !controller || !firstInstall) return;
    firstInstall = false;
    const visible = new Set();
    const bg = document.documentElement.style.getPropertyValue('--clubroom');
    const room = bg.match(/^url\("([^"]+)"\)$/);
    if (room) visible.add(room[1]);
    for (const img of document.querySelectorAll('#cards img[data-portrait], .hero-art img[data-portrait]')) {
      if (img.complete && img.naturalWidth) visible.add(img.currentSrc || img.src);
    }
    controller.postMessage({visible:[...visible]});
  }
  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    const previous = controller;
    controller = navigator.serviceWorker.controller;
    if (!controller) return;
    if (previous) updateNotice();
    else warmVisible();
  });
  window.addEventListener('load', () => {
    loaded = true;
    register();
    // A first install on a slow connection can finish before window.load.
    warmVisible();
  }, {once:true});

  function refresh() {
    const panel = document.getElementById('offlinePanel');
    if (!panel) return;
    const download = panel.querySelector('#cacheArt');
    download.disabled = busy || ready || !service;
    download.textContent = ready ? '已备好离线资源' : busy ? '处理中…' : '缓存全部素材';
    panel.querySelector('#cacheStatus').textContent = status;
    panel.querySelector('#installApp').hidden = !promptEvent || installed();
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let hint = ios ? '在 Safari 的分享菜单中选择「添加到主屏幕」。'
      : '在支持安装的浏览器菜单中选择「安装应用」或「添加到主屏幕」。';
    if (installed()) hint = '已从主屏幕或桌面启动。';
    else if (promptEvent) hint = '安装后可以从主屏幕或桌面直接打开。';
    panel.querySelector('#installHint').textContent = hint;
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    refresh();
  });

  async function checkArt(download) {
    if (busy) return;
    busy = true;
    status = download ? '正在准备离线素材…' : '正在检查离线资源…';
    const registration = register();
    refresh();
    const channel = new MessageChannel();
    let timer;
    function finish(message) {
      clearTimeout(timer);
      channel.port1.close();
      busy = false;
      status = message;
      refresh();
    }
    function armTimeout() {
      clearTimeout(timer);
      timer = setTimeout(() => finish('检查超时，请联网后重试，或下载独立离线版。'), 30000);
    }
    armTimeout();
    const worker = (await registration)?.active;
    if (!busy) return;
    if (!worker) {
      finish('当前浏览器无法启用离线缓存。可下载独立离线版，直接打开游玩。');
      return;
    }
    channel.port1.onmessage = ({data}) => {
      if (data.error) {
        finish('无法写入缓存，请检查浏览器的存储权限。');
      } else if (data.finished) {
        ready = data.done === data.total;
        const incomplete = download ? '有素材下载失败，点击重试可继续。' : '其余素材会在用到时下载。';
        finish(ready ? '全部素材已就绪，可断网打开游戏。'
          : '已缓存 ' + data.done + ' / ' + data.total + ' 项。' + incomplete);
      } else {
        armTimeout();
        status = '正在缓存 ' + data.done + ' / ' + data.total + ' 项';
        refresh();
      }
    };
    try {
      worker.postMessage(download ? 'art-download' : 'art-status', [channel.port2]);
    } catch {
      finish('游戏刚刚更新，请重新打开此面板。');
    }
  }

  opener.addEventListener('click', () => {
    app.showSheet('安装与缓存', '<div id="offlinePanel">' +
      '<div class="guide-entry"><strong>添加到桌面</strong><p id="installHint"></p></div>' +
      '<button class="btn-glass sheet-cta" id="installApp" hidden>安装雀一下</button>' +
      '<div class="guide-entry"><strong>离线游玩</strong><p>保存全部角色立绘、中日双语配音、六套场景和手部素材，约 __ART_MB__ MB。</p>' +
      '<p id="cacheStatus" role="status"></p></div>' +
      '<button class="btn-gold sheet-cta" id="cacheArt">缓存全部素材</button>' +
      '<a class="offline-download" href="./offline.html" download>下载独立离线版 HTML</a></div>',
      'install', opener);
    document.getElementById('cacheArt').onclick = () => checkArt(true);
    document.getElementById('installApp').onclick = async () => {
      if (!promptEvent) return;
      const prompt = promptEvent;
      promptEvent = null;
      refresh();
      await prompt.prompt();
    };
    refresh();
    checkArt(false);
  });
})();

// Browse the current search result or team without changing the pending lineup.
(() => {
  const roster = new Map(CHARS.map(c => [c.id, c]));
  const icon = path => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  document.getElementById('sheet-body').addEventListener('click', openGallery);
  document.getElementById('heroProfile').addEventListener('click', openGallery);
  function openGallery(e) {
    const opener = e.target.closest('button[data-gallery]');
    if (!opener || document.getElementById('portraitGallery')) return;
    const selected = roster.get(opener.dataset.gallery);
    const team = opener.closest('#teamLineup,.cup-order,.life-roster');
    const list = team ? team.querySelectorAll('[data-gallery]') : document.querySelectorAll('#draftPool [data-pick]');
    const roles = opener.id==='heroProfile'
      ? Array.from(document.querySelectorAll('#cards [data-portrait]'), img=>roster.get(img.dataset.portrait))
      : Array.from(list, button => roster.get(button.dataset.gallery || button.dataset.pick));
    if (!roles.includes(selected)) roles.unshift(selected);
    let index = roles.indexOf(selected);
    const showBonds=opener.id==='heroProfile'||!!opener.closest('#career-view');
    const dialog = document.createElement('dialog');
    dialog.id = 'portraitGallery';
    dialog.setAttribute('aria-labelledby', 'galleryName');
    dialog.innerHTML =
      '<div class="gallery-layout">'+
        '<button type="button" class="gallery-close" aria-label="关闭立绘" autofocus>'+icon('M6 6l12 12M18 6 6 18')+'</button>'+
        '<div class="gallery-art"></div>'+
        '<div class="gallery-side">'+
          '<div class="gallery-copy" tabindex="0" role="region" aria-label="雀士介绍">'+
            '<div class="gallery-school"></div><h2 id="galleryName" aria-live="polite"></h2>'+
            (showBonds?'<button type="button" data-gallery-bonds>角色羁绊 · 看板娘　›</button>':'')+
            '<h3 class="gallery-skill"></h3><p class="gallery-detail"></p>'+
            '<h3>被动特性</h3><p class="gallery-passive"></p>'+
            '<h3 class="gallery-style"></h3><p class="gallery-approach"></p>'+
          '</div>'+
          '<div class="gallery-audio"><button type="button" data-preview>'+icon('M5 3L17 10 5 17Z')+'技能预览</button>'+
          app.voiceButtons()+'<button type="button" data-sound></button></div>'+
          (roles.length>1 ? '<nav aria-label="浏览立绘"><button type="button" data-page="-1">'+icon('M15 6l-6 6 6 6')+'上一位</button>'+
            '<span class="gallery-count"></span><button type="button" data-page="1">下一位'+icon('M9 6l6 6-6 6')+'</button></nav>' : '')+
        '</div>'+
      '</div>';
    const one = selector => dialog.querySelector(selector);
    const art = one('.gallery-art');
    function setSound(){
      const button=one('[data-sound]');
      button.textContent=app.preferences.sfx?(app.preferences.voice?'声音开':'仅音效'):'声音关';
      button.setAttribute('aria-pressed',String(app.preferences.sfx));
      button.setAttribute('aria-label',app.preferences.sfx?'关闭游戏声音':'开启游戏声音');
    }
    setSound();
    const preview = one('[data-preview]');
    const playLabel = preview.innerHTML;
    let generation = 0;
    function cancelPreview() {
      generation++;
      preview.removeAttribute('aria-busy');
      preview.innerHTML = playLabel;
    }
    async function playPreview() {
      if (preview.hasAttribute('aria-busy')) { cancelPreview(); return; }
      const ticket = ++generation, actor = roles[index];
      preview.setAttribute('aria-busy','true');
      const hint = setTimeout(() => {
        if (ticket === generation) preview.textContent = '准备中 · 取消';
      }, 160);
      try {
        await Promise.all([typeof TablePack === 'undefined' ? null : TablePack.load(), SkillAudio.ready(actor.id)]);
      } catch {
        if (ticket === generation) {
          cancelPreview();
          preview.textContent = '加载失败 · 重试';
        }
        return;
      } finally {
        clearTimeout(hint);
      }
      if (ticket !== generation) return;
      cancelPreview();
      if (dialog.open && !document.hidden) SkillScene.play(actor, {preview:true});
    }
    function visibility() { if (document.hidden) cancelPreview(); }
    document.addEventListener('visibilitychange', visibility);
    function show(change) {
      cancelPreview();
      index = (index + change + roles.length) % roles.length;
      const c = roles[index];
      dialog.style.setProperty('--gallery-accent', c.color);
      art.dataset.status = '正在载入立绘…';
      art.innerHTML = characterPortrait(c);
      const img = art.querySelector('img');
      img.addEventListener('load', () => { if (art.contains(img)) delete art.dataset.status; });
      img.addEventListener('error', () => {
        if (!art.contains(img)) return;
        const source = art.querySelector('source');
        if (source) source.remove(); // Keep the thumbnail available if the full artwork is offline.
        else art.dataset.status = '立绘暂未加载，请联网后重试';
      });
      one('.gallery-school').textContent = c.school + ' · ' + c.playstyle;
      one('#galleryName').textContent = c.name;
      one('.gallery-skill').textContent = c.skill;
      one('.gallery-detail').textContent = c.desc;
      one('.gallery-passive').textContent = c.passive;
      one('.gallery-style').textContent = '电脑打法 · '+PlayerStyles[c.id].label;
      one('.gallery-approach').textContent = PlayerStyles[c.id].description;
      one('.gallery-copy').scrollTop = 0;
      if (roles.length>1) one('.gallery-count').textContent = (index+1)+' / '+roles.length;
      app.sound();
      SkillAudio.prepare([c.id]);
    }
    let swiped=false;
    dialog.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (event.target===dialog || button===one('.gallery-close')) dialog.close();
      else if (button?.hasAttribute('data-gallery-bonds')) {
        const id=roles[index].id;
        dialog.close();
        app.enterTable(()=>Bonds.open(opener,id));
      }
      else if (button?.dataset.page) show(Number(button.dataset.page));
      else if (button?.dataset.voiceLang) {
        cancelPreview();
        app.selectVoice(button.dataset.voiceLang,dialog);
        SkillAudio.prepare([roles[index].id]);
      }
      else if (button?.hasAttribute('data-preview')) playPreview();
      else if (button?.hasAttribute('data-sound')) {
        cancelPreview();
        app.toggleSound(false);setSound();SkillAudio.prepare([roles[index].id]);
      }
      else if (art.contains(event.target) && !swiped) art.dispatchEvent(new Event('portrait-tap'));
    });
    dialog.addEventListener('keydown', event => {
      // The setup sheet remains mounted underneath the modal.
      event.stopPropagation();
      if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key==='Escape') { event.preventDefault(); dialog.close(); }
      if(event.target===art && (event.key==='Enter'||event.key===' ')){
        event.preventDefault();
        if(!event.repeat)art.dispatchEvent(new Event('portrait-tap'));
      }
      if (event.key==='Tab') {
        const first=one('.gallery-close'), last=one('[data-page="1"]') || one('[data-sound]');
        if (document.activeElement===(event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus({preventScroll:true});
        }
      }
      if (roles.length>1 && ['ArrowLeft','ArrowRight'].includes(event.key)) {
        event.preventDefault();
        show(event.key==='ArrowRight' ? 1 : -1);
      }
    });
    let start;
    art.addEventListener('pointerdown', event => {
      swiped=false;
      if (!event.isPrimary || event.button!==0 || roles.length<2) return;
      start = event;
      art.setPointerCapture(event.pointerId);
    });
    art.addEventListener('pointercancel', () => {start=null;});
    art.addEventListener('pointerup', event => {
      if (event.pointerId!==start?.pointerId) return;
      const dx=event.clientX-start.clientX, dy=event.clientY-start.clientY;
      start=null;
      swiped=Math.hypot(dx,dy)>12;
      if (Math.abs(dx) > Math.max(38, Math.abs(dy)*1.5)) show(dx<0?1:-1);
    });
    dialog.addEventListener('close', () => {
      cancelPreview();
      document.removeEventListener('visibilitychange', visibility);
      dialog.remove();
      if (opener.isConnected) opener.focus({preventScroll:true});
    }, {once:true});
    show(0);
    document.body.appendChild(dialog);
    dialog.showModal();
  }
})();

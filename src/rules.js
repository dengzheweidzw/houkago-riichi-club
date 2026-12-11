const Rules = (() => {
  const orphans = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
  const green = new Set([19, 20, 21, 23, 25, 32]);
  const isEnd = t => t >= 27 || t % 9 === 0 || t % 9 === 8;
  const countsOf = tiles => {
    const counts = new Uint8Array(34);
    for (const t of tiles) counts[t]++;
    return counts;
  };
  const nextDora = t => t < 27 ? t - t % 9 + (t + 1) % 9 : t < 31 ? 27 + (t - 26) % 4 : 31 + (t - 30) % 3;

  // A suit profile records the nondominated ways to form melds, incomplete
  // groups and a head. Cache individual suits across turns and AI players.
  const powers = Array.from({length: 9}, (_, i) => 5 ** i);
  const suitMemo = new Map([[0, [0]]]), honorMemo = new Map([[0, [0]]]);
  function profile(c, offset, length, id) {
    const memo = length === 7 ? honorMemo : suitMemo;
    const cached = memo.get(id);
    if (cached) return cached;
    let i = 0;
    while (!c[offset + i]) i++;
    const t = offset + i, step = powers[i];
    const options = new Int8Array(10).fill(-1);
    function visit(used, cost, m, h, a) {
      for (const j of used) c[j]--;
      const sub = profile(c, offset, length, id - cost);
      for (const s of sub) {
        const melds = (s >> 4) + m, head = ((s >> 3) & 1) + h;
        if (melds > 4 || head > 1) continue;
        const key = head * 5 + melds;
        options[key] = Math.max(options[key], Math.min(4, (s & 7) + a));
      }
      for (const j of used) c[j]++;
    }
    visit([t], step, 0, 0, 0);
    if (c[t] >= 2) {
      visit([t, t], 2 * step, 0, 1, 0);
      visit([t, t], 2 * step, 0, 0, 1);
    }
    if (c[t] >= 3) visit([t, t, t], 3 * step, 1, 0, 0);
    if (length === 9) {
      if (i < 8 && c[t+1]) visit([t,t+1], 6 * step, 0, 0, 1);
      if (i < 7 && c[t+2]) {
        visit([t,t+2], 26 * step, 0, 0, 1);
        if (c[t+1]) visit([t,t+1,t+2], 31 * step, 1, 0, 0);
      }
    }
    const result = [];
    for (let h = 0; h <= 1; h++) {
      let best = -1;
      for (let m = 4; m >= 0; m--) {
        const a = options[h * 5 + m];
        if (a < 0 || 2 * m + a <= best) continue;
        result.push((m << 4) + (h << 3) + a);
        best = 2 * m + a;
      }
    }
    memo.set(id, result);
    return result;
  }
  function distance(c, open) {
    let types = 0, pairs = 0, orphanTypes = 0, orphanPair = 0;
    const profiles = [];
    for (let group = 0; group < 4; group++) {
      const off = group * 9, len = group === 3 ? 7 : 9;
      let id = 0;
      for (let i = 0; i < len; i++) {
        const n = c[off + i];
        id += n * powers[i];
        if (!n || open) continue;
        types++;
        if (n >= 2) pairs++;
        if (group === 3 || i === 0 || i === 8) {
          orphanTypes++;
          if (n >= 2) orphanPair = 1;
        }
      }
      profiles.push(profile(c, off, len, id));
    }
    let best = open ? 8 : Math.min(6 - pairs + Math.max(0, 7 - types), 13 - orphanTypes - orphanPair);
    function join(i, m, a, h) {
      if (i === 4) {
        best = Math.min(best, 8 - 2 * m - Math.min(a, 4 - m) - h);
        return;
      }
      for (const v of profiles[i]) {
        const head = h + ((v >> 3) & 1), melds = m + (v >> 4);
        if (head <= 1 && melds <= 4) join(i + 1, melds, a + (v & 7), head);
      }
    }
    join(0, open, 0, 0);
    return best;
  }
  function shanten(hand, calls = []) {
    const c = countsOf(hand), fixed = countsOf(calls.flatMap(m => m.tiles));
    return checkedDistance(c, fixed, calls.length, hand.length);
  }
  // Winning hands are enumerated independently of the incomplete-hand search.
  // Each assignment of the final tile to a concealed group may score differently.
  function shapes(c, needed, callback) {
    const groups = [];
    function take(start, pair) {
      while (start < 34 && !c[start]) start++;
      if (start === 34) {
        if (pair >= 0 && groups.length === needed) return callback(pair, groups);
        return false;
      }
      if (pair < 0 && c[start] >= 2) {
        c[start] -= 2;
        const stop = take(start, start);
        c[start] += 2;
        if (stop) return true;
      }
      if (groups.length >= needed) return false;
      if (c[start] >= 3) {
        c[start] -= 3;
        groups.push({t: start, seq: false});
        const stop = take(start, pair);
        groups.pop();
        c[start] += 3;
        if (stop) return true;
      }
      if (start < 27 && start % 9 < 7 && c[start+1] && c[start+2]) {
        c[start]--; c[start+1]--; c[start+2]--;
        groups.push({t: start, seq: true});
        const stop = take(start, pair);
        groups.pop();
        c[start]++; c[start+1]++; c[start+2]++;
        if (stop) return true;
      }
      return false;
    }
    return take(0, -1);
  }
  const sevenPairs = c => c.filter(n => n === 2).length === 7;
  const thirteen = c => orphans.every(i => c[i]) && orphans.some(i => c[i] === 2);
  function full(c, open) {
    return (!open && (sevenPairs(c) || thirteen(c))) || shapes(c, 4 - open, () => true);
  }
  // A candidate head can look one tile from complete while requiring a
  // fifth copy of a tile. Fixed melds also count toward the four-copy limit.
  function liveWait(c, fixed, open) {
    for (let t = 0; t < 34; t++) {
      if (c[t] + fixed[t] >= 4) continue;
      c[t]++;
      const done = full(c, open);
      c[t]--;
      if (done) return true;
    }
    return false;
  }
  function checkedDistance(c, fixed, open, length) {
    const d = distance(c, open);
    if (d !== 0 || !c.some((n,t) => n + fixed[t] === 4)) return d;
    if (length === 13 - open * 3) return liveWait(c, fixed, open) ? 0 : 1;
    if (length === 14 - open * 3) {
      for (let t = 0; t < 34; t++) {
        if (!c[t]) continue;
        c[t]--;
        const ready = liveWait(c, fixed, open);
        c[t]++;
        if (ready) return 0;
      }
      return 1;
    }
    return d;
  }
  function complete(hand, calls = []) {
    if (hand.length !== 14 - 3*calls.length) return false;
    const c = countsOf(hand);
    return !countsOf(hand.concat(calls.flatMap(m => m.tiles))).some(n=>n>4) && full(c, calls.length);
  }
  function waits(hand, calls = []) {
    if (hand.length !== 13 - 3*calls.length) return [];
    const c = countsOf(hand), own = countsOf(hand.concat(calls.flatMap(m => m.tiles))), out = [];
    for (let i = 0; i < 34; i++) {
      if (own[i] >= 4) continue;
      c[i]++;
      if (full(c, calls.length)) out.push(i);
      c[i]--;
    }
    return out;
  }
  function riichiKan(hand, calls = [], drawnTile) {
    if (hand.length !== 14 - 3*calls.length || hand.filter(t => t === drawnTile).length !== 4) return false;
    if (calls.some(m => m.type !== 'ankan')) return false;
    const pre = hand.slice();
    pre.splice(pre.indexOf(drawnTile),1);
    const remaining = hand.filter(t => t !== drawnTile);
    const upgraded = calls.concat({type:'ankan', tiles:[drawnTile, drawnTile, drawnTile, drawnTile]});
    const before = waits(pre,calls), after = waits(remaining,upgraded);
    if (!before.length || before.length !== after.length || before.some((t,i) => t !== after[i])) return false;
    return before.every(win => {
      const c = countsOf(pre.concat(win));
      return !shapes(c, 4-calls.length, (pair, groups) =>
        !groups.some(g => !g.seq && g.t === drawnTile));
    });
  }
  function hint(hand, calls = [], visibleCounts) {
    const c = countsOf(hand), owned = countsOf(hand.concat(calls.flatMap(m => m.tiles)));
    const seen = visibleCounts || owned, fixed = countsOf(calls.flatMap(m => m.tiles));
    let min = 10;
    const candidates = [];
    for (let i = 0; i < 34; i++) {
      if (!c[i]) continue;
      c[i]--;
      const s = checkedDistance(c, fixed, calls.length, hand.length - 1);
      c[i]++;
      if (s < min) { min = s; candidates.length = 0; }
      if (s === min) candidates.push(i);
    }
    let best = null, bestPriority = -Infinity;
    for (const tile of candidates) {
      c[tile]--;
      let ukeire = 0;
      const improves = [];
      for (let i = 0; i < 34; i++) {
        const available = 4 - Math.max(seen[i] || 0, owned[i]);
        if (available <= 0) continue;
        c[i]++;
        if (checkedDistance(c, fixed, calls.length, hand.length) < min) { ukeire += available; improves.push(i); }
        c[i]--;
      }
      c[tile]++;
      // Prefer cutting isolated honours and terminals on equivalent efficiency.
      const priority = (tile >= 27 ? 9 : Math.abs(4 - tile % 9)) - c[tile] * 1.5;
      if (!best || ukeire > best.ukeire || (ukeire === best.ukeire && priority > bestPriority)) {
        best = {tile, shanten: min, ukeire, improves};
        bestPriority = priority;
      }
    }
    return best;
  }

  function score(hand, calls = [], winTile, ctx = {}) {
    if (hand.length !== 14 - calls.length * 3 || !hand.includes(winTile)) return null;
    const c = countsOf(hand), tiles = hand.concat(calls.flatMap(m => m.tiles)), all = countsOf(tiles);
    if (all.some(n => n > 4)) return null;
    const closed = calls.every(m => m.type === 'ankan'), tsumo = !!ctx.tsumo;
    const seat = 27 + (ctx.seat ?? 0), round = 27 + (ctx.round ?? 0);
    const fixed = calls.map(m => ({t: Math.min(...m.tiles), seq: m.type === 'chi', quad: m.tiles.length === 4, open: m.type !== 'ankan'}));
    const suits = new Set(tiles.filter(t => t < 27).map(t => Math.floor(t / 9))).size;
    const honors = tiles.some(t => t >= 27);
    const allEnds = tiles.every(isEnd);
    // Already-settled hands may need their original one-yakuman rule to restore a label.
    const doubleYakuman = ctx.doubleYakuman !== false;
    let best = null, bestYakuman = null;
    function evaluate(pair, hidden, target, special) {
      const groups = hidden.concat(fixed), trips = groups.filter(g => !g.seq), seqs = groups.filter(g => g.seq);
      const trip = t => trips.some(g => g.t === t);
      const seq = t => seqs.some(g => g.t === t);
      const dragons = [31,32,33].filter(trip).length, winds = [27,28,29,30].filter(trip).length;
      const concealed = trips.filter(g => !g.open && (tsumo || g !== target)).length;
      const quads = trips.filter(g => g.quad).length;
      const value = (pair >= 31 ? 1 : 0) + (pair === seat ? 1 : 0) + (pair === round ? 1 : 0);
      const side = !!target && target.seq && winTile !== target.t+1 &&
        !(target.t % 9 === 0 && winTile === target.t+2) && !(target.t % 9 === 6 && winTile === target.t);
      const pinfu = !special && closed && seqs.length === 4 && value === 0 && side;
      const yaku = [], yakuman = [];
      const add = (name, han) => yaku.push([name, han]);
      const big = (name, units = 1) => yakuman.push([name, 13 * units]);
      if (ctx.firstWin === 'tenhou' && tsumo && closed) big('天和');
      if (ctx.firstWin === 'chiihou' && tsumo && closed) big('地和');
      if (special === 'kokushi') {
        if (doubleYakuman && all[winTile] === 2) big('国士无双十三面', 2);
        else big('国士无双');
      }
      if (tiles.every(t => t >= 27)) big('字一色');
      if (tiles.every(t => t < 27 && isEnd(t))) big('清老头');
      if (tiles.every(t => green.has(t))) big('绿一色');
      if (dragons === 3) big('大三元');
      if (winds === 4) big('大四喜', doubleYakuman ? 2 : 1);
      if (winds === 3 && pair >= 27 && pair < 31) big('小四喜');
      if (concealed === 4) {
        if (doubleYakuman && target === null) big('四暗刻单骑', 2);
        else big('四暗刻');
      }
      if (quads === 4) big('四杠子');
      if (!calls.length && suits === 1 && !honors) {
        const start = Math.floor(tiles[0]/9)*9;
        if (all[start] >= 3 && all[start+8] >= 3 && Array.from({length:7}, (_,i) => all[start+i+1]).every(Boolean)) {
          // Nine-sided wait: removing the winning tile leaves exactly 1112345678999.
          if (doubleYakuman && all[winTile] > (isEnd(winTile) ? 3 : 1)) big('纯正九莲宝灯', 2);
          else big('九莲宝灯');
        }
      }
      if (yakuman.length) {
        const han = yakuman.reduce((total, [, value]) => total + value, 0);
        const n = han / 13, base = 8000*n;
        if (!bestYakuman || base > bestYakuman.base)
          bestYakuman = {han, fu: 0, base, limit: n === 1 ? '役满' : n+'倍役满', yaku: yakuman};
        return;
      }
      if (closed && (ctx.riichi || ctx.doubleRiichi)) {
        add(ctx.doubleRiichi ? '两立直' : '立直', ctx.doubleRiichi ? 2 : 1);
        if (ctx.ippatsu) add('一发', 1);
      }
      if (tsumo && closed) add('门前清自摸和',1);
      if (ctx.chankan && !tsumo) add('抢杠',1);
      if (ctx.rinshan && tsumo) add('岭上开花',1);
      if (ctx.last && !ctx.rinshan && !ctx.chankan) add(tsumo ? '海底摸月' : '河底捞鱼',1);
      if (tiles.every(t => !isEnd(t))) add('断幺九',1);
      if (suits === 1) add(honors ? '混一色' : '清一色', (honors ? 3 : 6) - +!closed);
      if (allEnds) add('混老头',2);
      if (special === 'chiitoi') add('七对子',2);
      if (!special) {
        if (pinfu) add('平和',1);
        for (const [i,name] of [[31,'白'],[32,'发'],[33,'中']]) if (trip(i)) add('役牌·'+name,1);
        if (trip(seat)) add('自风牌',1);
        if (trip(round)) add('场风牌',1);
        if (closed) {
          const byTile = countsOf(seqs.map(g => g.t)), pairs = byTile.reduce((n,v) => n + (v>>1),0);
          if (pairs) add(pairs === 2 ? '二杯口' : '一杯口', pairs === 2 ? 3 : 1);
        }
        for (let i = 0; i < 7; i++) if (seq(i) && seq(i+9) && seq(i+18)) { add('三色同顺',closed ? 2 : 1); break; }
        for (const i of [0,9,18]) if (seq(i) && seq(i+3) && seq(i+6)) { add('一气通贯',closed ? 2 : 1); break; }
        for (let i = 0; i < 9; i++) if (trip(i) && trip(i+9) && trip(i+18)) { add('三色同刻',2); break; }
        if (trips.length === 4) add('对对和',2);
        if (concealed === 3) add('三暗刻',2);
        if (quads === 3) add('三杠子',2);
        if (dragons === 2 && pair >= 31) add('小三元',2);
        if (seqs.length && isEnd(pair) && trips.every(g => isEnd(g.t)) && seqs.every(g => [0,6].includes(g.t % 9)))
          add(honors ? '混全带幺九' : '纯全带幺九', (honors ? 2 : 3) - +!closed);
      }
      if (!yaku.length) return;
      for (const [list, name] of [[ctx.dora,'宝牌'],[closed && (ctx.riichi||ctx.doubleRiichi) && ctx.ura,'里宝牌']]) {
        const n = list ? list.reduce((v,i) => v + all[nextDora(i)],0) : 0;
        if (n) add(name,n);
      }
      const han = yaku.reduce((n,p) => n+p[1],0);
      let fu = 20;
      if (special === 'chiitoi') fu = 25;
      else if (!(pinfu && tsumo)) {
        if (tsumo) fu += 2;
        else if (closed) fu += 10;
        fu += 2*value;
        if (!target || (target.seq && !side)) fu += 2;
        for (const g of trips) {
          const hiddenTrip = !g.open && (tsumo || g !== target);
          fu += 2 * (hiddenTrip ? 2 : 1) * (g.quad ? 4 : 1) * (isEnd(g.t) ? 2 : 1);
        }
        fu = Math.max(30, Math.ceil(fu/10)*10);
      }
      let base = fu * 2 ** (han+2), limit = '';
      if (han >= 13) {base=8000;limit='累计役满';}
      else if (han >= 11) {base=6000;limit='三倍满';}
      else if (han >= 8) {base=4000;limit='倍满';}
      else if (han >= 6) {base=3000;limit='跳满';}
      else if (han >= 5 || base >= 2000) {base=2000;limit='满贯';}
      if (!best || base > best.base || (base === best.base && (han > best.han || (han === best.han && fu > best.fu))))
        best = {han, fu, base, limit, yaku};
    }
    if (!calls.length && thirteen(c)) evaluate(-1, [], null, 'kokushi');
    if (!calls.length && sevenPairs(c)) evaluate(-1, [], null, 'chiitoi');
    shapes(c, 4-calls.length, (pair, melds) => {
      if (winTile === pair) evaluate(pair, melds, null, '');
      for (const g of melds) if (winTile === g.t || (g.seq && winTile > g.t && winTile <= g.t + 2))
        evaluate(pair, melds, g, '');
      return false;
    });
    // A counted yakuman is capped at one yakuman, regardless of han or fu.
    return bestYakuman ?? best;
  }
  return {shanten, waits, complete, score, hint, nextDora, riichiKan};
})();

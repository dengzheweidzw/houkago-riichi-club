// Start only the pictures the lobby will use. Saved values never become URLs
// unless they match the build's asset list.
(() => {
  const read = key => {
    try { return JSON.parse(localStorage.getItem('saki.after.school.' + key + '.v1')); }
    catch { return null; }
  };
  const prefs = read('preferences') || {};
  const cast = __CAST_IDS__;
  const rooms = __ROOM_IDS__;
  const byHour = __ROOM_CLOCK__;
  const room = prefs.roomMode === 'clock' ? byHour(new Date().getHours())
    : rooms.includes(prefs.room) ? prefs.room : 'sakura';
  const team = prefs.mode === 'team';
  const saved = !team && !prefs.lineup && read('match')?.players;
  const seats = team ? (Array.isArray(prefs.teams) && prefs.teams.map(t => t?.[0]))
    : prefs.lineup || (Array.isArray(saved) && saved.map(p => p?.character));
  const ids = new Set(Array.isArray(seats) ? seats.filter(id => cast.includes(id)) : []);
  if (!team) {
    for (const id of [prefs.character, 'saki', 'nodoka', 'yuuki', 'koromo', ...cast]) {
      if (ids.size >= 4) break;
      if (cast.includes(id)) ids.add(id);
    }
  }
  const pin=read('club')?.pin;
  const host=cast.includes(pin)?[pin]:[];
  [...new Set([room,...host,...Array.from(ids).slice(0,4)])].forEach((name, i) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.type = 'image/avif';
    link.href = 'assets/' + name + '.avif';
    link.fetchPriority = i < 2 ? 'high' : 'auto';
    document.head.append(link);
  });
})();

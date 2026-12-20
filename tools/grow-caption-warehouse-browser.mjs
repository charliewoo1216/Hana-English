// Browser version of tools/grow-caption-warehouse.py, for when YouTube rate-limits plain scripts.
// Run inside ego-browser:  ego-browser nodejs -e "await import('file:///C:/02-code/119-Hana-English/tools/grow-caption-warehouse-browser.mjs')"
// Set QUERIES below (same file format as the Python tool). It searches YouTube in a browser tab, keeps official
// channels only, and saves captions to source-data/caps/<id>.json, sharing @search-log.json and @videos.json
// with the Python tool, so either can continue where the other stopped.
const fs = await import('node:fs/promises');
const ROOT = 'C:/02-code/119-Hana-English';
const CAPS = ROOT + '/source-data/caps';
const QUERIES = globalThis.GROW_QUERIES || 'C:/Users/LENOVO/AppData/Local/Temp/claude/9b4b00a09ed732c4/da7ec102-6aa1-476a-abb9-69ce421c2109/scratchpad/queries.json';
const PER_QUERY = 3, MAX_MIN = 120;
// American-English official channels only (the site teaches American pronunciation; no Peppa Pig, Bluey, BBC, CBeebies ...)
const OFFICIAL = ['disney junior', 'disney jr', 'disney channel', 'pbs kids', 'sesame street', 'scishow kids', 'scishow',
  'crash course', 'crashcourse', 'national geographic', 'nat geo kids', 'voa learning english', 'blippi', 'free school',
  'homeschool pop', 'learn bright', 'daniel tiger', 'wild kratts', 'arthur', 'curious george', 'paw patrol', 'miraculous',
  'mickey mouse', 'big city greens', 'ducktales', 'gravity falls', 'phineas and ferb', 'magic school bus', 'storybots',
  'netflix jr', 'nick jr', 'smithsonian', 'nasa', 'noaa', 'peekaboo kidz', 'kids learning tube', 'sci show',
  'molly of denali', 'odd squad', 'cyberchase', 'super why', 'word world', 'wordgirl', 'sid the science kid',
  // student-friendly American movies (official studio channels) and US school content
  'pixar', 'dreamworks', 'walt disney animation', 'disney movies', 'illumination', 'sony pictures animation',
  'scholastic', 'khan academy', 'mystery science', 'generation genius', 'brainpop', 'pbs learningmedia', 'ted-ed',
  'pbs digital studios', 'nasa space place', 'smithsonian channel', 'nat geo wild', 'kid president', 'socratica'];
const BLOCK = ['song', 'nursery', 'karaoke', 'sing-along', 'sing along', 'lyrics', 'music video', 'asmr', 'reaction', 'shorts'];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const readJson = async (f, d) => { try { return JSON.parse(await fs.readFile(f, 'utf8')); } catch { return d; } };

const task = await useTaskSpace('1220-01 clip check');
const page = task.page('p2');
if (!(await page.url()).includes('youtube.com')) await page.goto('https://www.youtube.com/?hl=en');

const log = await readJson(CAPS + '/@search-log.json', {});
const meta = await readJson(CAPS + '/@videos.json', {});
const have = new Set((await fs.readdir(CAPS)).filter(f => f.endsWith('.json') && !f.startsWith('@')).map(f => f.slice(0, -5)));
const items = JSON.parse(await fs.readFile(QUERIES, 'utf8'));
const minutes = s => s ? s.split(':').map(Number).reverse().reduce((a, v, i) => a + v * 60 ** i, 0) / 60 : 0;

async function search(q) {
  const r = await page.fetch('/results?hl=en&gl=US&search_query=' + encodeURIComponent(q));
  if (r.status !== 200) throw new Error('search HTTP ' + r.status);
  const m = r.body.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!m) return [];
  const out = [];
  (function walk(o) {
    if (Array.isArray(o)) return o.forEach(walk);
    if (o && typeof o === 'object') {
      if (o.videoRenderer) { const v = o.videoRenderer;
        out.push({ id: v.videoId, title: (v.title?.runs || []).map(x => x.text).join(''), channel: (v.ownerText?.runs || []).map(x => x.text).join(''),
                   minutes: Math.round(minutes(v.lengthText?.simpleText) * 10) / 10 }); }
      Object.values(o).forEach(walk);
    }
  })(JSON.parse(m[1]));
  return out.slice(0, 20);
}

function parse(text) {
  const cues = [];
  for (const ev of JSON.parse(text).events || []) {
    const s = (ev.segs || []).map(x => x.utf8 || '').join('').replace(/\n/g, ' ').trim();
    if (s) cues.push([(ev.tStartMs || 0) / 1000, (ev.dDurationMs || 0) / 1000, s]);
  }
  return cues;
}

async function fetchCaps(vid) {
  const body = JSON.stringify({ context: { client: { clientName: 'ANDROID', clientVersion: '20.10.38', androidSdkVersion: 30, hl: 'en' } }, videoId: vid });
  const r = await page.fetch('/youtubei/v1/player?prettyPrint=false', { method: 'POST', headers: { 'content-type': 'application/json' }, body });
  if (r.status === 429) throw new Error('429');
  const j = JSON.parse(r.body);
  if (j.playabilityStatus?.playableInEmbed === false) return [null, 'not embeddable'];
  const tracks = j.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
  const en = tracks.filter(t => (t.languageCode || '').startsWith('en')).sort((a, b) => (a.kind === 'asr') - (b.kind === 'asr'));
  if (!en.length) return [null, 'no English captions'];
  for (const t of en) {
    const res = await fetch(t.baseUrl.replace(/&fmt=[^&]*/, '') + '&fmt=json3');
    if (res.status === 429) throw new Error('429');
    const txt = await res.text();
    if (!txt.trim().startsWith('{')) continue;
    const cues = parse(txt);
    if (cues.length) return [{ video: vid, kind: t.kind || 'manual', lang: t.languageCode, asr: tracks.some(x => x.kind === 'asr'), cues }, 'ok'];
  }
  return [null, 'empty captions'];
}

const save = async () => {
  await fs.writeFile(CAPS + '/@search-log.json', JSON.stringify(log));
  await fs.writeFile(CAPS + '/@videos.json', JSON.stringify(meta, null, 0));
};
let fetched = 0, searched = 0, waits = 0;
const MAX_WAITS = 24;   // up to two hours of pauses in all
try {
  for (const it of items) {
    const rx = new RegExp(it.rx || it.word, 'i');
    for (const q of it.queries) {
      if (!log[q]) {
        try { log[q] = await search(q); searched++; }
        catch (e) { if (++waits > MAX_WAITS) throw e; console.log('search failed (' + e.message + ') - pausing 5 minutes'); await save(); await sleep(300000); continue; }
        await sleep(3000);
      }
      const picks = log[q].filter(v => v.id && (OFFICIAL.some(o => v.channel.toLowerCase().includes(o)))
        && !BLOCK.some(b => v.title.toLowerCase().includes(b)) && v.minutes >= 0.5 && v.minutes <= MAX_MIN)
        .sort((a, b) => !rx.test(a.title) - !rx.test(b.title)).slice(0, PER_QUERY);
      for (const v of picks) {
        if (have.has(v.id) || meta[v.id]?.fail) continue;
        let data, why;  // (a 429 pause skips this video; a later run picks it up)
        try { [data, why] = await fetchCaps(v.id); }
        catch (e) {
          if (e.message !== '429') { console.log(it.n, 'ERR', v.id, e.message); continue; }
          if (++waits > MAX_WAITS) throw e;                    // still blocked after many pauses: give up for now
          console.log('429 - pausing 5 minutes', new Date().toTimeString().slice(0, 5)); await save(); await sleep(300000); continue;
        }
        meta[v.id] = { title: v.title, channel: v.channel, minutes: v.minutes, ...(data ? {} : { fail: why }) };
        if (data) { await fs.writeFile(CAPS + '/' + v.id + '.json', JSON.stringify(data)); have.add(v.id); fetched++; }
        console.log(String(it.n).padStart(5), why.padEnd(18), v.id, v.channel.slice(0, 24).padEnd(24), String(v.minutes).padStart(6), v.title.slice(0, 60));
        await sleep(4000);
      }
    }
    await save();
  }
  console.log('DONE searched', searched, 'fetched', fetched);
} catch (e) {
  await save();
  console.log('STOPPED', e.message, 'searched', searched, 'fetched', fetched);
}

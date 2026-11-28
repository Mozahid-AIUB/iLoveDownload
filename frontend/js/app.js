/* =====================================================
   iLoveDownload — Frontend App Logic
   ===================================================== */

const API = '/api';

let currentInfo  = null;   // last fetched video info
let currentUrl   = null;   // last pasted URL

/* ───────────────────────────────────────────────────
   FETCH VIDEO INFO
─────────────────────────────────────────────────── */
async function fetchVideoInfo() {
  const urlInput = document.getElementById('urlInput');
  const url      = urlInput.value.trim();
  if (!url) { showError('Please paste a URL first'); return; }

  const btn = document.getElementById('fetchBtn');
  setLoading(btn, true, '<i class="fas fa-spinner spinner"></i> Fetching…');
  hideError();

  try {
    const res  = await post('/download/info', { url });
    const info = await handleResponse(res);

    currentInfo = info;
    currentUrl  = url;
    renderVideoInfo(info);

  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(btn, false, '<i class="fas fa-search"></i><span class="hidden sm:inline"> Fetch Info</span>');
  }
}

/* ───────────────────────────────────────────────────
   RENDER VIDEO INFO
─────────────────────────────────────────────────── */
function renderVideoInfo(info) {
  document.getElementById('thumb').src         = info.thumbnail || '';
  document.getElementById('videoTitle').textContent = info.title;
  document.getElementById('platformBadge').textContent = info.platform || 'Web';

  const parts = [info.uploader, info.duration ? fmtDuration(info.duration) : ''].filter(Boolean);
  document.getElementById('videoMeta').textContent = parts.join(' · ');

  const sel = document.getElementById('formatSelect');
  sel.innerHTML = '<option value="">— choose a format —</option>';
  info.formats.forEach(f => {
    const opt = document.createElement('option');
    opt.value           = f.format_id;
    opt.dataset.name    = f.format_name;
    opt.textContent     = f.format_name;
    sel.appendChild(opt);
  });

  document.getElementById('videoInfoCard').classList.remove('hidden');
}

/* ───────────────────────────────────────────────────
   START DOWNLOAD
─────────────────────────────────────────────────── */
async function startDownload() {
  const sel      = document.getElementById('formatSelect');
  const formatId = sel.value;
  const fmtName  = sel.options[sel.selectedIndex]?.dataset.name || '';

  if (!formatId) { showError('Please select a format first'); return; }

  const btn = document.getElementById('downloadBtn');
  setLoading(btn, true, '<i class="fas fa-spinner spinner"></i> Starting…');

  try {
    const res  = await post('/download/start', {
      url:         currentUrl,
      format_id:   formatId,
      format_name: fmtName,
      title:       currentInfo?.title || null,
      thumbnail:   currentInfo?.thumbnail || null,
    });
    const data = await handleResponse(res);

    addDownloadCard(data.id, currentInfo?.title || 'Downloading…', fmtName);
    pollProgress(data.id);

  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(btn, false, '<i class="fas fa-download"></i> <span>Download</span>');
  }
}

/* ───────────────────────────────────────────────────
   ACTIVE DOWNLOAD CARD
─────────────────────────────────────────────────── */
function addDownloadCard(id, title, fmtName) {
  const wrap = document.getElementById('activeDownloads');

  const card = document.createElement('div');
  card.id        = `dl-${id}`;
  card.className = 'dl-item card-glass rounded-2xl p-5';
  card.innerHTML = `
    <div class="flex items-start justify-between mb-3 gap-2">
      <div class="min-w-0">
        <p class="font-medium text-white text-sm line-clamp-2">${esc(title)}</p>
        <p class="text-xs text-slate-500 mt-0.5">${esc(fmtName)}</p>
      </div>
      <span id="st-${id}"
        class="shrink-0 text-xs px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
        Starting…
      </span>
    </div>

    <div class="w-full bg-slate-800 rounded-full h-1.5 mb-2">
      <div id="bar-${id}" class="progress-bar h-1.5" style="width:0%"></div>
    </div>

    <div class="flex justify-between text-xs text-slate-500">
      <span id="pct-${id}">0%</span>
      <span id="spd-${id}"></span>
    </div>

    <div id="done-${id}" class="hidden mt-4">
      <a id="link-${id}" href="#"
        class="block text-center bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/20 rounded-xl py-2 text-sm font-medium transition-colors">
        <i class="fas fa-cloud-download-alt mr-1.5"></i>Save to Device
      </a>
    </div>
  `;

  wrap.prepend(card);
}

/* ───────────────────────────────────────────────────
   PROGRESS POLLING
─────────────────────────────────────────────────── */
async function pollProgress(id) {
  const tick = async () => {
    try {
      const res  = await fetch(`${API}/download/status/${id}`);
      const data = await res.json();
      applyProgress(id, data);

      if (data.status === 'done') {
        const link = document.getElementById(`link-${id}`);
        if (link) link.href = `${API}/download/file/${id}`;
        document.getElementById(`done-${id}`)?.classList.remove('hidden');
        loadHistory();
        return;
      }
      if (data.status === 'error') { loadHistory(); return; }

      setTimeout(tick, 900);
    } catch { setTimeout(tick, 2000); }
  };
  setTimeout(tick, 1200);
}

function applyProgress(id, d) {
  const bar = document.getElementById(`bar-${id}`);
  const pct = document.getElementById(`pct-${id}`);
  const spd = document.getElementById(`spd-${id}`);
  const st  = document.getElementById(`st-${id}`);

  const p = Math.min(d.progress || 0, 100);
  if (bar) bar.style.width = `${p}%`;
  if (pct) pct.textContent = `${Math.round(p)}%`;
  if (spd) spd.textContent = d.speed ? `${d.speed}  ·  ETA ${d.eta}` : '';

  const statusMap = {
    downloading: { label: 'Downloading', cls: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
    processing:  { label: 'Processing',  cls: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
    done:        { label: '✓ Done',      cls: 'bg-green-500/10 text-green-400 border-green-500/20' },
    error:       { label: '✗ Error',     cls: 'bg-red-500/10 text-red-400 border-red-500/20' },
  };
  const s = statusMap[d.status] || { label: d.status, cls: 'bg-slate-500/10 text-slate-400 border-slate-500/20' };
  if (st) {
    st.textContent = s.label;
    st.className   = `shrink-0 text-xs px-2 py-0.5 rounded-full border ${s.cls}`;
  }

  if (bar) {
    if (d.status === 'done')  bar.classList.add('done');
    if (d.status === 'error') bar.classList.add('error');
  }
}

/* ───────────────────────────────────────────────────
   HISTORY
─────────────────────────────────────────────────── */
async function loadHistory() {
  try {
    const res  = await fetch(`${API}/history/`);
    const list = await res.json();
    renderHistory(list);
  } catch { /* silent */ }
}

function renderHistory(list) {
  const el = document.getElementById('historyList');
  if (!list.length) {
    el.innerHTML = `
      <p class="text-slate-600 text-sm text-center py-6">
        <i class="fas fa-inbox text-2xl block mb-2 opacity-30"></i>No downloads yet
      </p>`;
    return;
  }

  el.innerHTML = list.map(item => `
    <div class="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800/50 transition-colors group">
      <div class="flex-1 min-w-0">
        <p class="text-sm text-white truncate">${esc(item.title || item.url)}</p>
        <p class="text-xs text-slate-500">${esc(item.format_name || '')} · ${fmtDate(item.created_at)}</p>
      </div>
      <span class="text-xs px-2 py-0.5 rounded-full border ${statusClass(item.status)}">${item.status}</span>
      ${item.status === 'done' ? `
        <a href="${API}/download/file/${item.id}" title="Save file"
           class="text-indigo-400 hover:text-indigo-300 opacity-0 group-hover:opacity-100 transition-opacity">
          <i class="fas fa-download text-sm"></i>
        </a>` : ''}
      <button onclick="deleteHistoryItem(${item.id})" title="Delete"
        class="text-slate-700 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
        <i class="fas fa-trash text-xs"></i>
      </button>
    </div>
  `).join('');
}

async function deleteHistoryItem(id) {
  await fetch(`${API}/history/${id}`, { method: 'DELETE' });
  loadHistory();
}

async function clearHistory() {
  if (!confirm('Clear all history?')) return;
  await fetch(`${API}/history/`, { method: 'DELETE' });
  loadHistory();
}

/* ───────────────────────────────────────────────────
   UTILITIES
─────────────────────────────────────────────────── */
async function post(path, body) {
  return fetch(`${API}${path}`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(body),
  });
}

async function handleResponse(res) {
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || `Request failed (${res.status})`);
  }
  return res.json();
}

function setLoading(btn, loading, html) {
  btn.disabled = loading;
  btn.innerHTML = html;
}

function showError(msg) {
  const el = document.getElementById('errorBanner');
  document.getElementById('errorText').textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showError._t);
  showError._t = setTimeout(() => el.classList.add('hidden'), 6000);
}

function hideError() {
  document.getElementById('errorBanner').classList.add('hidden');
}

function esc(s) {
  return String(s || '')
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function fmtDuration(s) {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${m}:${pad(sec)}`;
}

function pad(n) { return String(n).padStart(2,'0'); }

function fmtDate(str) {
  return str ? new Date(str).toLocaleString() : '';
}

function statusClass(s) {
  return {
    done:        'bg-green-500/10 text-green-400 border-green-500/20',
    error:       'bg-red-500/10 text-red-400 border-red-500/20',
    downloading: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
    pending:     'bg-slate-500/10 text-slate-400 border-slate-700/30',
  }[s] || 'bg-slate-500/10 text-slate-400 border-slate-700/30';
}

/* ───────────────────────────────────────────────────
   INIT
─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('urlInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') fetchVideoInfo();
  });
  loadHistory();
});


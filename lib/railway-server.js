// cr: Abdul MD
// lib/railway-server.js — Unified Web Pairing Portal + Password-Protected Owner Menu (8408920173)
'use strict'

const http = require('http')
const fs = require('fs')
const path = require('path')
const referral = require('./referral.js')
const subbot = require('./subbot.js')
const forcejoin = require('./forcejoin.js')
const botcustom = require('./botcustom.js')
const nsfw = require('./nsfw.js')

const OWNER_MENU_PASSWORD = process.env.OWNER_MENU_PASSWORD || '8408920173'
let started = false

function readBody(req, maxBytes = 12 * 1024 * 1024) {
  return new Promise((resolve) => {
    let data = ''
    let aborted = false
    req.on('data', (c) => {
      data += c
      if (data.length > maxBytes) {
        aborted = true
        req.destroy()
        resolve({ __tooLarge: true })
      }
    })
    req.on('end', () => {
      if (aborted) return
      try { resolve(JSON.parse(data || '{}')) } catch { resolve({}) }
    })
    req.on('error', () => resolve({}))
  })
}

function isAuthed(req, body) {
  const pass = String(req.headers['x-admin-pass'] || body?.password || '').trim()
  return pass === OWNER_MENU_PASSWORD
}

function escHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))
}

function startRailwayServer() {
  if (started) return
  started = true
  const port = parseInt(process.env.PORT || '3000', 10)

  const server = http.createServer(async (req, res) => {
    const urlObj = new URL(req.url, `http://localhost:${port}`)
    const pathname = urlObj.pathname

    if (pathname === '/health' || pathname === '/api/health') {
      const fj = forcejoin.getData()
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        status: 'ok',
        bot: botcustom.st.data.botname || global.botname || 'Abdul MD',
        mainBot: (global.__mainPairState || {}).status || 'starting',
        uptime: Math.floor(process.uptime()),
        activeSubBots: subbot.activeCount(),
        channels: fj.channels.length,
        groups: fj.groups.length
      }))
    }

    // Live Menu Banner preview endpoint
    if (pathname === '/api/banner') {
      const candidates = [
        path.join(__dirname, 'media', 'menu_banner.jpg'),
        path.join(__dirname, '..', 'media', 'thumbnail.jpg')
      ]
      for (const imgPath of candidates) {
        try {
          if (fs.existsSync(imgPath)) {
            const buf = fs.readFileSync(imgPath)
            res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' })
            return res.end(buf)
          }
        } catch {}
      }
      res.writeHead(404)
      return res.end('No banner')
    }

    // Unified live status polling
    if (pathname === '/api/status') {
      const target = String(urlObj.searchParams.get('target') || 'sub').toLowerCase()
      if (target === 'main') {
        const ms = global.__mainPairState || { status: 'starting' }
        res.writeHead(200, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({
          status: ms.status,
          phone: ms.phone || null,
          pairingCode: ms.code || null,
          qrDataUrl: ms.qrDataUrl || null
        }))
      }
      const phone = String(urlObj.searchParams.get('phone') || '').replace(/\D/g, '')
      const st = subbot.getStatus(`${phone}@s.whatsapp.net`)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(st))
    }

    if (pathname === '/api/main-status') {
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify(global.__mainPairState || { status: 'starting' }))
    }

    // ---- OWNER MENU AUTH (Password: 8408920173) ----
    if (pathname === '/api/admin/auth' && req.method === 'POST') {
      const body = await readBody(req, 4096)
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Ghalat password! Access denied.' }))
      }
      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        ok: true,
        settings: {
          botname: botcustom.st.data.botname || global.botname || 'Abdul MD',
          ownername: botcustom.st.data.ownername || global.ownername || 'Abdul MD',
          botdesc: botcustom.st.data.botdesc || '',
          bio: botcustom.st.data.bio || '',
          footer: botcustom.st.data.footer || global.footer || '',
          menuPromo: botcustom.st.data.menuPromo || global.menuPromo || '',
          menuAudio: botcustom.st.data.menuAudio || global.music || '',
          menuWithAudio: botcustom.st.data.menuWithAudio !== null ? !!botcustom.st.data.menuWithAudio : (global.menuWithAudio !== false),
          nsfwGlobal: !!nsfw.status('', false).global
        }
      }))
    }

    // ---- OWNER MENU SAVE (Upload Banner, DP, Bot Name, Desc, Bio, Footer, Music, NSFW) ----
    if (pathname === '/api/admin/save' && req.method === 'POST') {
      const body = await readBody(req, 12 * 1024 * 1024)
      if (body.__tooLarge) {
        res.writeHead(413, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Image size 8MB se kam rakhein.' }))
      }
      if (!isAuthed(req, body)) {
        res.writeHead(401, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Unauthorized: Ghalat password.' }))
      }

      const patch = {}
      if (typeof body.botname === 'string' && body.botname.trim()) patch.botname = body.botname.trim()
      if (typeof body.ownername === 'string' && body.ownername.trim()) patch.ownername = body.ownername.trim()
      if (typeof body.botdesc === 'string') patch.botdesc = body.botdesc.trim()
      if (typeof body.bio === 'string') patch.bio = body.bio.trim()
      if (typeof body.footer === 'string') patch.footer = body.footer.trim()
      if (typeof body.menuPromo === 'string') patch.menuPromo = body.menuPromo.trim()
      if (typeof body.menuAudio === 'string') patch.menuAudio = body.menuAudio.trim()
      if (typeof body.menuWithAudio === 'boolean') patch.menuWithAudio = body.menuWithAudio

      botcustom.savePatch(patch)

      const applied = []
      if (typeof body.nsfwGlobal === 'boolean') {
        nsfw.setGlobal(body.nsfwGlobal)
        applied.push('NSFW ' + (body.nsfwGlobal ? 'ON' : 'OFF'))
      }

      // Save uploaded Menu Banner
      if (typeof body.bannerBase64 === 'string' && body.bannerBase64.includes('base64,')) {
        try {
          const buf = Buffer.from(body.bannerBase64.split('base64,')[1], 'base64')
          if (buf.length > 500) {
            botcustom.saveBannerBuffer(buf)
            applied.push('Banner updated')
          }
        } catch {}
      }

      // Apply live to connected Main Bot WhatsApp profile
      const sock = global.mainSock || global.sock
      if (sock) {
        if (patch.botname && typeof sock.updateProfileName === 'function') {
          await sock.updateProfileName(patch.botname).then(() => applied.push('WA Name')).catch(() => {})
        }
        const bioToSet = patch.bio || patch.botdesc
        if (bioToSet && typeof sock.updateProfileStatus === 'function') {
          await sock.updateProfileStatus(bioToSet).then(() => applied.push('WA Bio')).catch(() => {})
        }
        if (typeof body.dpBase64 === 'string' && body.dpBase64.includes('base64,') && sock.user?.id && typeof sock.updateProfilePicture === 'function') {
          try {
            const dpBuf = Buffer.from(body.dpBase64.split('base64,')[1], 'base64')
            if (dpBuf.length > 500) {
              const meJid = sock.user.id.split(':')[0] + '@s.whatsapp.net'
              await sock.updateProfilePicture(meJid, dpBuf).then(() => applied.push('WA DP')).catch(() => {})
            }
          } catch {}
        }
      }

      res.writeHead(200, { 'Content-Type': 'application/json' })
      return res.end(JSON.stringify({
        ok: true,
        message: 'Bot settings save ho gayin!' + (applied.length ? ' (' + applied.join(', ') + ')' : '')
      }))
    }

    // ---- PAIR ENDPOINT (NO public Main Bot replacement allowed!) ----
    if (pathname === '/api/pair' && req.method === 'POST') {
      const body = await readBody(req, 16384)
      const mode = body.mode === 'qr' ? 'qr' : 'code'
      const phone = String(body.phone || '').replace(/\D/g, '')
      const refCode = String(body.refCode || '').trim().toUpperCase()
      const mainState = global.__mainPairState || {}
      // Only pair as Main Bot when Main Bot is NOT yet connected; never allow public replace
      const pairAsMain = mainState.status !== 'connected'

      if (mode === 'code' && (phone.length < 10 || phone.length > 15)) {
        res.writeHead(400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: 'Sahi WhatsApp number daalein (e.g. 923001234567)' }))
      }

      if (pairAsMain && typeof global.__pairMainViaWeb === 'function') {
        try {
          const result = await global.__pairMainViaWeb(phone, mode)
          res.writeHead(result.ok ? 200 : 400, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify(result))
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' })
          return res.end(JSON.stringify({ ok: false, error: e.message || 'Main Bot pairing failed' }))
        }
      }

      const userJid = `${phone || ('qr_' + Date.now())}@s.whatsapp.net`
      if (refCode && phone) referral.redeem(userJid, refCode)
      try {
        const result = await subbot.startConnect(userJid, phone, global.sock, { mode })
        res.writeHead(result.ok ? 200 : 400, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify(result))
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        return res.end(JSON.stringify({ ok: false, error: e.message || 'Pairing failed' }))
      }
    }

    const botname = escHtml(botcustom.st.data.botname || global.botname || 'Abdul MD')
    const upMin = Math.floor(process.uptime() / 60)
    const c = referral.cfg()
    const fj = forcejoin.getData()
    const mainConnected = (global.__mainPairState || {}).status === 'connected'
    const top = referral.leaderboard(5)
    const topHtml = top.length
      ? top.map((u, i) => `<div class="lb-row"><span>#${i + 1} +${u.id.split('@')[0].slice(0, 6)}****</span><b>${u.valid} valid</b></div>`).join('')
      : '<div class="sub">Abhi koi valid referral nahi hua</div>'

    const html = `<!DOCTYPE html><html lang="ur"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${botname} — Pairing Portal</title><style>
    *{box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;}
    body{margin:0;min-height:100vh;background:radial-gradient(circle at top,#0f1b3d,#060b18);color:#e6f1ff;display:flex;align-items:center;justify-content:center;padding:18px;}
    .card{max-width:460px;width:100%;background:rgba(15,25,55,0.9);border:1px solid rgba(56,189,248,0.35);border-radius:22px;padding:24px;box-shadow:0 18px 45px rgba(0,0,0,0.65);backdrop-filter:blur(12px);}
    .top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:14px;}
    .title{font-size:21px;font-weight:900;color:#f8fafc;}
    .top-right{display:flex;align-items:center;gap:6px;}
    .badge{padding:4px 10px;border-radius:99px;font-size:10px;font-weight:700;background:${mainConnected ? 'rgba(16,185,129,0.16)' : 'rgba(250,204,21,0.16)'};color:${mainConnected ? '#34d399' : '#facc15'};border:1px solid ${mainConnected ? 'rgba(16,185,129,0.4)' : 'rgba(250,204,21,0.4)'};}
    .menu-btn{padding:6px 11px;border-radius:10px;border:1px solid rgba(250,204,21,0.45);background:rgba(250,204,21,0.14);color:#fde047;font-size:11px;font-weight:800;cursor:pointer;}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;}
    .box{background:rgba(6,11,24,0.75);border:1px solid rgba(56,189,248,0.22);border-radius:12px;padding:10px;text-align:center;}
    .box small{display:block;font-size:10px;color:#94a3b8;} .box b{font-size:15px;color:#38bdf8;}
    .tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;}
    .tab{padding:10px;border-radius:11px;border:1px solid rgba(56,189,248,0.3);background:rgba(6,11,24,0.7);color:#94a3b8;font-weight:700;font-size:13px;cursor:pointer;}
    .tab.active{background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;border-color:transparent;}
    label{display:block;font-size:11px;color:#94a3b8;margin:10px 0 4px;font-weight:600;}
    input,textarea{width:100%;padding:10px 12px;border-radius:11px;border:1px solid rgba(56,189,248,0.3);background:#070d20;color:#fff;font-size:13px;outline:none;}
    textarea{min-height:64px;resize:vertical;}
    .btn{width:100%;margin-top:14px;padding:12px;border:none;border-radius:12px;background:linear-gradient(135deg,#0284c7,#2563eb);color:#fff;font-weight:800;font-size:14px;cursor:pointer;}
    .btn-gold{background:linear-gradient(135deg,#d97706,#f59e0b);color:#0b0e14;}
    .out{margin-top:14px;padding:14px;border-radius:14px;background:#050814;border:1px dashed #38bdf8;text-align:center;display:none;}
    .out b{font-size:26px;letter-spacing:3px;color:#34d399;display:block;user-select:all;-webkit-user-select:all;}
    .out img{max-width:220px;border-radius:12px;background:#fff;padding:6px;margin:8px auto;display:none;}
    .lb{margin-top:16px;background:rgba(6,11,24,0.65);border-radius:14px;padding:12px;}
    .lb h4{margin:0 0 8px;font-size:12px;color:#7dd3fc;}
    .lb-row{display:flex;justify-content:space-between;font-size:12px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.06);}
    .sub{font-size:12px;color:#94a3b8;text-align:center;margin-top:8px;}
    .panel{display:none;margin-bottom:14px;padding:14px;border-radius:14px;background:rgba(6,11,24,0.92);border:1px solid rgba(250,204,21,0.4);}
    .preview{width:100%;max-height:150px;object-fit:cover;border-radius:10px;border:1px solid rgba(56,189,248,0.3);margin-top:6px;background:#050814;}
    .row-chk{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12px;color:#cbd5e1;cursor:pointer;}
    .row-chk input{width:auto;margin:0;}
    </style></head><body><div class="card">
      <div class="top">
        <div class="title">✦ ${botname}</div>
        <div class="top-right">
          <div class="badge">${mainConnected ? '● BOT ONLINE' : '🟡 PAIR BOT'}</div>
          <button class="menu-btn" onclick="toggleAdminGate()">⚙️ Menu</button>
        </div>
      </div>

      <!-- PASSWORD-LOCKED OWNER BOT SETTINGS MENU -->
      <div class="panel" id="adminGate">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <div style="font-size:13px;font-weight:800;color:#fde047;">🔐 Owner Bot Settings Menu</div>
          <button onclick="toggleAdminGate()" style="background:none;border:none;color:#94a3b8;font-size:14px;cursor:pointer;">✕</button>
        </div>
        <div id="passBox">
          <label>Menu Access Password Daalein</label>
          <input type="password" id="adminPass" placeholder="Password likhein..." onkeydown="if(event.key==='Enter')unlockAdmin()">
          <button class="btn btn-gold" onclick="unlockAdmin()">🔓 Unlock Owner Menu</button>
          <div class="sub" id="authErr" style="color:#f87171;"></div>
        </div>
        <div id="adminForm" style="display:none;">
          <img id="curBanner" class="preview" src="/api/banner" alt="Bot Banner">
          <label>🖼️ Upload Bot Menu Banner (JPG/PNG)</label>
          <input type="file" id="fBanner" accept="image/*">
          <label>👤 Upload Bot Profile DP (Optional)</label>
          <input type="file" id="fDp" accept="image/*">
          <label>🤖 Bot Name</label>
          <input id="sBotName" placeholder="Abdul MD">
          <label>👑 Owner Name</label>
          <input id="sOwnerName" placeholder="Abdul MD">
          <label>📝 Bot Description</label>
          <textarea id="sDesc" placeholder="Bot ki description likhein..."></textarea>
          <label>💬 Bot WhatsApp Bio / About</label>
          <input id="sBio" placeholder="Bot bio / status...">
          <label>🔖 Menu Footer</label>
          <input id="sFooter" placeholder="© Abdul MD • Roman Urdu Edition">
          <label>📢 Menu Promo Line</label>
          <input id="sPromo" placeholder="Promo text...">
          <label>🎵 Menu Music URL</label>
          <input id="sMusic" placeholder="https://...mp3">
          <label class="row-chk"><input type="checkbox" id="sAudioOn"> 🎵 Menu ke sath Audio bhejein</label>
          <label class="row-chk"><input type="checkbox" id="sNsfwGlobal"> 🔞 Global NSFW ON (Owner Only Control)</label>
          <button class="btn btn-gold" id="saveBtn" onclick="saveSettings()">💾 Save & Apply Bot Settings</button>
          <div class="sub" id="saveMsg"></div>
        </div>
      </div>

      <div class="grid">
        <div class="box"><small>⏱️ Uptime</small><b>${upMin}m</b></div>
        <div class="box"><small>🔗 Paired Bots</small><b>${(mainConnected ? 1 : 0) + subbot.activeCount()}</b></div>
        <div class="box"><small>📢 Channels</small><b>${fj.channels.length}</b></div>
      </div>
      <div class="tabs">
        <button class="tab active" id="t-code" onclick="setMode('code')">🔐 Link with Code</button>
        <button class="tab" id="t-qr" onclick="setMode('qr')">📱 Scan QR Code</button>
      </div>
      <label>WhatsApp Number (Country Code ke sath, baghair +)</label>
      <input id="ph" placeholder="923001234567">
      <label>Referral Code (Optional — e.g. ABDUL-1A2B3C)</label>
      <input id="rf" placeholder="ABDUL-XXXXXX">
      <button class="btn" id="go" onclick="pair()">🔐 Official Pairing Code Hasil Karein</button>
      <div class="out" id="out">
        <div id="olbl" style="font-size:11px;color:#94a3b8;margin-bottom:4px;">AAP KA PAIRING CODE</div>
        <b id="code"></b>
        <img id="qrimg" alt="QR Code">
        <div class="sub" id="msg"></div>
      </div>
      <div class="lb"><h4>🏆 Top Valid Referrers (${c.minRefs} Valid = Premium)</h4>${topHtml}</div>
    </div><script>
    let mode='code', pollTimer=null, savedPass='';
    function toggleAdminGate(){
      const p=document.getElementById('adminGate');
      p.style.display = p.style.display==='block' ? 'none' : 'block';
    }
    async function unlockAdmin(){
      const pass=document.getElementById('adminPass').value.trim();
      const err=document.getElementById('authErr'); err.textContent='';
      try{
        const r=await fetch('/api/admin/auth',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:pass})});
        const d=await r.json();
        if(!d.ok){ err.textContent=d.error||'Ghalat password!'; return; }
        savedPass=pass;
        document.getElementById('passBox').style.display='none';
        document.getElementById('adminForm').style.display='block';
        const s=d.settings||{};
        document.getElementById('sBotName').value=s.botname||'';
        document.getElementById('sOwnerName').value=s.ownername||'';
        document.getElementById('sDesc').value=s.botdesc||'';
        document.getElementById('sBio').value=s.bio||'';
        document.getElementById('sFooter').value=s.footer||'';
        document.getElementById('sPromo').value=s.menuPromo||'';
        document.getElementById('sMusic').value=s.menuAudio||'';
        document.getElementById('sAudioOn').checked=!!s.menuWithAudio;
        document.getElementById('sNsfwGlobal').checked=!!s.nsfwGlobal;
      }catch(e){ err.textContent='Error: '+e.message; }
    }
    function fileToB64(input){
      return new Promise((res)=>{
        const f=input.files&&input.files[0]; if(!f) return res('');
        const fr=new FileReader(); fr.onload=()=>res(fr.result||''); fr.onerror=()=>res(''); fr.readAsDataURL(f);
      });
    }
    async function saveSettings(){
      const btn=document.getElementById('saveBtn'), msg=document.getElementById('saveMsg');
      btn.disabled=true; btn.textContent='⏳ Saving...'; msg.textContent='';
      const bannerBase64=await fileToB64(document.getElementById('fBanner'));
      const dpBase64=await fileToB64(document.getElementById('fDp'));
      const payload={
        password:savedPass,
        botname:document.getElementById('sBotName').value,
        ownername:document.getElementById('sOwnerName').value,
        botdesc:document.getElementById('sDesc').value,
        bio:document.getElementById('sBio').value,
        footer:document.getElementById('sFooter').value,
        menuPromo:document.getElementById('sPromo').value,
        menuAudio:document.getElementById('sMusic').value,
        menuWithAudio:document.getElementById('sAudioOn').checked,
        nsfwGlobal:document.getElementById('sNsfwGlobal').checked,
        bannerBase64, dpBase64
      };
      try{
        const r=await fetch('/api/admin/save',{method:'POST',headers:{'Content-Type':'application/json','X-Admin-Pass':savedPass},body:JSON.stringify(payload)});
        const d=await r.json();
        msg.style.color=d.ok?'#34d399':'#f87171';
        msg.textContent=d.ok?('✅ '+d.message):('❌ '+(d.error||'Save failed'));
        if(d.ok && bannerBase64){
          document.getElementById('curBanner').src='/api/banner?t='+Date.now();
          document.getElementById('fBanner').value='';
        }
        if(d.ok && dpBase64) document.getElementById('fDp').value='';
      }catch(e){ msg.style.color='#f87171'; msg.textContent='❌ '+e.message; }
      btn.disabled=false; btn.textContent='💾 Save & Apply Bot Settings';
    }
    function setMode(m){
      mode=m;
      document.getElementById('t-code').className='tab'+(m==='code'?' active':'');
      document.getElementById('t-qr').className='tab'+(m==='qr'?' active':'');
      document.getElementById('go').textContent=m==='code'?'🔐 Official Pairing Code Hasil Karein':'📱 QR Code Banayein';
    }
    async function pollStatus(target, phone){
      clearTimeout(pollTimer);
      try{
        const r=await fetch('/api/status?target='+encodeURIComponent(target)+'&phone='+encodeURIComponent(phone));
        const s=await r.json();
        const m=document.getElementById('msg'), q=document.getElementById('qrimg'), c=document.getElementById('code');
        if(s.status==='connected'){
          c.textContent='✅ CONNECTED!'; c.style.display='block'; q.style.display='none';
          m.textContent='Mubarak ho! Full Abdul MD Bot active ho gaya hai — WhatsApp par .menu bhej kar test karein!';
          return;
        }
        if(s.status==='logging_in'){
          m.textContent='🔄 Logging in... 5-10 second intezar karein, auto-connect ho raha hai!';
        } else if(mode==='qr' && s.qrDataUrl){
          q.src=s.qrDataUrl; q.style.display='block';
        }
        if(s.status!=='idle') pollTimer=setTimeout(()=>pollStatus(target, phone),2500);
      }catch{}
    }
    async function pair(){
      clearTimeout(pollTimer);
      const b=document.getElementById('go'), o=document.getElementById('out'), c=document.getElementById('code'), q=document.getElementById('qrimg'), m=document.getElementById('msg'), l=document.getElementById('olbl');
      const phone=document.getElementById('ph').value.replace(/\\D/g,'');
      b.disabled=true; b.textContent=mode==='code'?'⏳ Official pairing code ban raha hai...':'⏳ QR Code ban raha hai...';
      try{
        const r=await fetch('/api/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,phone,refCode:document.getElementById('rf').value})});
        const d=await r.json(); o.style.display='block'; c.style.display='none'; q.style.display='none';
        if(d.ok){
          const pollTarget=d.target||'sub';
          if(d.alreadyLinked){ c.textContent='✅ CONNECTED!'; c.style.display='block'; m.textContent='Bot pehle se connected hai — .menu bhej kar test karein!'; }
          else if(d.mode==='qr' && d.qrDataUrl){ l.textContent='WHATSAPP SE QR SCAN KAREIN'; q.src=d.qrDataUrl; q.style.display='block'; m.textContent='WhatsApp -> Linked Devices -> Link a Device se scan karein!'; pollStatus(pollTarget, phone); }
          else if(d.pairingCode){ l.textContent='OFFICIAL PAIRING CODE (TAP TO COPY)'; c.textContent=d.pairingCode.replace(/(.{4})(.{4})/,'$1-$2'); c.style.display='block'; m.textContent='WhatsApp -> Linked Devices -> Link with phone number mein ye code daalein!'; pollStatus(pollTarget, phone); }
        } else { l.textContent='ERROR'; c.textContent='❌'; c.style.display='block'; m.textContent=d.error||'Masla aa gaya'; }
      }catch(e){ o.style.display='block'; c.textContent='ERROR'; c.style.display='block'; m.textContent=e.message; }
      b.disabled=false; setMode(mode);
    }
    </script></body></html>`

    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(html)
  })

  server.listen(port, '0.0.0.0', () => {
    console.log(`[RAILWAY] Abdul MD Web Pairing Portal live on port ${port}`)
  })
  server.on('error', (err) => console.log('[RAILWAY] Server warning:', err.message))
}

module.exports = { startRailwayServer }

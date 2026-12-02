// cr: Abdul MD
// lib/nsfw.js — Bulletproof NSFW Image & WhatsApp-Playable GIF/MP4 Engine (Baseline H.264 + FastStart + Thumbnail)
'use strict'

const axios = require('axios')
const st = require('./jstore.js').open('nsfw_cfg', { globalEnabled: true, groups: {} })

let sharp = null
try { sharp = require('sharp') } catch {}
let ffm = null
try { ffm = require('./ffm.js') } catch {}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

function isAllowed(from, isGroup, isOwner) {
  if (isOwner) return { ok: true }
  if (!st.data.globalEnabled) return { ok: false, reason: '🔞 NSFW category abhi Owner ki taraf se band hai.' }
  if (isGroup && !st.data.groups[from]) return { ok: false, reason: '🔞 Is group mein NSFW band hai.\nSirf Owner *.nsfw on* bhej kar ON kar sakte hain.' }
  return { ok: true }
}
function setGroup(jid, val) { st.data.groups[jid] = !!val; st.save(); return st.data.groups[jid] }
function setGlobal(val) { st.data.globalEnabled = !!val; st.save(); return st.data.globalEnabled }
function status(from, isGroup) { return { global: !!st.data.globalEnabled, group: isGroup ? !!st.data.groups[from] : true } }

// Strict magic-byte check: NEVER accept HTML/Cloudflare/JSON error pages!
function sniffMedia(buf) {
  if (!buf || buf.length < 16) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png'
  const h4 = buf.slice(0, 4).toString('ascii')
  if (h4 === 'GIF8') return 'gif'
  if (h4 === 'RIFF' && buf.slice(8, 12).toString('ascii') === 'WEBP') return 'webp'
  if (buf.slice(4, 8).toString('ascii') === 'ftyp') return 'mp4'
  // WebM/Matroska
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return 'webm'
  return null
}

// Transcode ANY GIF, WebM, or MP4 into a 100% WhatsApp-Playable H.264 Baseline MP4 (yuv420p + faststart + no audio)
async function toWhatsAppGifMp4(buf, kind) {
  if (!ffm || typeof ffm.run !== 'function') return null
  const inArgs = kind === 'gif' ? ['-f', 'gif'] : []
  const vf = "scale='min(480,iw)':'min(480,ih)':force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2"
  try {
    const out = await ffm.run(
      buf,
      'mp4',
      (i, o) => [
        ...inArgs,
        '-i', i,
        '-t', '12',
        '-r', '15',
        '-vf', vf,
        '-c:v', 'libx264',
        '-profile:v', 'baseline',
        '-level', '3.1',
        '-pix_fmt', 'yuv420p',
        '-preset', 'ultrafast',
        '-crf', '27',
        '-movflags', '+faststart',
        '-an',
        o
      ],
      55000
    )
    if (out && out.length > 4000 && sniffMedia(out) === 'mp4') return out
  } catch (e) {
    console.log('[NSFW] toWhatsAppGifMp4 error:', e.message)
  }
  return null
}

// Extract a clean JPEG thumbnail for video/GIF messages so Android WhatsApp renders & plays them smoothly
async function makeVideoThumb(buf, kind) {
  try {
    if (kind === 'gif' && sharp) {
      const t = await sharp(buf, { animated: false }).resize(240, 240, { fit: 'inside' }).jpeg({ quality: 70 }).toBuffer()
      if (t && t.length > 300) return t
    }
    if (ffm && typeof ffm.run === 'function') {
      const jpg = await ffm.run(
        buf,
        'jpg',
        (i, o) => ['-i', i, '-vframes', '1', '-vf', "scale='min(240,iw)':-1", '-q:v', '6', o],
        15000
      )
      if (jpg && jpg.length > 300) return jpg
    }
  } catch {}
  return undefined
}

// Normalize any valid static image buffer into a clean WhatsApp baseline JPEG via sharp
async function toCleanJpeg(buf) {
  if (sharp) {
    try {
      const out = await sharp(buf, { animated: false })
        .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 86 })
        .toBuffer()
      if (out && out.length > 1000) return out
    } catch {}
  }
  return buf
}

// --- Independent Keyless Cloud-Friendly NSFW Providers ---
let redgifsToken = { token: '', exp: 0 }
async function getRedgifsToken() {
  if (redgifsToken.token && Date.now() < redgifsToken.exp) return redgifsToken.token
  const r = await axios.get('https://api.redgifs.com/v2/auth/temporary', {
    headers: { 'User-Agent': UA, Origin: 'https://www.redgifs.com', Referer: 'https://www.redgifs.com/' },
    timeout: 10000
  })
  const tok = r.data?.token
  if (tok) {
    redgifsToken = { token: tok, exp: Date.now() + 20 * 60 * 1000 }
    return tok
  }
  return ''
}

async function getRedgifs(query, wantVideo = false) {
  const tok = await getRedgifsToken()
  if (!tok) return null
  const r = await axios.get(
    `https://api.redgifs.com/v2/gifs/search?search_text=${encodeURIComponent(query)}&order=trending&count=25`,
    {
      headers: {
        Authorization: `Bearer ${tok}`,
        'User-Agent': UA,
        Origin: 'https://www.redgifs.com',
        Referer: 'https://www.redgifs.com/'
      },
      timeout: 12000
    }
  )
  const gifs = (r.data?.gifs || []).filter((g) => g && g.urls)
  if (!gifs.length) return null
  const pick = gifs[Math.floor(Math.random() * gifs.length)]
  if (wantVideo) return pick.urls.sd || pick.urls.hd || null
  return pick.urls.poster || pick.urls.thumbnail || pick.urls.sd || null
}

async function getKonachan(tags = 'rating:explicit') {
  const page = Math.floor(Math.random() * 8) + 1
  const r = await axios.get(
    `https://konachan.com/post.json?limit=25&page=${page}&tags=${encodeURIComponent(tags)}`,
    { headers: { 'User-Agent': UA }, timeout: 12000 }
  )
  const list = (Array.isArray(r.data) ? r.data : []).filter((x) => x.sample_url || x.file_url)
  if (!list.length) return null
  const pick = list[Math.floor(Math.random() * list.length)]
  return pick.sample_url || pick.file_url
}

async function getYandere(tags = 'rating:explicit') {
  const page = Math.floor(Math.random() * 8) + 1
  const r = await axios.get(
    `https://yande.re/post.json?limit=25&page=${page}&tags=${encodeURIComponent(tags)}`,
    { headers: { 'User-Agent': UA }, timeout: 12000 }
  )
  const list = (Array.isArray(r.data) ? r.data : []).filter((x) => x.sample_url || x.file_url)
  if (!list.length) return null
  const pick = list[Math.floor(Math.random() * list.length)]
  return pick.sample_url || pick.file_url
}

async function getPurrbot(cat, format = 'gif') {
  const r = await axios.get(`https://purrbot.site/api/img/nsfw/${encodeURIComponent(cat)}/${format}`, {
    headers: { 'User-Agent': UA }, timeout: 10000
  })
  return r.data?.link || null
}

async function getNekosApi() {
  const r = await axios.get('https://api.nekosapi.com/v4/images/random?rating=explicit&limit=5', {
    headers: { 'User-Agent': UA }, timeout: 12000
  })
  const arr = Array.isArray(r.data) ? r.data : (r.data?.items || [])
  const pick = arr[Math.floor(Math.random() * arr.length)]
  return pick?.url || pick?.image_url || null
}

async function getWaifuPics(type) {
  const r = await axios.get(`https://api.waifu.pics/nsfw/${encodeURIComponent(type)}`, {
    headers: { 'User-Agent': UA }, timeout: 10000
  })
  return r.data?.url || null
}

async function getWaifuIm(tag, gifOnly = false) {
  const qs = `is_nsfw=true${tag ? `&included_tags=${encodeURIComponent(tag)}` : ''}${gifOnly ? '&gif=true' : ''}`
  const r = await axios.get(`https://api.waifu.im/search?${qs}`, {
    headers: { 'User-Agent': UA, 'Accept-Version': 'v6' }, timeout: 10000
  })
  return r.data?.images?.[0]?.url || null
}

async function getWaifuImGif(tag = '') {
  return getWaifuIm(tag, true)
}

async function getNekobot(type) {
  const r = await axios.get(`https://nekobot.xyz/api/image?type=${encodeURIComponent(type)}`, {
    headers: { 'User-Agent': UA }, timeout: 10000
  })
  return r.data?.message || null
}

// Download + strict magic-byte verify from an ordered list of provider functions
async function fetchMediaUrl(providers, opts = {}) {
  const preferVideo = !!opts.preferVideo
  const onlyAnimated = !!opts.onlyAnimated
  const maxBytes = 15 * 1024 * 1024 // 15MB cap
  for (const fn of providers) {
    try {
      const mediaUrl = await fn()
      if (!mediaUrl || !/^https?:\/\//i.test(mediaUrl)) continue
      const origin = new URL(mediaUrl).origin
      const headers = { 'User-Agent': UA, Referer: origin + '/' }
      if (/redgifs\.com/i.test(mediaUrl)) {
        headers.Origin = 'https://www.redgifs.com'
        headers.Referer = 'https://www.redgifs.com/'
      }
      const r = await axios.get(mediaUrl, {
        responseType: 'arraybuffer',
        headers,
        timeout: 22000,
        maxContentLength: maxBytes
      })
      const buf = Buffer.from(r.data)
      if (buf.length < 3000) continue
      const kind = sniffMedia(buf)
      if (!kind) continue
      if (onlyAnimated && kind !== 'gif' && kind !== 'mp4' && kind !== 'webm') continue
      if (!preferVideo && (kind === 'mp4' || kind === 'webm')) continue
      return { buf, kind, url: mediaUrl, contentType: String(r.headers['content-type'] || '') }
    } catch {}
  }
  return null
}

// Strictly fetch an animated GIF/MP4 first (tries multiple animated sources before ever falling back)
async function fetchAnimatedUrl(providers, fallbackStaticProviders = []) {
  const anim = await fetchMediaUrl(providers, { preferVideo: true, onlyAnimated: true })
  if (anim) return anim
  if (fallbackStaticProviders.length) {
    return fetchMediaUrl(fallbackStaticProviders, { preferVideo: false })
  }
  return null
}

// Guaranteed WhatsApp-Playable sender:
// Transcodes BOTH GIFs and MP4s to H.264 Baseline yuv420p + faststart + no audio + JPEG thumbnail!
async function sendNsfwMedia(sock, from, msg, res, caption) {
  const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
  if (res.kind === 'gif' || res.kind === 'mp4' || res.kind === 'webm') {
    const mp4 = await toWhatsAppGifMp4(res.buf, res.kind)
    if (mp4) {
      const jpegThumbnail = await makeVideoThumb(mp4, 'mp4')
      await rawSend(
        from,
        {
          video: mp4,
          gifPlayback: true,
          mimetype: 'video/mp4',
          ...(jpegThumbnail ? { jpegThumbnail } : {}),
          caption
        },
        { quoted: msg }
      )
      return true
    }
    // Fallback if ffmpeg fails on server:
    // - If original was MP4, send as normal video (NOT gifPlayback which crashes Android on non-baseline MP4s)
    if (res.kind === 'mp4') {
      await rawSend(from, { video: res.buf, mimetype: 'video/mp4', caption }, { quoted: msg })
      return true
    }
    // - If original was GIF, extract clean static JPEG frame via sharp so WhatsApp NEVER shows corrupt file error
    const jpg = await toCleanJpeg(res.buf)
    await rawSend(from, { image: jpg, mimetype: 'image/jpeg', caption }, { quoted: msg })
    return true
  }
  // jpg / png / webp -> normalize to clean JPEG via sharp so WhatsApp NEVER drops it
  const cleanJpg = await toCleanJpeg(res.buf)
  await rawSend(from, { image: cleanJpg, mimetype: 'image/jpeg', caption }, { quoted: msg })
  return true
}

module.exports = {
  isAllowed, setGroup, setGlobal, status, st,
  sniffMedia, toWhatsAppGifMp4, fetchMediaUrl, fetchAnimatedUrl, sendNsfwMedia,
  getRedgifs, getKonachan, getYandere, getPurrbot, getNekosApi,
  getWaifuPics, getWaifuIm, getWaifuImGif, getNekobot
}

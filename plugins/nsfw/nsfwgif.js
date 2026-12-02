// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')

const PURR_CATS = ['fuck', 'blowjob', 'anal', 'cum', 'pussylick', 'solo', 'yuri', 'threesome_ffm']

module.exports = {
  name: 'nsfwgif',
  command: ['nsfwgif', 'gif18'],
  category: 'nsfw',
  emoji: '🔞',
  plain: true,
  desc: '18+ Playable Animated NSFW GIF mangwayein (WhatsApp H.264 Baseline MP4)',
  usage: '[tag]',
  run: async ({ sock, from, msg, isGroup, isOwner, text, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const q = (text || '').trim().toLowerCase()
    const purrCat = PURR_CATS.includes(q) ? q : PURR_CATS[Math.floor(Math.random() * PURR_CATS.length)]
    const animProviders = [
      () => nsfw.getWaifuImGif(q && ['hentai', 'ecchi', 'milf', 'ass', 'oral', 'paizuri', 'ero'].includes(q) ? q : ''),
      () => nsfw.getPurrbot(purrCat, 'gif'),
      () => nsfw.getWaifuPics('blowjob'),
      () => nsfw.getNekobot('pgif'),
      () => nsfw.getRedgifs(q || 'sexy', true),
      () => nsfw.getPurrbot('fuck', 'gif')
    ]
    const res = await nsfw.fetchAnimatedUrl(animProviders)
    if (!res) return reply('❌ NSFW GIF servers abhi busy hain, 5 second baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, `🔞 *Abdul MD NSFW GIF*${q ? ` — ${q.toUpperCase()}` : ''}`)
  }
}

// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')

const TYPES = ['ass', 'boobs', 'thigh', 'pussy', 'anal', 'hentai', 'hneko', 'hboobs', 'hkitsune', 'hass', 'hthigh']
const KONACHAN_TAG = {
  ass: 'rating:explicit ass', hass: 'rating:explicit ass',
  boobs: 'rating:explicit breasts', hboobs: 'rating:explicit breasts',
  thigh: 'rating:explicit thighs', hthigh: 'rating:explicit thighs',
  pussy: 'rating:explicit pussy', anal: 'rating:explicit anal',
  hentai: 'rating:explicit', hneko: 'rating:explicit catgirl', hkitsune: 'rating:explicit foxgirl'
}
const REDGIFS_Q = {
  ass: 'ass', boobs: 'boobs', thigh: 'thighs', pussy: 'pussy', anal: 'anal',
  hentai: 'hentai', hneko: 'hentai', hboobs: 'hentai boobs', hkitsune: 'hentai', hass: 'hentai ass', hthigh: 'hentai thighs'
}

module.exports = {
  name: 'nsfwpack', command: ['nsfwpack', 'nsfwimg'], category: 'nsfw', emoji: '🔞', plain: true,
  desc: 'Category ke hisab se NSFW image mangwayein (ass, boobs, thigh, pussy, anal, hentai, hneko, hboobs)', usage: '<type>',
  run: async ({ sock, from, msg, isGroup, isOwner, args, prefix, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const t = (args[0] || '').toLowerCase()
    if (!t || !TYPES.includes(t)) {
      return reply(`⚠️ Sahi type chunein.\n*Available:* ${TYPES.join(', ')}\n*Example:* \`${prefix || '.'}nsfwpack boobs\``)
    }
    const isReal = ['ass', 'boobs', 'thigh', 'pussy', 'anal'].includes(t)
    const providers = isReal
      ? [
          () => nsfw.getRedgifs(REDGIFS_Q[t], false),
          () => nsfw.getNekobot(t),
          () => nsfw.getKonachan(KONACHAN_TAG[t]),
          () => nsfw.getYandere(KONACHAN_TAG[t]),
          () => nsfw.getWaifuPics('waifu')
        ]
      : [
          () => nsfw.getKonachan(KONACHAN_TAG[t]),
          () => nsfw.getYandere(KONACHAN_TAG[t]),
          () => nsfw.getNekosApi(),
          () => nsfw.getNekobot(t),
          () => nsfw.getWaifuPics('waifu')
        ]
    const res = await nsfw.fetchMediaUrl(providers)
    if (!res) return reply('❌ NSFW servers abhi busy hain, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, `🔞 *Abdul MD NSFW* — ${t.toUpperCase()}`)
  }
}

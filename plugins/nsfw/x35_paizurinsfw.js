// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')

module.exports = {
  name: "paizurinsfw",
  command: ["paizurinsfw"],
  category: 'nsfw',
  emoji: '🔞',
  plain: true,
  desc: "HD NSFW Anime Paizuri Art",
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([
      () => nsfw.getWaifuIm("paizuri", false),
      () => nsfw.getKonachan("rating:explicit paizuri"),
      () => nsfw.getYandere("rating:explicit paizuri"),
      () => nsfw.getNekosApi(),
      () => nsfw.getWaifuPics('waifu')
    ])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, "🔞 *Abdul MD NSFW* — PAIZURINSFW")
  }
}

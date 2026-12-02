// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')

module.exports = {
  name: "eronsfw",
  command: ["eronsfw"],
  category: 'nsfw',
  emoji: '🔞',
  plain: true,
  desc: "HD NSFW Anime Ero Art",
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([
      () => nsfw.getWaifuIm("ero", false),
      () => nsfw.getKonachan("rating:explicit"),
      () => nsfw.getYandere("rating:explicit"),
      () => nsfw.getNekosApi(),
      () => nsfw.getWaifuPics('waifu')
    ])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, "🔞 *Abdul MD NSFW* — ERONSFW")
  }
}

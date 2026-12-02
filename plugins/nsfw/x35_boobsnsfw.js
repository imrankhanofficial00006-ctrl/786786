// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')

module.exports = {
  name: "boobsnsfw",
  command: ["boobsnsfw"],
  category: 'nsfw',
  emoji: '🔞',
  plain: true,
  desc: "HD NSFW Anime Breasts Art",
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([
      () => nsfw.getWaifuIm("hentai", false),
      () => nsfw.getKonachan("rating:explicit breasts"),
      () => nsfw.getYandere("rating:explicit breasts"),
      () => nsfw.getNekosApi(),
      () => nsfw.getWaifuPics('waifu')
    ])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, "🔞 *Abdul MD NSFW* — BOOBSNSFW")
  }
}

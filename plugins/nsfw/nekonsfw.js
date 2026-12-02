// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')
module.exports = {
  name: 'nekonsfw', command: ["nekonsfw"], category: 'nsfw', emoji: '🔞', plain: true, desc: "Random HD NSFW Anime Neko", usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([() => nsfw.getPurrbot("neko", "img"), () => nsfw.getKonachan("rating:explicit catgirl"), () => nsfw.getYandere("rating:explicit nekomimi"), () => nsfw.getWaifuPics("neko")])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, '🔞 *Abdul MD NSFW* — NEKO')
  }
}

// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')
module.exports = {
  name: 'trapnsfw', command: ["trapnsfw"], category: 'nsfw', emoji: '🔞', plain: true, desc: "Random HD NSFW Anime Trap", usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchMediaUrl([() => nsfw.getWaifuPics("trap"), () => nsfw.getKonachan("rating:explicit trap"), () => nsfw.getYandere("rating:explicit"), () => nsfw.getNekosApi()])
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, '🔞 *Abdul MD NSFW* — TRAP')
  }
}

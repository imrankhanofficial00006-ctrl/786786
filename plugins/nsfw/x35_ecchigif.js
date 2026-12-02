// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')

module.exports = {
  name: "ecchigif",
  command: ["ecchigif"],
  category: 'nsfw',
  emoji: '🔞',
  plain: true,
  desc: "Playable NSFW Ecchi GIF",
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchAnimatedUrl(
      [
        () => nsfw.getPurrbot("yuri", 'gif'),
        () => nsfw.getWaifuImGif("ecchi"),
        () => nsfw.getWaifuPics('blowjob'),
        () => nsfw.getNekobot('pgif'),
        () => nsfw.getRedgifs("ecchi", true)
      ]
    )
    if (!res) return reply('❌ NSFW GIF servers abhi busy hain, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, "🔞 *Abdul MD NSFW GIF* — ECCHIGIF")
  }
}

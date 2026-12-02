// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')

module.exports = {
  name: "analgif",
  command: ["analgif"],
  category: 'nsfw',
  emoji: '🔞',
  plain: true,
  desc: "Playable NSFW Anal GIF",
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchAnimatedUrl(
      [
        () => nsfw.getPurrbot("anal", 'gif'),
        () => nsfw.getWaifuImGif("ass"),
        () => nsfw.getWaifuPics('blowjob'),
        () => nsfw.getNekobot('pgif'),
        () => nsfw.getRedgifs("ass", true)
      ]
    )
    if (!res) return reply('❌ NSFW GIF servers abhi busy hain, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, "🔞 *Abdul MD NSFW GIF* — ANALGIF")
  }
}

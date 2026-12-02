// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')

module.exports = {
  name: "hentaigif",
  command: ["hentaigif"],
  category: 'nsfw',
  emoji: '🔞',
  plain: true,
  desc: "Playable NSFW Hentai GIF",
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchAnimatedUrl(
      [
        () => nsfw.getPurrbot("fuck", 'gif'),
        () => nsfw.getWaifuImGif("hentai"),
        () => nsfw.getWaifuPics('blowjob'),
        () => nsfw.getNekobot('pgif'),
        () => nsfw.getRedgifs("hentai", true)
      ]
    )
    if (!res) return reply('❌ NSFW GIF servers abhi busy hain, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, "🔞 *Abdul MD NSFW GIF* — HENTAIGIF")
  }
}

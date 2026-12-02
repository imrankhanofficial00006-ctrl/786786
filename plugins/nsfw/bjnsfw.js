// cr: Abdul MD
'use strict'
const nsfw = require('../../lib/nsfw.js')

module.exports = {
  name: 'bjnsfw',
  command: ['bjnsfw'],
  category: 'nsfw',
  emoji: '🔞',
  plain: true,
  desc: 'Random Playable NSFW Anime Oral GIF / Art',
  usage: '',
  run: async ({ sock, from, msg, isGroup, isOwner, reply }) => {
    const chk = nsfw.isAllowed(from, isGroup, isOwner)
    if (!chk.ok) return reply(chk.reason)
    const res = await nsfw.fetchAnimatedUrl(
      [
        () => nsfw.getPurrbot('blowjob', 'gif'),
        () => nsfw.getWaifuPics('blowjob'),
        () => nsfw.getWaifuImGif('oral')
      ],
      [
        () => nsfw.getWaifuIm('oral', false),
        () => nsfw.getKonachan('rating:explicit fellatio')
      ]
    )
    if (!res) return reply('❌ NSFW server abhi busy hai, thori der baad dobara try karein.')
    await nsfw.sendNsfwMedia(sock, from, msg, res, '🔞 *Abdul MD NSFW* — ORAL GIF')
  }
}

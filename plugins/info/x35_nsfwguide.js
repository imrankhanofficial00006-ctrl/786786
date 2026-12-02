// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "nsfwguide",
  command: ["nsfwguide"],
  category: "info",
  emoji: "🔞",
  desc: "NSFW 18+ Controls Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🔞 *NSFW 18+ CONTROLS GUIDE*", ["Owner-only controls: .nsfw on/off, .nsfw globalon/globaloff", "Commands: .nsfwmenu, .nsfwgif, .hentaigif, .nsfwpack, .waifuim"], 'ℹ️ Abdul MD Info'))
  }
}

// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "autoviewguide",
  command: ["autoviewguide"],
  category: "info",
  emoji: "👁️",
  desc: "AutoView Guide (Owner Only)",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("👁️ *AUTOVIEW GUIDE (OWNER ONLY)*", ["Owner .autoview on likhein -> Har aane wala View-Once khud (You) personal chat mein upload hoga!"], 'ℹ️ Abdul MD Info'))
  }
}

// cr: Abdul MD
// NSFW ON/OFF Toggle Command — STRICTLY OWNER ONLY (923114257759)
'use strict'
const nsfw = require('../../lib/nsfw.js')

module.exports = {
  name: 'nsfwmode',
  command: ['nsfw', 'nsfwmode', 'nsfwon', 'nsfwoff'],
  category: 'nsfw',
  emoji: '🔞',
  owner: true,
  desc: 'Sirf Owner (923114257759) ke liye Group ya poore bot mein NSFW 18+ ON/OFF karein',
  usage: '<on|off|globalon|globaloff>',
  run: async ({ from, isGroup, isOwner, command, args, prefix, reply }) => {
    if (!isOwner) {
      return reply('🔒 Ye command sirf *Owner* ke liye hai.')
    }
    const p = prefix || '.'
    let sub = (args[0] || '').toLowerCase()
    if (command === 'nsfwon') sub = 'on'
    if (command === 'nsfwoff') sub = 'off'

    const st = nsfw.status(from, isGroup)

    if (!sub) {
      return reply([
        '╭───「 🔞 *ABDUL MD — NSFW CONTROL (OWNER ONLY)* 」───╮',
        `│ ▸ *Global NSFW* : ${st.global ? '✅ ON' : '❌ OFF'}`,
        `│ ▸ *Group NSFW*  : ${isGroup ? (st.group ? '✅ ON' : '❌ OFF') : '✅ Private Chat'}`,
        '├─────────────────────────────────────────────────┤',
        `│ • *${p}nsfw on* / *${p}nsfwon* — Group mein ON (Owner)`,
        `│ • *${p}nsfw off* / *${p}nsfwoff* — Group mein OFF (Owner)`,
        `│ • *${p}nsfw globalon* / *globaloff* — Global ON/OFF`,
        `│ • *${p}nsfwmenu* — Tamam NSFW commands`,
        '╰─────────────────────────────────────────────────╯'
      ].join('\n'))
    }

    if (sub === 'globalon' || sub === 'globaloff') {
      const v = nsfw.setGlobal(sub === 'globalon')
      return reply(`✅ Global NSFW ab *${v ? 'ON 🔞' : 'OFF 🔒'}* kar diya gaya hai.`)
    }

    if (!isGroup) {
      if (sub === 'on' || sub === 'off') {
        const v = nsfw.setGlobal(sub === 'on')
        return reply(`✅ Global NSFW ab *${v ? 'ON 🔞' : 'OFF 🔒'}* kar diya gaya hai.`)
      }
      return reply(`Sahi option likhein: *${p}nsfw on* ya *${p}nsfw off*`)
    }

    if (sub === 'on' || sub === 'off') {
      const v = nsfw.setGroup(from, sub === 'on')
      return reply(`✅ Is group mein NSFW 18+ ab *${v ? 'ON 🔞' : 'OFF 🔒'}* kar diya gaya hai.`)
    }

    return reply(`Sahi option likhein: *${p}nsfw on*, *${p}nsfw off*, *${p}nsfw globalon*, ya *${p}nsfw globaloff*`)
  }
}

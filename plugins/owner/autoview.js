// cr: Abdul MD
'use strict'
const av = require('../../lib/autoview.js')

module.exports = {
  name: 'autoview',
  command: ['autoview', 'autovv', 'autoonce'],
  category: 'owner',
  emoji: '👁️',
  owner: true,
  plain: true,
  desc: 'AutoView ON/OFF karein — har View-Once seedha aap ke (You) personal chat mein upload hoga',
  usage: '<on|off>',
  run: async ({ args, prefix, reply, isOwner }) => {
    if (!isOwner) return reply('🔒 Ye command sirf *Owner* ke liye hai.')
    const p = prefix || '.'
    const sub = (args[0] || '').toLowerCase()
    if (!sub) {
      return reply([
        '╭───「 👁️ *ABDUL MD — AUTOVIEW* 」───╮',
        `│ ▸ *Status:* ${av.isEnabled() ? '✅ ON' : '❌ OFF'}`,
        '│ ▸ *Destination:* 👤 (You) Personal Chat',
        '├────────────────────────────────────┤',
        `│ • *${p}autoview on* — Har View-Once seedha (You) chat mein upload hoga`,
        `│ • *${p}autoview off* — AutoView band karein`,
        '╰────────────────────────────────────╯'
      ].join('\n'))
    }
    if (sub === 'on' || sub === 'off') {
      const v = av.setEnabled(sub === 'on')
      return reply(`✅ *AutoView* ab *${v ? 'ON 👁️' : 'OFF 🔒'}* kar diya gaya hai.\n${v ? '_Har aane wala View-Once seedha aap ke (You) personal chat mein upload hoga (open chat mein nahi)._' : ''}`)
    }
    return reply(`Sahi option likhein: *${p}autoview on* ya *${p}autoview off*`)
  }
}

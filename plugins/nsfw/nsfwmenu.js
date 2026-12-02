// cr: Abdul MD
// Updated NSFW Category Menu (Playable H.264 GIFs + HD Art + Owner-Only Controls)
'use strict'

module.exports = {
  name: 'nsfwmenu',
  command: ['nsfwmenu', 'menu18', 'adultmenu'],
  category: 'nsfw',
  emoji: '🔞',
  desc: 'Abdul MD ke tamam NSFW 18+ commands ki list dekhein',
  usage: '',
  run: async ({ prefix, reply }) => {
    const p = prefix || '.'
    return reply([
      '╭───「 🔞 *ABDUL MD — NSFW 18+ MENU* 」───╮',
      '│ *⚙️ CONTROL (OWNER ONLY):*',
      `│ • *${p}nsfw on/off* — Group NSFW ON/OFF`,
      `│ • *${p}nsfw globalon/globaloff* — Global ON/OFF`,
      '│',
      '│ *🎞️ PLAYABLE NSFW GIFS (H.264 FIXED):*',
      `│ • *${p}nsfwgif [tag]* — Playable 18+ Animated GIF`,
      `│ • *${p}hentaigif* / *${p}ecchigif* / *${p}analgif*`,
      `│ • *${p}yurigif* / *${p}sologif* / *${p}cumgif* / *${p}pussylickgif*`,
      `│ • *${p}bjnsfw* — Playable Oral GIF`,
      '│',
      '│ *🎨 HD ANIME & REAL NSFW ART:*',
      `│ • *${p}waifunsfw* / *${p}nekonsfw* / *${p}trapnsfw* / *${p}nsfw4k*`,
      `│ • *${p}milfnsfw* / *${p}ecchinsfw* / *${p}eronsfw* / *${p}paizurinsfw*`,
      `│ • *${p}oralnsfw* / *${p}kitsunensfw* / *${p}thighnsfw* / *${p}boobsnsfw*`,
      `│ • *${p}waifuim [tag]* / *${p}nsfwpack <type>*`,
      '│',
      '│ *🔥 18+ SPICY GAMES & STORIES:*',
      `│ • *${p}nsfwtruth* / *${p}nsfwdare* / *${p}nsfwwyr* / *${p}nsfwstory*`,
      '╰─────────────────────────────────────────╯'
    ].join('\n'))
  }
}

// cr: haimiya md saca
/**
 * © Kureza MD — Haimiya MD V1
 * .setvvcmd — ganti/tambah nama perintah pembuka view-once (diadaptasi dari Haimiya MD)
 */
const vvstore = require('../../lib/vvstore.cjs')

let handler = async (m, { isCreator, Reply, args, prefix }) => {
    if (!isCreator) return Reply(global.mess.owner)
    const raw = (args[0] || '').toLowerCase().replace(/^[.!#/]/, '')
    const cur = vvstore.vvName()
    if (!raw) {
        return Reply(
            `*VIEW-ONCE COMMAND*\n\nPerintah bawaan: ${vvstore.BUILTIN.map(c => '.' + c).join(' ')}\n` +
            `Nama tambahan: ${cur ? '.' + cur : '(belum ada)'}\n\n` +
            `Ubah: ${prefix}setvvcmd <nama>\nHapus: ${prefix}setvvcmd reset\n\n` +
            `Contoh: ${prefix}setvvcmd save → lalu reply view-once dengan ${prefix}save`
        )
    }
    if (raw === 'reset' || raw === 'default') {
        vvstore.setVvName('')
        return Reply('✅ Nama tambahan dihapus. Perintah bawaan tetap jalan; nama lama berhenti dikenali setelah bot restart.')
    }
    if (!/^[a-z0-9]{2,20}$/.test(raw)) return Reply('❌ Nama harus 2-20 karakter huruf/angka, tanpa spasi.')
    if (vvstore.BUILTIN.includes(raw)) return Reply(`ℹ️ .${raw} sudah termasuk perintah bawaan.`)

    let live = null
    try { live = require('../../kurezamd.js').validCommands } catch {}
    if (Array.isArray(live) && live.includes(raw) && raw !== cur) {
        return Reply(`❌ .${raw} sudah dipakai fitur lain. Pilih nama lain.`)
    }
    vvstore.setVvName(raw)
    if (Array.isArray(live) && !live.includes(raw)) live.push(raw) // langsung aktif tanpa restart
    return Reply(`✅ Perintah view-once tambahan: *.${raw}*\nReply pesan sekali-lihat dengan .${raw}`)
}

handler.command = ['setvvcmd', 'setvv', 'vvcommand']
handler.help = ['setvvcmd <nama>']
handler.tags = ['owner']

module.exports = handler

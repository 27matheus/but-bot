const { default: makeWASocket, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const pino = require('pino');

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ auth: state, logger: pino({ level: 'silent' }) });
  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('connection.update', (u) => {
    if (u.qr) console.log('QR:', u.qr);
    if (u.connection === 'open') console.log('CONECTADO!');
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || '';
    const jid = m.key.remoteJid;
    const low = text.toLowerCase();

    let reply = null;
    if (low.includes('oi') || low.includes('opa') || low.includes('ola')) reply = 'Fala, sou o But! Manda "menu" pra ver o que eu faço.';
    if (low.includes('menu')) reply = 'MENU DO BUT:\n\n1 - figurinha\n2 - piada\n3 - status\n\nManda o nome que eu respondo.';
    if (low.includes('piada')) reply = 'Por que o computador foi ao médico? Porque tava com vírus! 😂';
    if (low.includes('figurinha')) reply = 'Manda a foto com a legenda "figurinha" que eu transformo pra você!';
    if (low.includes('status')) reply = 'Tô online e pronto pra trabalhar! ✅';

    if (reply) await sock.sendMessage(jid, { text: reply });
  });
}
start();

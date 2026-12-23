// Pedido 171: envio mínimo por SMTP com TLS direto (porta 465), sem dependências. Ex.: Gmail com "senha de app".
import { connect } from 'node:tls';

export function sendMail({ host, port, user, pass, from }, to, subject, text) {
  return new Promise((resolve, reject) => {
    const sock = connect({ host, port, servername: host });
    const enc = (s) => Buffer.from(s).toString('base64');
    const steps = [
      [null, 220],
      ['EHLO truco-paulista', 250],
      ['AUTH LOGIN', 334],
      [enc(user), 334],
      [enc(pass), 235],
      [`MAIL FROM:<${from}>`, 250],
      [`RCPT TO:<${to}>`, 250],
      ['DATA', 354],
      [
        [
          `From: Truco Paulista <${from}>`,
          `To: <${to}>`,
          `Subject: =?UTF-8?B?${enc(subject)}?=`,
          'MIME-Version: 1.0',
          'Content-Type: text/plain; charset=UTF-8',
          'Content-Transfer-Encoding: base64',
          '',
          enc(text).replace(/.{76}/g, '$&\r\n'),
          '.',
        ].join('\r\n'),
        250,
      ],
      ['QUIT', 221],
    ];
    let i = 0;
    let buf = '';
    const timer = setTimeout(() => { sock.destroy(); reject(new Error('smtp: tempo esgotado')); }, 30000);
    const next = () => {
      i++;
      if (i >= steps.length) { clearTimeout(timer); sock.end(); resolve(); return; }
      sock.write(`${steps[i][0]}\r\n`);
    };
    sock.on('data', (d) => {
      buf += d.toString();
      // resposta completa: última linha "NNN texto"
      const lines = buf.split('\r\n').filter(Boolean);
      const last = lines[lines.length - 1];
      if (!last || !/^\d{3} /.test(last) || !buf.endsWith('\r\n')) return;
      buf = '';
      const code = Number(last.slice(0, 3));
      if (code !== steps[i][1]) { clearTimeout(timer); sock.destroy(); reject(new Error(`smtp: ${last.slice(0, 120)}`)); return; }
      next();
    });
    sock.on('error', (e) => { clearTimeout(timer); reject(e); });
  });
}

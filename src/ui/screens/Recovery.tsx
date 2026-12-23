import { Copy, Key, ShieldCheck } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { connectOnline } from '../../online/db';
import { connectSocial, type SocialDb } from '../../social/socialDb';
import { getSession } from '../../state/cloud';
import { issueCode, linkFromHash, newKey, recoveryConfig, recoveryState, sendRequest, STATUS_TEXT, type RecState, type ReqDb, type ReqStatus } from '../../state/recovery';
import { Modal } from '../common';

/** Pedido 171: recuperação de conta (código, "Esqueci minha senha", e-mail opcional, ferramenta do souza). */
export const WARNING =
  'Guarde este código. Não compartilhe com ninguém: quem tiver o código pode trocar sua senha. Não nos responsabilizamos por códigos compartilhados. Sem ele não é possível recuperar a conta.';
export const SESSION_EVENT = 'truco:conta';

const anonDb = async (): Promise<ReqDb> => {
  const d = await connectOnline();
  return { uid: d.uid, get: (p) => d.get(p), write: (p, v) => d.set(p, v), on: (p, cb) => d.on(p, cb) };
};
const socialReq = (d: SocialDb): ReqDb => ({ uid: d.uid, get: (p) => d.get(p), write: (p, v) => d.update({ [p]: v }), on: (p, cb) => d.on(p, cb) });

export function CodeModal({ code, first, onClose }: { code: string; first?: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(code).then(() => setCopied(true), () => undefined);
  };
  return (
    <Modal className="rec-modal">
      <h3><ShieldCheck size={22} weight="duotone" /> Código de recuperação</h3>
      {first && <p className="small muted">Sua conta agora tem um código para recuperar a senha. Ele aparece só desta vez.</p>}
      <div className="rec-code tabnum" aria-label="Código de recuperação">{code}</div>
      <p className="rec-warn">{WARNING}</p>
      <div className="modal-actions wrap">
        <button className="btn secondary" onClick={copy}><Copy size={16} /> {copied ? 'Copiado!' : 'Copiar'}</button>
        <button className="btn gold" onClick={onClose}>Já guardei</button>
      </div>
    </Modal>
  );
}

/** Tela "Esqueci minha senha" (usuário + código) ou troca pelo link do e-mail. */
export function ForgotPanel({ onBack, link }: { onBack: () => void; link?: { user: string; token: string } }) {
  const [user, setUser] = useState(link?.user ?? '');
  const [code, setCode] = useState('');
  const [p1, setP1] = useState('');
  const [p2, setP2] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [mailOn, setMailOn] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => {
    void anonDb().then(recoveryConfig).then((c) => setMailOn(!!c.email), () => undefined);
    return () => stop.current?.();
  }, []);
  const go = async (t: 'code' | 'email' | 'link') => {
    setErr('');
    if (t !== 'email' && p1.length < 4) return setErr('Senha nova: pelo menos 4 caracteres.');
    if (t !== 'email' && p1 !== p2) return setErr('As duas senhas não são iguais.');
    setBusy(true);
    try {
      const db = await anonDb();
      const secret: Record<string, string> | null = t === "code" ? { code, key: await newKey(user, p1) } : t === "link" ? { token: link!.token, key: await newKey(user, p1) } : null;
      stop.current?.();
      stop.current = await sendRequest(db, t, user, secret, (st: ReqStatus) => {
        setBusy(false);
        setMsg('');
        if (st === 'ok' || st === 'enviado') setMsg(STATUS_TEXT[st]);
        else setErr(STATUS_TEXT[st]);
      });
      setMsg(t === 'email' ? 'Pedido recebido. Se a conta tiver um e-mail confirmado, o link chega em alguns minutos.' : 'Pedido recebido, sua senha será trocada em instantes (pode levar alguns minutos).');
    } catch (e) {
      setBusy(false);
      setErr(e instanceof Error ? e.message : 'Sem conexão. Tente de novo.');
    }
  };
  return (
    <div className="account-panel">
      <h3><Key size={22} weight="duotone" /> {link ? 'Trocar a senha' : 'Esqueci minha senha'}</h3>
      <input className="acc-input" placeholder="Usuário" value={user} disabled={!!link} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" onChange={(e) => setUser(e.target.value)} />
      {!link && <input className="acc-input" placeholder="Código de recuperação" value={code} autoCapitalize="characters" autoCorrect="off" spellCheck={false} onChange={(e) => setCode(e.target.value)} />}
      <input className="acc-input" placeholder="Senha nova" type="password" autoComplete="new-password" value={p1} onChange={(e) => setP1(e.target.value)} />
      <input className="acc-input" placeholder="Repita a senha nova" type="password" autoComplete="new-password" value={p2} onChange={(e) => setP2(e.target.value)} />
      {err && <p className="redeem-error">{err}</p>}
      {msg && <p className="rec-ok">{msg}</p>}
      <div className="modal-actions wrap">
        <button className="btn gold" disabled={busy || !user || (!link && !code) || !p1} onClick={() => void go(link ? 'link' : 'code')}>{busy ? 'Aguarde…' : 'Trocar senha'}</button>
        <button className="btn link" onClick={onBack}>Voltar</button>
      </div>
      {!link && mailOn && (
        <button className="btn link small" disabled={busy || !user} onClick={() => void go('email')}>Sem o código? Receber link no e-mail cadastrado</button>
      )}
    </div>
  );
}

/** Ao abrir o jogo / entrar: aviso único com o código (contas sem código) ou oferta de código novo (o anterior foi usado).
 *  Também trata os links do e-mail (#confirmar-email=… / #redefinir=…). */
export function RecoveryWatcher({ flash }: { flash: (t: string) => void }) {
  const [show, setShow] = useState<{ code: string; first: boolean } | null>(null);
  const [offer, setOffer] = useState(false);
  const [link, setLink] = useState<{ user: string; token: string } | null>(null);
  const check = () => {
    if (!getSession()) return;
    void connectSocial()
      .then(async (db) => {
        if (!db || !getSession()) return;
        const st = await recoveryState(db);
        if (st === 'none') setShow({ code: await issueCode(db), first: true });
        else if (st === 'used') setOffer(true);
      })
      .catch(() => undefined);
  };
  useEffect(() => {
    const l = linkFromHash(location.hash);
    if (l) {
      history.replaceState(null, '', location.pathname + location.search);
      if (l.kind === 'reset') setLink({ user: l.user, token: l.token });
      else
        void anonDb()
          .then((d) => d.write(`emailConfirm/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`, { v: l.v }))
          .then(() => flash('E-mail recebido: a confirmação entra em alguns minutos.'), () => flash('Não deu para confirmar agora. Abra o link de novo.'));
    }
    check();
    window.addEventListener(SESSION_EVENT, check);
    return () => window.removeEventListener(SESSION_EVENT, check);
  }, []);
  if (link)
    return (
      <Modal className="rec-modal" onClose={() => setLink(null)}>
        <ForgotPanel link={link} onBack={() => setLink(null)} />
      </Modal>
    );
  if (show) return <CodeModal code={show.code} first={show.first} onClose={() => setShow(null)} />;
  if (offer)
    return (
      <Modal className="rec-modal" onClose={() => setOffer(false)}>
        <h3><ShieldCheck size={22} weight="duotone" /> Código de recuperação usado</h3>
        <p className="small">Você usou o seu código de recuperação, e ele deixou de valer. Gere um novo para continuar protegido.</p>
        <div className="modal-actions wrap">
          <button
            className="btn gold"
            onClick={() => {
              setOffer(false);
              void connectSocial().then(async (db) => db && setShow({ code: await issueCode(db), first: false }), () => flash('Sem conexão. Tente de novo nos Ajustes.'));
            }}
          >
            Gerar código novo
          </button>
          <button className="btn link" onClick={() => setOffer(false)}>Agora não</button>
        </div>
      </Modal>
    );
  return null;
}

/** Ajustes (logado): estado do código e e-mail opcional. */
export function RecoverySettings({ flash }: { flash: (t: string) => void }) {
  const [db, setDb] = useState<SocialDb | null>(null);
  const [st, setSt] = useState<RecState | null>(null);
  const [mail, setMail] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [mailOn, setMailOn] = useState(false);
  const [input, setInput] = useState('');
  const [show, setShow] = useState<string | null>(null);
  const load = () =>
    void connectSocial().then(async (d) => {
      if (!d) return;
      setDb(d);
      setSt(await recoveryState(d));
      setMail(((await d.get(`recoveryEmail/${d.uid}`)) as { email?: string } | null)?.email ?? null);
      setPending(((await d.get(`emailPending/${d.uid}`).catch(() => null)) as { email?: string } | null)?.email ?? null);
      setMailOn(!!((await d.get('config/recovery')) as { email?: boolean } | null)?.email);
    }, () => undefined);
  useEffect(load, []);
  if (!db || !st) return null;
  return (
    <div className="rec-settings">
      <div className="acc-line">
        <ShieldCheck size={20} weight="duotone" />
        <span className="acc-who">
          <b>Código de recuperação</b>
          <small>{st === 'active' ? 'Guardado (só você tem)' : st === 'used' ? 'Usado: gere um novo' : 'Ainda não gerado'}</small>
        </span>
        {st !== 'active' && (
          <button className="btn small secondary" onClick={() => void issueCode(db).then((c) => { setShow(c); setSt('active'); }, () => flash('Sem conexão. Tente de novo.'))}>
            Gerar
          </button>
        )}
      </div>
      {mailOn && (
        <div className="rec-mail">
          <small className="muted">E-mail de recuperação (opcional)</small>
          {mail ? (
            <div className="acc-line">
              <span className="acc-who"><b>{mail}</b><small>Confirmado</small></span>
              <button className="btn small link" onClick={() => void db.update({ [`recoveryEmail/${db.uid}`]: null }).then(() => setMail(null))}>Remover</button>
            </div>
          ) : (
            <>
              {pending && <small className="muted">Confirme pelo link enviado para {pending}.</small>}
              <div className="acc-line">
                <input className="acc-input" type="email" placeholder="seu@email.com" value={input} autoCapitalize="none" onChange={(e) => setInput(e.target.value)} />
                <button
                  className="btn small secondary"
                  disabled={!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(input.trim())}
                  onClick={() =>
                    void db.update({ [`emailReq/${db.uid}`]: { email: input.trim(), at: Date.now() } }).then(
                      () => { setPending(input.trim()); setInput(''); flash('Enviamos um link de confirmação (chega em alguns minutos).'); },
                      () => flash('Sem conexão. Tente de novo.'),
                    )
                  }
                >
                  Confirmar
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {show && <CodeModal code={show} onClose={() => setShow(null)} />}
    </div>
  );
}

/** Painel do Desenvolvedor: redefinir a senha de uma conta (só a conta souza; o servidor confere de novo). */
export function AdminReset() {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    setMsg('');
    try {
      const db = await connectSocial();
      if (!db) throw new Error('Sem conta conectada.');
      await sendRequest(socialReq(db), 'admin', user, { key: await newKey(user, pass) }, (st) => {
        setBusy(false);
        setMsg(st === 'ok' ? `Senha de ${user.trim().toLowerCase()} redefinida.` : STATUS_TEXT[st]);
      });
      setMsg('Pedido enviado: troca em alguns minutos.');
    } catch (e) {
      setBusy(false);
      setMsg(e instanceof Error ? e.message : 'Não deu certo.');
    }
  };
  return (
    <>
      <h4 className="dev-h">Redefinir senha de uma conta</h4>
      <input className="acc-input" placeholder="Usuário" value={user} autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(e) => setUser(e.target.value)} />
      <input className="acc-input" placeholder="Senha nova" type="password" autoComplete="new-password" value={pass} onChange={(e) => setPass(e.target.value)} />
      <button className="btn small secondary" disabled={busy || !user || pass.length < 4} onClick={() => void go()}>{busy ? 'Aguarde…' : 'Redefinir'}</button>
      {msg && <p className="small muted">{msg}</p>}
    </>
  );
}

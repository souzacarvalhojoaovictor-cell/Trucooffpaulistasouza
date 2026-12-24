/** Pedido 74: ativação, ranking Global e pedidos Pendentes (Firebase). */
import { useEffect, useState } from 'react';
import { markLoginLost, verifyPassword } from '../../state/cloud';
import { rankedState, rankLabel, divisionOf } from '../../state/ranked';
import type { SaveData } from '../../state/store';
import type { PublicSummary } from '../../state/friends';
import { accept, cancel, friendsRanking, myPosition, profileOf, received, refuse, register, sendRequest, sent, topRanking, type Pending, type RankRowG, type SendResult } from '../../social/social';
import { connectSocial, socialSignIn, type SocialDb } from '../../social/socialDb';
import { Avatar, Modal, TitleBadge } from '../common';
import { ProfileShowcase } from '../ProfileShowcase';

/** Conexão social deste aparelho: undefined = carregando, null = ainda não ativou. */
export function useSocial(): [SocialDb | null | undefined, (db: SocialDb) => void] {
  const [db, setDb] = useState<SocialDb | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    void connectSocial().then((d) => alive && setDb(d));
    return () => {
      alive = false;
    };
  }, []);
  return [db, setDb];
}

export const SEND_MSG: Record<SendResult, string> = {
  sent: 'Pedido de amizade enviado',
  friends: 'Vocês agora são amigos!',
  self: 'Esse é você',
  notfound: 'Usuário não encontrado',
  already: 'Você já mandou pedido para essa pessoa',
  isFriend: 'Já é seu amigo',
};

export function ActivateSocial({ username, onDone }: { username: string; onDone: (db: SocialDb) => void }) {
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async () => {
    setBusy(true);
    setErr('');
    try {
      markLoginLost(); // pedido 199: a próxima junção fica com o maior de cada lado
      if (!(await verifyPassword(username, pass))) throw new Error('Senha incorreta.');
      const db = await socialSignIn(username, pass, true);
      await register(db, username);
      onDone(db);
    } catch (e) {
      setErr(e instanceof Error && e.message === 'Senha incorreta.' ? e.message : 'Não deu para ativar agora. Tente de novo.');
    }
    setBusy(false);
  };
  return (
    <div className="soc-activate">
      <b>Reconecte sua conta neste aparelho</b>
      <small className="muted">Para ver amigos, duelos, pedidos e o ranking global, confirme a senha da sua conta. Nada é apagado.</small>
      <div className="fr-add">
        <input className="acc-input" type="password" placeholder="Senha" value={pass} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && go()} />
        <button className="btn primary" disabled={busy || !pass} onClick={go}>
          Ativar
        </button>
      </div>
      {err && <small className="soc-err">{err}</small>}
    </div>
  );
}

function RankLine({ r, pos, me, onOpen }: { r: RankRowG; pos: number; me?: boolean; onOpen?: () => void }) {
  const d = divisionOf(r.pts);
  return (
    <button className={`fr-row gl-row${me ? ' me' : ''}${pos <= 3 ? ` podium p${pos}` : ''}`} onClick={onOpen} disabled={!onOpen}>
      <span className={`fr-pos p${pos}`}>{pos}</span>
      <Avatar id={r.avatar || 'av01'} frame={r.frame || undefined} size={40} />
      <span className="fr-name">
        <b>{r.name}</b>
        {r.title && r.title !== 'title:nenhum' && <span className="fr-title"><TitleBadge id={r.title} small /></span>}
        <small style={{ color: d.color }}>{rankLabel(r.pts)}</small>
      </span>
      <span className="fr-val">{r.pts} PR</span>
    </button>
  );
}

export function GlobalTab({ db, save, update, meName, flash, onFriend, friendsOnly = false }: { db: SocialDb; save: SaveData; update?: (fn: (s: SaveData) => SaveData) => void; meName: string; flash: (t: string) => void; onFriend: (name: string) => void; friendsOnly?: boolean }) {
  const [top, setTop] = useState<RankRowG[] | null>(null);
  const [mine, setMine] = useState<{ pos: number; row: RankRowG } | null>(null);
  const [err, setErr] = useState(false);
  const [open, setOpen] = useState<{ row: RankRowG; p: PublicSummary | null } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let alive = true;
    (friendsOnly ? friendsRanking(db) : topRanking(db, 100))
      .then(async (t) => {
        if (!alive) return;
        setTop(t);
        if (friendsOnly) {
          const i = t.findIndex((r) => r.uid === db.uid);
          setMine(i >= 0 ? { pos: i + 1, row: t[i] } : null);
          return;
        }
        const m = await myPosition(db, t);
        if (alive) setMine(m);
      })
      .catch(() => alive && setErr(true));
    return () => {
      alive = false;
    };
  }, [db, friendsOnly]);
  const send = async (name: string) => {
    setBusy(true);
    try {
      const r = await sendRequest(db, meName, name);
      flash(SEND_MSG[r]);
      if (r === 'friends') onFriend(name);
    } catch {
      flash('Não deu para enviar agora');
    }
    setBusy(false);
  };
  if (err) return <p className="small center">Não deu para carregar o ranking agora.</p>;
  if (!top) return <p className="small muted center">Carregando…</p>;
  // a sua linha mostra o seu visual de verdade (inclusive Primeira Dama, que só você vê)
  const myRow = mine && { ...mine.row, avatar: save.profile?.avatar ?? mine.row.avatar, frame: save.equipped.frame, title: save.equipped.title };
  return (
    <div className="gl-wrap">
      {top.length === 0 && <p className="small muted center">{friendsOnly ? 'Nenhum amigo no ranking desta temporada ainda.' : 'Ninguém no ranking desta temporada ainda. Jogue uma ranqueada!'}</p>}
      <ol className="fr-list gl-list">
        {top.map((r, i) => (
          <li key={r.uid}>
            <RankLine r={r.uid === db.uid && myRow ? myRow : r} pos={i + 1} me={r.uid === db.uid} onOpen={r.uid === db.uid ? undefined : () => { setOpen({ row: r, p: null }); void profileOf(db, r.uid).then((p) => setOpen((o) => (o && o.row.uid === r.uid ? { ...o, p } : o))); }} />
          </li>
        ))}
      </ol>
      <div className="gl-me">
        {myRow ? (
          <RankLine r={myRow} pos={mine!.pos} me />
        ) : (
          <p className="gl-me-empty">
            Jogue uma partida ranqueada para entrar no ranking. Você tem <b>{rankedState(save).points} pontos de ranking</b>.
          </p>
        )}
      </div>
      {open && (
        <Modal className="fr-profile" onClose={() => setOpen(null)}>
          {open.p ? <ProfileShowcase p={open.p} viewer={update ? { save, update, flash } : undefined} /> : <RankLine r={open.row} pos={top.indexOf(open.row) + 1} />}
          <button className="btn primary" disabled={busy} onClick={() => send(open.row.name)}>
            Enviar pedido de amizade
          </button>
          <button className="btn" onClick={() => setOpen(null)}>
            Fechar
          </button>
        </Modal>
      )}
    </div>
  );
}

export function PendingTab({ db, meName, flash, onFriend }: { db: SocialDb; meName: string; flash: (t: string) => void; onFriend: (name: string) => void }) {
  const [rec, setRec] = useState<Pending[] | null>(null);
  const [snt, setSnt] = useState<Pending[] | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => {
    void received(db).then(setRec).catch(() => setRec([]));
    void sent(db).then(setSnt).catch(() => setSnt([]));
  };
  useEffect(load, [db]);
  const run = async (fn: () => Promise<void>, msg?: string) => {
    setBusy(true);
    try {
      await fn();
      if (msg) flash(msg);
    } catch {
      flash('Não deu agora. Tente de novo.');
    }
    setBusy(false);
    load();
  };
  return (
    <div className="pend-wrap">
      <h3 className="fr-h">Recebidos</h3>
      {!rec && <p className="small muted center">Carregando…</p>}
      {rec && rec.length === 0 && <p className="small muted center">Nenhum pedido recebido.</p>}
      {rec?.map((p) => (
        <div key={p.uid} className="pend-row">
          <b>@{p.name}</b>
          <button className="btn primary small" disabled={busy} onClick={() => run(async () => { await accept(db, meName, p.uid, p.name); onFriend(p.name); }, `@${p.name} agora é seu amigo`)}>
            Aceitar
          </button>
          <button className="btn small" disabled={busy} onClick={() => run(() => refuse(db, p.uid))}>
            Recusar
          </button>
        </div>
      ))}
      <h3 className="fr-h">Enviados</h3>
      {snt && snt.length === 0 && <p className="small muted center">Nenhum pedido enviado.</p>}
      {snt?.map((p) => (
        <div key={p.uid} className="pend-row">
          <b>@{p.name}</b>
          <small className="muted">esperando</small>
          <button className="btn small" disabled={busy} onClick={() => run(() => cancel(db, p.uid))}>
            Cancelar
          </button>
        </div>
      ))}
    </div>
  );
}

/** Pedido 84: ranking dentro do Ranqueado, com abas Global (top 100 + sua posição) e Amigos. */
export function RankedRanking({ save, meName, flash }: { save: SaveData; meName: string; flash: (t: string) => void }) {
  const [db, setDb] = useSocial();
  const [tab, setTab] = useState<'global' | 'amigos'>('global');
  return (
    <section className="rk-ranking">
      <h3 className="rk-ranking-title">Ranking da temporada</h3>
      <div className="tabs">
        {(['global', 'amigos'] as const).map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t === 'global' ? 'Global' : 'Amigos'}
          </button>
        ))}
      </div>
      {db === undefined ? (
        <p className="small muted center">Carregando…</p>
      ) : db === null ? (
        meName ? <ActivateSocial username={meName} onDone={setDb} /> : <p className="small muted center">Entre na sua conta (Ajustes, Conta) para ver o ranking.</p>
      ) : (
        <GlobalTab key={tab} db={db} save={save} meName={meName} flash={flash} onFriend={() => undefined} friendsOnly={tab === 'amigos'} />
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { cloudConfigured, fetchSummary, getSession, normUser } from '../../state/cloud';
import { addFriend, friendNames, METRICS, rankBy, removeFriend, summarize, type FriendMetric, type PublicSummary } from '../../state/friends';
import { localDate, type SaveData } from '../../state/store';
import { Header } from '../App';
import { Avatar, Modal, PlayerName, RankBadge } from '../common';
import { FloatingDecor } from '../design';

/** Resumos de exemplo só para conferir a tela no ambiente de desenvolvimento. */
function demoSummaries(): PublicSummary[] {
  const mk = (username: string, name: string, avatar: string, frame: string, nameFx: string, n: number[]): PublicSummary => ({
    username, name, avatar, frame, nameFx, games: n[0], wins: n[1], pct: Math.round((n[1] / n[0]) * 100), stars: n[2], collection: n[3],
    rankPoints: n[4], rankLabel: '', rankColor: '', daily: n[5] < 0 ? null : n[5], dailyBest: n[5], bestStreak: n[6], achievements: n[7],
  });
  return [
    mk('maria.s', 'Maria', 'av12', 'frame:rubi', 'name:por-do-sol', [120, 71, 48, 34, 820, 640, 9, 22]),
    mk('ze_truco', 'Zé', 'av07', 'frame:chamas', 'name:fogo', [300, 160, 60, 52, 1240, -1, 14, 31]),
    mk('lu', 'Lu', 'av26', 'frame:prata', 'name:azul', [40, 26, 21, 18, 310, 910, 6, 12]),
  ];
}
const DEMO = import.meta.env.DEV && typeof location !== 'undefined' && location.search.includes('amigosdemo');

export function FriendsScreen({ save, update, onBack, onSettings, flash }: { save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void; onSettings: () => void; flash: (t: string) => void }) {
  const ses = getSession();
  const online = DEMO || (cloudConfigured() && !!ses);
  const names = friendNames(save);
  const [list, setList] = useState<PublicSummary[] | null>(null);
  const [err, setErr] = useState('');
  const [metric, setMetric] = useState<FriendMetric>('wins');
  const [user, setUser] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<PublicSummary | null>(null);
  const meName = DEMO ? 'joana' : ses?.username ?? '';
  const key = names.join(',');

  useEffect(() => {
    if (!online) return;
    let alive = true;
    setErr('');
    const load = DEMO ? Promise.resolve(demoSummaries().filter((d) => names.includes(d.username))) : Promise.all(names.map((n) => fetchSummary(n).catch(() => null))).then((r) => r.filter((x): x is PublicSummary => !!x));
    load
      .then((r) => alive && setList(r))
      .catch(() => alive && setErr('Não deu para carregar agora. Tente de novo mais tarde.'));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, key]);

  const add = async () => {
    const u = normUser(user);
    if (!u) return;
    if (u === meName) return flash('Esse é você');
    if (names.includes(u)) return flash('Já é seu amigo');
    setBusy(true);
    try {
      const found = DEMO ? demoSummaries().find((d) => d.username === u) ?? null : await fetchSummary(u);
      if (!found) flash('Usuário não encontrado');
      else {
        update((s) => addFriend(s, u));
        setUser('');
        flash(`${found.name} agora é seu amigo`);
      }
    } catch {
      flash('Sem conexão com as contas agora');
    } finally {
      setBusy(false);
    }
  };

  if (!online)
    return (
      <div className="screen decor friends-screen">
        <FloatingDecor />
        <Header title="Amigos" onBack={onBack} />
        <div className="fr-empty">
          <p>Para ter amigos e ranking entre vocês, entre na sua conta (Ajustes, Conta).</p>
          <button className="btn primary" onClick={onSettings}>
            Ir para Ajustes
          </button>
        </div>
      </div>
    );

  const me: PublicSummary = { ...summarize(meName, save, localDate()), me: true };
  const ranked = list ? rankBy([me, ...list], metric) : null;
  const m = METRICS.find((x) => x.id === metric)!;
  return (
    <div className="screen decor friends-screen">
      <FloatingDecor />
      <Header title="Amigos" onBack={onBack} />
      <div className="fr-add">
        <input className="acc-input" placeholder="Nome de usuário do amigo" value={user} autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(e) => setUser(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn primary" disabled={busy || !user.trim()} onClick={add}>
          Adicionar
        </button>
      </div>
      <p className="small muted center">Seu usuário: <b>{meName}</b></p>
      <div className="fr-metrics">
        {METRICS.map((x) => (
          <button key={x.id} className={x.id === metric ? 'on' : ''} onClick={() => setMetric(x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      {err && <p className="small center">{err}</p>}
      {!ranked && !err && <p className="small muted center">Carregando…</p>}
      {ranked && (
        <ol className="fr-list">
          {ranked.map((p, i) => (
            <li key={p.username}>
              <button className={`fr-row${p.me ? ' me' : ''}`} onClick={() => setOpen(p)}>
                <span className={`fr-pos p${i + 1}`}>{i + 1}</span>
                <Avatar id={p.avatar} frame={p.frame} size={44} />
                <span className="fr-name">
                  <PlayerName name={p.name} fx={p.nameFx} />
                  <small>{p.me ? 'você' : `@${p.username}`}</small>
                </span>
                <span className="fr-val">{m.show(p)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      {ranked && ranked.length === 1 && <p className="small muted center">Adicione amigos pelo nome de usuário para comparar.</p>}
      {open && (
        <Modal className="fr-profile" onClose={() => setOpen(null)}>
          <Avatar id={open.avatar} frame={open.frame} size={96} />
          <h3>
            <PlayerName name={open.name} fx={open.nameFx} />
          </h3>
          <small className="muted">{open.me ? 'você' : `@${open.username}`}</small>
          <div className="fr-rank">
            <RankBadge points={open.rankPoints} size={30} showLabel />
          </div>
          <div className="fr-grid">
            <div><b>{open.wins}</b><small>vitórias</small></div>
            <div><b>{open.games ? `${open.pct}%` : '-'}</b><small>de vitória</small></div>
            <div><b>{open.bestStreak}</b><small>maior sequência</small></div>
            <div><b>{open.stars}</b><small>estrelas</small></div>
            <div><b>{open.collection}%</b><small>coleção</small></div>
            <div><b>{open.achievements}</b><small>conquistas</small></div>
            <div><b>{open.daily ?? '-'}</b><small>desafio hoje</small></div>
            <div><b>{open.dailyBest}</b><small>melhor desafio</small></div>
            <div><b>{open.games}</b><small>partidas</small></div>
          </div>
          {!open.me && (
            <button
              className="btn danger"
              onClick={() => {
                update((s) => removeFriend(s, open.username));
                setList((l) => l?.filter((x) => x.username !== open.username) ?? l);
                setOpen(null);
              }}
            >
              Remover amigo
            </button>
          )}
          <button className="btn" onClick={() => setOpen(null)}>
            Fechar
          </button>
        </Modal>
      )}
    </div>
  );
}

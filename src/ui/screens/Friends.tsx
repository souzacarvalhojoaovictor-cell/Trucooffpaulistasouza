import { logSyncError } from '../../state/syncLog';
import { APP_VERSION } from '../../version';
import { ProfileShowcase } from '../ProfileShowcase';
import { useEffect, useState } from 'react';
import { cloudConfigured, fetchSummary, getSession, listDuels, normUser, sendGift } from '../../state/cloud';
import { applySent, giftAllowance, GIFT_OPTIONS, newGift, type Gift } from '../../state/presents';
import { DUEL_COINS, duelState, headToHead, newDuel, opponentOf, settleDuels, type Duel } from '../../state/duel';
import type { ModeKey } from '../../state/store';
import { addFriend, friendNames, METRICS, rankBy, removeFriend, summarize, type FriendMetric, type PublicSummary } from '../../state/friends';
import { localDate, type SaveData } from '../../state/store';
import { Header } from '../App';
import { Avatar, Modal, PlayerName, TitleBadge } from '../common';
import { FloatingDecor } from '../design';
import { ActivateSocial, GlobalTab, PendingTab, SEND_MSG, useSocial } from './SocialTabs';
import { friendsOf, publishProfile, sendRequest, takeUnfriended, uidOf, unfriend, watchReceived } from '../../social/social';
import { socialConfigured } from '../../social/socialDb';

/** Resumos de exemplo só para conferir a tela no ambiente de desenvolvimento. */
export function demoSummaries(): PublicSummary[] {
  const mk = (username: string, name: string, avatar: string, frame: string, nameFx: string, n: number[]): PublicSummary => ({
    username, name, avatar, frame, nameFx, games: n[0], wins: n[1], pct: Math.round((n[1] / n[0]) * 100), stars: n[2], collection: n[3],
    rankPoints: n[4], rankLabel: '', rankColor: '', daily: n[5] < 0 ? null : n[5], dailyBest: n[5], bestStreak: n[6], achievements: n[7],
  });
  return [
    { ...mk('maria.s', 'Maria', 'av12', 'frame:rubi', 'name:por-do-sol', [120, 71, 48, 34, 820, 640, 9, 22]), team: 'team:gatos', kit: 'kit:classico', style: { truco: -0.05, bluff: 1.7, accept: -0.02, signals: 0.8 } },
    mk('ze_truco', 'Zé', 'av07', 'frame:chamas', 'name:fogo', [300, 160, 60, 52, 1240, -1, 14, 31]),
    mk('lu', 'Lu', 'av26', 'frame:prata', 'name:azul', [40, 26, 21, 18, 310, 910, 6, 12]),
  ];
}
function demoDuels(): Duel[] {
  const r = (score: number, won: boolean) => ({ score, won, pts: [won ? 12 : 7, won ? 7 : 12] as [number, number], at: '' });
  return [
    { id: 'd1', from: 'maria.s', to: 'joana', seed: 11, mode: '2x2', level: 'dificil', created: '2026-12-13T10:00:00Z', results: { 'maria.s': r(840, true) } },
    { id: 'd2', from: 'joana', to: 'ze_truco', seed: 12, mode: '1x1', level: 'dificil', created: '2026-12-12T10:00:00Z', results: { joana: r(760, true) } },
    { id: 'd3', from: 'joana', to: 'maria.s', seed: 13, mode: '1x1', level: 'dificil', created: '2026-12-11T10:00:00Z', results: { joana: r(925, true), 'maria.s': r(610, true) } },
    { id: 'd4', from: 'ze_truco', to: 'joana', seed: 14, mode: '3x3', level: 'dificil', created: '2026-12-10T10:00:00Z', results: { joana: r(180, false), ze_truco: r(700, true) } },
  ];
}
const DEMO = import.meta.env.DEV && typeof location !== 'undefined' && location.search.includes('amigosdemo');

export function FriendsScreen({ save, update, onBack, onSettings, flash, onDuel, onLive }: { onDuel: (d: Duel, me: string) => void; onLive?: (friend: string) => void; save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void; onSettings: () => void; flash: (t: string) => void }) {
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
  const [duels, setDuels] = useState<Duel[] | null>(null);
  const [pickMode, setPickMode] = useState(false);
  const [giftMode, setGiftMode] = useState(false);
  const allow = giftAllowance(save);
  // pedido 74: pedidos de amizade + ranking global (Firebase). Sem Firebase: tudo como antes.
  const social = !DEMO && socialConfigured();
  const [sdb, setSdb] = useSocial();
  const [tab, setTab] = useState<'amigos' | 'global' | 'pendentes'>('amigos');
  const [pendN, setPendN] = useState(0);
  useEffect(() => {
    if (!sdb || !online) return;
    let alive = true;
    const un = watchReceived(sdb, (l) => alive && setPendN(l.length));
    void (async () => {
      try {
        const fr = await friendsOf(sdb);
        const gone = await takeUnfriended(sdb);
        if (!alive) return;
        update((s) => {
          let n = s;
          for (const f of fr) if (!friendNames(n).includes(f.name)) n = addFriend(n, f.name);
          for (const g of gone) n = removeFriend(n, g);
          return n;
        });
        await publishProfile(sdb, summarize(meName, save, localDate())).catch((e) => logSyncError('perfil (amigos)', e, APP_VERSION));
      } catch (e) {
        logSyncError('amigos', e, APP_VERSION);
      }
    })();
    return () => {
      alive = false;
      un();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sdb, online]);
  const give = async (to: string, kind: Gift['kind'], amount: number) => {
    const g = newGift(meName, to, kind, amount);
    if (!applySent(save, g)) return flash('Acima do limite de presentes');
    setBusy(true);
    try {
      if (!DEMO) await sendGift(g);
      let ok = false;
      update((s) => {
        const n = applySent(s, g);
        ok = !!n;
        return n ?? s;
      });
      if (ok) flash(kind === 'coins' ? `${amount} moedas enviadas para @${to}` : `Baú Comum enviado para @${to}`);
      setGiftMode(false);
    } catch {
      flash('Não deu para enviar agora');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (!online) return;
    let alive = true;
    (DEMO ? Promise.resolve(demoDuels()) : listDuels(meName))
      .then((d) => {
        if (!alive) return;
        setDuels(d);
        let got = 0;
        update((s) => {
          const r = settleDuels(s, d, meName);
          got = r.coins;
          return r.save;
        });
        if (got) flash(`Duelos vencidos: +${got} moedas`);
      })
      .catch(() => alive && setDuels([]));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, sdb]);

  useEffect(() => {
    if (!online) return;
    let alive = true;
    setErr('');
    const load = DEMO ? Promise.resolve(demoSummaries().filter((d) => names.includes(d.username))) : Promise.all(names.map((n) => fetchSummary(n).catch(() => null))).then((r) => r.filter((x): x is PublicSummary => !!x));
    load
      .then((r) => {
        if (!alive) return;
        setList(r);
        // pedido 152: amigos no save mas nenhum perfil lido = leitura falhou (não "lista vazia")
        if (!DEMO && names.length && !r.length) setErr(sdb === null ? 'Sua conta desconectou neste aparelho: confirme a senha acima para ver amigos e duelos.' : 'Não deu para carregar seus amigos agora. Tente de novo.');
      })
      .catch(() => alive && setErr('Não deu para carregar agora. Tente de novo mais tarde.'));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, key, sdb]);

  const add = async () => {
    const u = normUser(user);
    if (!u) return;
    if (u === meName) return flash('Esse é você');
    if (names.includes(u)) return flash('Já é seu amigo');
    setBusy(true);
    if (social) {
      try {
        if (!sdb) flash('Ative os pedidos de amizade (confirme a senha acima)');
        else {
          const r = await sendRequest(sdb, meName, u, names);
          flash(SEND_MSG[r]);
          if (r === 'friends') update((s) => addFriend(s, u));
          if (r === 'sent' || r === 'friends') setUser('');
        }
      } catch {
        flash('Sem conexão agora');
      }
      setBusy(false);
      return;
    }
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
      {social && (
        <div className="fr-tabs" role="tablist">
          {(['amigos', 'global', 'pendentes'] as const).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {t === 'amigos' ? 'Amigos' : t === 'global' ? 'Global' : 'Pendentes'}
              {t === 'pendentes' && pendN > 0 && <span className="chest-count">{pendN}</span>}
            </button>
          ))}
        </div>
      )}
      {social && sdb === null && <ActivateSocial username={meName} onDone={setSdb} />}
      {social && sdb && tab === 'global' && <GlobalTab db={sdb} save={save} update={update} meName={meName} flash={flash} onFriend={(n) => update((s) => addFriend(s, n))} />}
      {social && sdb && tab === 'pendentes' && <PendingTab db={sdb} meName={meName} flash={flash} onFriend={(n) => update((s) => addFriend(s, n))} />}
      {(!social || tab === 'amigos') && (<>
      <div className="fr-add">
        <input className="acc-input" placeholder="Nome de usuário do amigo" value={user} autoCapitalize="none" autoCorrect="off" spellCheck={false} onChange={(e) => setUser(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn primary" disabled={busy || !user.trim()} onClick={add}>
          {social ? 'Enviar pedido' : 'Adicionar'}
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
                  {p.title && p.title !== 'title:nenhum' && <span className="fr-title"><TitleBadge id={p.title} small /></span>}
                  {p.mythicNews && <span className="fr-mythic-news">Conquistou o mítico {p.mythicNews.name}!</span>}
                  <small>{p.me ? 'você' : `@${p.username}`}</small>
                </span>
                <span className="fr-val">{m.show(p)}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      <h3 className="fr-h">Duelos</h3>
      {!duels && <p className="small muted center">Carregando…</p>}
      {duels && duels.length === 0 && <p className="small muted center">Toque num amigo e em Desafiar: vocês jogam as mesmas cartas e vence quem fizer mais pontos.</p>}
      {duels && duels.length > 0 && (
        <div className="duel-list">
          {duels.slice(0, 12).map((d) => {
            const st = duelState(d, meName);
            const vs = opponentOf(d, meName);
            const mine = d.results[meName]?.score;
            const theirs = d.results[vs]?.score;
            return (
              <div key={d.id} className={`duel-row ${st}`}>
                <span className="dl-vs">
                  <b>@{vs}</b>
                  <small>
                    {d.mode} · {d.from === meName ? 'você desafiou' : 'desafiou você'}
                  </small>
                </span>
                {st === 'play' ? (
                  <button className="btn primary" onClick={() => onDuel(d, meName)}>
                    Jogar
                  </button>
                ) : (
                  <span className="dl-res">
                    <b>
                      {mine ?? '-'} x {theirs ?? '?'}
                    </b>
                    <small>{st === 'waiting' ? 'esperando' : st === 'won' ? `venceu · +${DUEL_COINS}` : st === 'lost' ? 'perdeu' : 'empate'}</small>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
      {ranked && ranked.length === 1 && <p className="small muted center">Adicione amigos pelo nome de usuário para comparar.</p>}
      </>)}
      {open && (
        <Modal className="fr-profile" onClose={() => setOpen(null)}>
          <ProfileShowcase p={open} viewer={open.me ? undefined : { save, update, flash }} />
          {!open.me && duels && (() => {
            const h = headToHead(duels, meName, open.username);
            return (
              <p className="fr-h2h">
                Duelos: <b className="w">{h.w}</b> x <b className="l">{h.l}</b>
                {h.d ? ` · ${h.d} empate(s)` : ''}
              </p>
            );
          })()}
          {!open.me && !giftMode && (
            <button className="btn" onClick={() => { setGiftMode(true); setPickMode(false); }}>
              Mandar presente
            </button>
          )}
          {!open.me && giftMode && (
            <div className="fr-gift">
              <small>Moedas: até {allow.coins} hoje · Baú Comum: {allow.chest ? '1 nesta semana' : 'já enviado esta semana'}</small>
              <div className="fr-modes">
                {GIFT_OPTIONS.map((v) => (
                  <button key={v} className="btn primary" disabled={busy || v > allow.coins} onClick={() => give(open.username, 'coins', v)}>
                    {v}
                  </button>
                ))}
              </div>
              <button className="btn primary" disabled={busy || !allow.chest} onClick={() => give(open.username, 'chest', 1)}>
                Mandar Baú Comum
              </button>
            </div>
          )}
          {!open.me && !pickMode && (
            <button className="btn primary" onClick={() => { setPickMode(true); setGiftMode(false); }}>
              Desafiar
            </button>
          )}
          {!open.me && onLive && (
            <button className="btn primary live-btn" onClick={() => onLive(open.username)}>
              Desafiar ao vivo
            </button>
          )}
          {!open.me && pickMode && (
            <div className="fr-modes">
              {(['1x1', '2x2', '3x3'] as ModeKey[]).map((m) => (
                <button key={m} className="btn primary" onClick={() => onDuel(newDuel(meName, open.username, m), meName)}>
                  {m}
                </button>
              ))}
            </div>
          )}
          {!open.me && (
            <button
              className="btn danger"
              onClick={() => {
                update((s) => removeFriend(s, open.username));
                if (sdb) void uidOf(sdb, open.username).then((u) => (u ? unfriend(sdb, meName, u) : undefined)).catch(() => {});
                setList((l) => l?.filter((x) => x.username !== open.username) ?? l);
                setOpen(null);
              }}
            >
              Remover amigo
            </button>
          )}
          <button className="btn" onClick={() => { setOpen(null); setPickMode(false); setGiftMode(false); }}>
            Fechar
          </button>
        </Modal>
      )}
    </div>
  );
}

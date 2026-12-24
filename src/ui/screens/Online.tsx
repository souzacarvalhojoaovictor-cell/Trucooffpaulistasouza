import { av2Public } from '../../avatar/v2/save';
import { RoomRulesPicker, RulesBadge, rulesText } from './RoomRules';
import { exclusivesOf } from '../../state/damaShared';
/**
 * Modo online (pedido 54.4): criar sala, entrar com código ou convite e a sala de espera.
 * A partida em si usa a mesma mesa do offline (Table) com o controlador em modo host/convidado.
 */
import { lookGlowClass } from '../mythicShowcase';
import { useEffect, useRef, useState } from 'react';
import { CheckCircle, Copy, Crown, Robot, ShareNetwork, SignIn, UserPlus } from '@phosphor-icons/react';
import { connectOnline, localMode, onlineConfigured, type OnlineDb } from '../../online/db';
import { joinRoom, listenInvites, RoomError, seatsOf, type Invite, type LobbyState, type OnlineMe, type RoomSession } from '../../online/room';
import { getSession, cloudConfigured } from '../../state/cloud';
import { friendNames } from '../../state/friends';
import type { ModeKey, SaveData } from '../../state/store';
import { Header, LEVEL_LABEL } from '../App';
import { Avatar, Coins, Modal } from '../common';
import { FloatingDecor } from '../design';

/** Quem sou eu online: a conta do jogo (nome de usuário) e o visual do save. */
export function onlineMe(save: SaveData): OnlineMe {
  const ses = getSession();
  const kit = save.equipped.kit;
  const user = ses?.username ?? (localMode() ? `teste-${sessionStorage.getItem('truco-online-uid')?.slice(-4) ?? 'x'}` : 'anon');
  // modo local de teste: cada aba pode ter outro nome
  const devName = localMode() ? sessionStorage.getItem('truco-online-name') : null;
  return {
    user: devName ? `teste-${devName.toLowerCase()}` : user,
    name: devName ?? save.profile?.name ?? user,
    avatar: save.profile?.avatar ?? 'av01',
    look: { team: save.equipped.teamUs, exc: exclusivesOf(save.owned), avatar: save.profile?.avatar ?? 'av01', ...(av2Public(save) ? { av2: av2Public(save) } : {}), frame: save.equipped.frame, nameFx: save.equipped.nameFx, title: save.equipped.title, shout: save.equipped.shout, signal: save.equipped.signal, table: save.equipped.table, back: save.equipped.back, front: save.equipped.front, suits: save.equipped.suits, kit, kitMap: save.kitMaps[kit] ?? null },
    coins: save.coins,
  };
}

/** Por que o online não pode ser usado agora (null = pode). */
export function onlineBlocked(): string | null {
  if (!onlineConfigured()) return 'Online ainda não ativado neste site';
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'Precisa de internet';
  if (!localMode() && !(cloudConfigured() && getSession())) return 'Entre na sua conta (Perfil) para jogar online';
  return null;
}

const errText = (e: unknown) => (e instanceof RoomError ? e.message : 'Sem conexão com o servidor. Tente de novo.');

const kindText = (i: { kind: 'normal' | 'apostado'; mode: ModeKey; stake: number | null }) => `${i.mode} · ${i.kind === 'apostado' ? `Apostado ${i.stake}` : 'Normal'}`;

/** Lista de convites recebidos (sala com código). */
export function useInvites(enabled: boolean, user: string | null) {
  const [list, setList] = useState<Invite[]>([]);
  useEffect(() => {
    if (!enabled || !user) return;
    let off: (() => void) | null = null;
    let dead = false;
    connectOnline()
      .then((db) => {
        if (!dead) off = listenInvites(db, user, setList);
      })
      .catch(() => undefined);
    return () => {
      dead = true;
      off?.();
    };
  }, [enabled, user]);
  return list;
}

export function OnlineHome({
  save,
  apostado,
  mode,
  onBack,
  onCreate,
  onJoined,
  mods = [],
  onMods,
}: {
  save: SaveData;
  apostado: boolean;
  mode: ModeKey;
  onBack: () => void;
  onCreate: () => void;
  onJoined: (s: RoomSession) => void;
  mods?: string[];
  onMods?: (m: string[]) => void;
}) {
  const [rulesOpen, setRulesOpen] = useState(false);
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const me = onlineMe(save);
  const invites = useInvites(true, me.user);
  const join = async (c: string) => {
    setBusy(true);
    setErr('');
    try {
      const db = await connectOnline();
      onJoined(await joinRoom(db, onlineMe(save), c));
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="screen select menu online-home">
      <FloatingDecor />
      <Header title={`Online · ${apostado ? 'Apostado' : 'Normal'}`} onBack={onBack} />
      <div className="online-body">
        <button className="btn big primary shine online-create" onClick={onCreate} disabled={busy}>
          <Crown size={26} weight="fill" />
          <span>
            <b>CRIAR SALA</b>
            <span className="desc">
              {mode} · {apostado ? 'você escolhe a aposta' : 'você escolhe o nível dos bots'}
            </span>
          </span>
        </button>
        {/* pedido 173: regras opcionais da sala (só sala normal) */}
        {!apostado && onMods && (
          <button className={`btn online-rules-btn ${mods.length ? 'gold' : ''}`} onClick={() => setRulesOpen(true)}>
            Regras da sala{mods.length ? ` (${mods.length}): ${rulesText(mods)}` : ': nenhuma'}
          </button>
        )}
        {rulesOpen && onMods && <RoomRulesPicker value={mods} onChange={onMods} onClose={() => setRulesOpen(false)} />}
        <div className="online-join">
          <b className="online-join-title">
            <SignIn size={20} weight="bold" /> ENTRAR NA SALA
          </b>
          <div className="online-code-row">
            <input
              className="online-code-input"
              value={code}
              maxLength={5}
              placeholder="CÓDIGO"
              autoCapitalize="characters"
              autoComplete="off"
              aria-label="Código da sala"
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && code.length === 5 && void join(code)}
            />
            <button className="btn primary" disabled={busy || code.length !== 5} onClick={() => void join(code)}>
              Entrar
            </button>
          </div>
          {err && <p className="online-err">{err}</p>}
        </div>
        {invites.length > 0 && (
          <div className="online-invites">
            <p className="small muted">Convites para você</p>
            {invites.map((i) => (
              <button key={i.code} className="btn online-invite" disabled={busy} onClick={() => void join(i.code)}>
                <span>
                  <b>{i.fromName}</b> te chamou · {kindText(i)}
                  {i.mods?.length ? <small className="online-invite-rules"> · Regras: {rulesText(i.mods)}</small> : null}
                </span>
                <span className="online-invite-go">Entrar</span>
              </button>
            ))}
          </div>
        )}
        <p className="small muted center">Lugares vazios na sala viram bots. A partida conta para estatísticas, missões e conquistas.</p>
      </div>
    </div>
  );
}

export function Lobby({ session, save, onLeave, onStart, flash }: { session: RoomSession; save: SaveData; onLeave: () => void; onStart: (s: RoomSession) => void; flash: (t: string) => void }) {
  const [st, setSt] = useState<LobbyState>(() => session.state());
  const [rulesOpen, setRulesOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [invited, setInvited] = useState<Set<string>>(new Set());
  const started = useRef(false);
  useEffect(() => {
    const off = session.subscribe(setSt);
    return () => {
      off();
    };
  }, [session]);
  useEffect(() => {
    if (!started.current && st.meta.status === 'playing' && st.mySeat >= 0) {
      started.current = true;
      onStart(session);
    }
  }, [st, session, onStart]);

  const n = seatsOf(st.meta.mode);
  const code = session.code;
  const m = st.meta;
  const shareText = `Bora jogar truco? Sala ${code} (${kindText(m)}). Abra o app, JOGAR > Online > Entrar na sala.`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      flash('Código copiado');
    } catch {
      flash(`Código: ${code}`);
    }
  };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: 'Truco online', text: shareText, url: location.origin + location.pathname });
      else {
        await navigator.clipboard.writeText(shareText);
        flash('Convite copiado');
      }
    } catch {
      /* cancelou */
    }
  };
  const leave = () => {
    void session.leave().catch(() => undefined);
    onLeave();
  };
  const me = st.seats[st.mySeat];
  const friends = friendNames(save);
  const humans = st.seats.filter(Boolean).length;
  const waiting = st.seats.filter((s) => s && !s.ready && s.uid !== m.host).length;

  if (st.closed) {
    return (
      <div className="screen select menu lobby">
        <FloatingDecor />
        <Header title="Sala online" onBack={onLeave} />
        <div className="online-body">
          <p className="center online-closed">{st.closed}</p>
          <button className="btn big primary" onClick={onLeave}>
            Voltar
          </button>
        </div>
      </div>
    );
  }

  const seatCard = (i: number) => {
    const s = st.seats[i];
    const mine = i === st.mySeat;
    if (!s)
      return (
        <button key={i} className="lobby-seat empty" disabled={m.status !== 'lobby'} onClick={() => void session.moveTo(i)} aria-label={`Lugar ${i + 1}: bot. Sentar aqui`}>
          <span className="lobby-bot">
            <Robot size={26} weight="fill" />
          </span>
          <span className="lobby-name">Bot</span>
          <span className="lobby-sit">Sentar aqui</span>
        </button>
      );
    const host = s.uid === m.host;
    return (
      <div key={i} className={`lobby-seat ${mine ? 'me' : ''}`}>
        <Avatar id={s.avatar} size={40} frame={(JSON.parse(s.look) as { frame?: string }).frame} className={lookGlowClass(JSON.parse(s.look) as object, s.avatar)} />
        <span className="lobby-name">
          {s.name}
          {mine && ' (você)'}
        </span>
        <span className={`lobby-ready ${host || s.ready ? 'ok' : ''}`}>
          {host ? (
            <>
              <Crown size={13} weight="fill" /> Dono
            </>
          ) : s.ready ? (
            <>
              <CheckCircle size={13} weight="fill" /> Pronto
            </>
          ) : (
            'Esperando'
          )}
        </span>
      </div>
    );
  };

  return (
    <div className="screen select menu lobby">
      <FloatingDecor />
      <Header title="Sala online" onBack={leave} />
      <div className="online-body">
        <div className="lobby-code">
          <span className="small muted">Código da sala</span>
          <b className="lobby-code-text" aria-label={`Código ${code.split('').join(' ')}`}>
            {code}
          </b>
          <div className="lobby-code-btns">
            <button className="btn" onClick={() => void copy()}>
              <Copy size={18} /> Copiar
            </button>
            <button className="btn" onClick={() => void share()}>
              <ShareNetwork size={18} /> Compartilhar
            </button>
          </div>
          <span className="lobby-info">
            {m.mode} · {m.kind === 'apostado' ? <>Apostado <Coins n={m.stake ?? 0} animate={false} /></> : <>Normal · bots {LEVEL_LABEL[m.level]}</>}
          </span>
          {/* pedido 173: regras da sala, visíveis para todos antes de começar; o dono pode trocar */}
          {m.kind === 'normal' && (m.mods?.length || st.isHost) ? (
            <div className="lobby-rules">
              {m.mods?.length ? <RulesBadge mods={m.mods} /> : <span className="small muted">Sem regras extras</span>}
              {st.isHost && <button className="btn small" onClick={() => setRulesOpen(true)}>Regras da sala</button>}
            </div>
          ) : null}
          {rulesOpen && st.isHost && <RoomRulesPicker value={m.mods ?? []} onChange={(x) => void session.setMods(x)} onClose={() => setRulesOpen(false)} />}
        </div>
        <div className={`lobby-teams n${n}`}>
          {[0, 1].map((t) => (
            <div key={t} className={`lobby-team t${t}`}>
              <b className="lobby-team-name">Time {t + 1}</b>
              {Array.from({ length: n / 2 }, (_, k) => seatCard(t + k * 2))}
            </div>
          ))}
        </div>
        <p className="small muted center">Toque num lugar vazio para trocar de lugar ou de time.</p>
        <div className="lobby-actions">
          <button className="btn" onClick={() => setInviteOpen(true)}>
            <UserPlus size={18} /> Convidar amigo
          </button>
          {!st.isHost && me && (
            <button className={`btn ${me.ready ? '' : 'primary'}`} onClick={() => void session.setReady(!me.ready)}>
              {me.ready ? 'Não estou pronto' : 'Estou pronto'}
            </button>
          )}
        </div>
        {st.isHost ? (
          <button className="btn big primary shine" disabled={!st.canStart} onClick={() => void session.start()}>
            {st.canStart ? (humans < n ? `Iniciar (${n - humans} ${n - humans === 1 ? 'bot' : 'bots'})` : 'Iniciar partida') : `Esperando ${waiting} ${waiting === 1 ? 'jogador ficar pronto' : 'jogadores ficarem prontos'}`}
          </button>
        ) : (
          <p className="center lobby-wait">{me?.ready ? `Esperando ${m.hostName} iniciar a partida…` : 'Marque "Estou pronto" quando quiser jogar.'}</p>
        )}
      </div>
      {inviteOpen && (
        <Modal onClose={() => setInviteOpen(false)} className="lobby-invite">
          <h3>Convidar amigo</h3>
          {friends.length === 0 && <p className="small muted">Você ainda não tem amigos adicionados. Adicione em Amigos ou mande o código.</p>}
          <div className="lobby-friends">
            {friends.map((f) => (
              <button
                key={f}
                className="btn"
                disabled={invited.has(f)}
                onClick={() => {
                  void session
                    .invite(f)
                    .then(() => setInvited((x) => new Set(x).add(f)))
                    .catch(() => flash('Não deu para convidar agora'));
                }}
              >
                @{f}
                <span className="lobby-inv-tag">{invited.has(f) ? 'Convidado' : 'Convidar'}</span>
              </button>
            ))}
          </div>
          <button className="btn" onClick={() => setInviteOpen(false)}>
            Fechar
          </button>
        </Modal>
      )}
    </div>
  );
}

export type { OnlineDb };

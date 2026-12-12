import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { SignalType } from '../engine/types';
import { manilhaRank } from '../engine/cards';
import { nextValue, valueName, type Seat } from '../engine/types';
import { PHRASES } from '../bots/phrases';
import { itemById } from '../state/catalog';
import { HUMAN, MatchController, SIGNAL_LABEL, type MatchSummary, type UiState } from '../state/controller';
import type { OpponentProfile } from '../engine/types';
import type { SaveData, Settings } from '../state/store';
import type { GameSetup } from './App';
import { LEVEL_LABEL } from './App';
import { CardBack, CardView } from './CardView';
import { Avatar, Modal } from './common';
import { SettingsPanel } from './screens/Settings';
import { tutorialDeck } from './screens/Tutorial';

interface Props {
  setup: GameSetup;
  save: SaveData;
  onAchievement: (id: string) => void;
  onProfile: (p: OpponentProfile) => void;
  onSettings: (s: Settings) => void;
  onFinish: (s: MatchSummary) => void;
  onExit: () => void;
}

type Pos = { x: number; y: number };
/** Posições (em % da mesa), sentido anti-horário a partir de você (embaixo). */
const SEAT_POS: Record<number, Pos[]> = {
  2: [{ x: 50, y: 92 }, { x: 50, y: 11 }],
  4: [{ x: 50, y: 92 }, { x: 87, y: 47 }, { x: 50, y: 11 }, { x: 13, y: 47 }],
  6: [
    { x: 50, y: 92 },
    { x: 86, y: 66 },
    { x: 86, y: 28 },
    { x: 50, y: 10 },
    { x: 14, y: 28 },
    { x: 14, y: 66 },
  ],
};
const CENTER: Pos = { x: 50, y: 47 };

const SIGNALS: SignalType[] = ['A', '2', '3', 'nada', 'ouros', 'espadas', 'copas', 'zap'];
const SIGNAL_ICON: Record<SignalType, string> = { A: 'A', '2': '2', '3': '3', nada: '👎', ouros: '♦', espadas: '♠', copas: '♥', zap: '♣' };

export function Table({ setup, save, onAchievement, onProfile, onSettings, onFinish, onExit }: Props) {
  const [ui, setUi] = useState<UiState | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [cover, setCover] = useState(false);
  const [panel, setPanel] = useState<null | 'signal' | 'chat' | 'pause' | 'fold' | 'quit' | 'log'>(null);
  const [peek, setPeek] = useState<Seat | null>(null);
  const [coachSeen, setCoachSeen] = useState<Set<string>>(new Set());
  const [, setTick] = useState(0);
  const ctrlRef = useRef<MatchController | null>(null);
  const settingsRef = useRef(save.settings);
  settingsRef.current = save.settings;
  const cbRef = useRef({ onAchievement, onProfile, onFinish });
  cbRef.current = { onAchievement, onProfile, onFinish };

  useEffect(() => {
    const ctrl = new MatchController({
      mode: setup.mode,
      level: setup.level,
      aggressive: setup.aggressive,
      stake: setup.stake,
      playerName: save.profile?.name ?? 'Você',
      playerAvatar: save.profile?.avatar ?? 'av01',
      settings: { ...save.settings, hints: save.settings.hints && setup.stake === null },
      humanProfile: save.humanProfile,
      tutorial: setup.tutorial,
      presetDeck: setup.tutorial ? tutorialDeck() : undefined,
      firstDealer: setup.tutorial ? 3 : undefined,
      initialScores: debugScores(),
      onAchievement: (id) => cbRef.current.onAchievement(id),
      onProfile: (p) => cbRef.current.onProfile(p),
      onFinish: (s) => cbRef.current.onFinish(s),
    });
    ctrlRef.current = ctrl;
    if (location.search.includes('debug')) (window as unknown as { __truco: MatchController }).__truco = ctrl;
    const unsub = ctrl.subscribe(setUi);
    ctrl.start();
    return () => {
      unsub();
      ctrl.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // atualiza configurações durante a partida (pausa)
  useEffect(() => {
    const c = ctrlRef.current;
    if (c) c.cfg.settings = { ...save.settings, rules: c.cfg.settings.rules, hints: save.settings.hints && setup.stake === null };
  }, [save.settings, setup.stake]);

  // relógio para o cronômetro de jogada
  useEffect(() => {
    if (!ui?.deadline) return;
    const t = window.setInterval(() => setTick((x) => x + 1), 250);
    return () => window.clearInterval(t);
  }, [ui?.deadline]);

  useEffect(() => {
    setSelected(null);
  }, [ui?.view.currentRound, ui?.view.handNo, ui?.view.phase]);

  useEffect(() => {
    if (ui && !ui.view.legal.canCover) setCover(false);
  }, [ui]);

  const tableBg = itemById(save.equipped.table)?.css;
  const back = save.equipped.back;
  const style = useMemo(() => ({ ['--table-bg' as string]: tableBg }) as CSSProperties, [tableBg]);

  if (!ui) return <div className="screen" />;
  const ctrl = ctrlRef.current!;
  const { view, players } = ui;
  const n = view.numPlayers;
  const pos = SEAT_POS[n];
  const highlight = save.settings.highlightManilhas;
  const bars = setup.level === 'facil' || (save.settings.hints && setup.stake === null);
  const actor: Seat | null =
    view.phase === 'playing' ? view.currentSeat : view.phase === 'truco' ? view.truco.pending!.responder : view.phase === 'mao11' ? view.mao11Decider : null;
  const shownRoundIdx = ui.holdRound ?? view.currentRound;
  const shownRound = view.rounds[shownRoundIdx];
  const myTurn = view.legal.canPlay;
  const ownPhrases = PHRASES.filter((p) => (n > 2 || !p.team) && (!p.pack || save.owned.includes('phrases:extra')));
  const bubblesFor = (seat: Seat) => ui.bubbles.filter((b) => b.seat === seat);
  const shaking = !!ui.banner;

  const playCard = (i: number) => {
    if (!myTurn) return;
    if (save.settings.confirmCard && selected !== i) {
      setSelected(i);
      return;
    }
    setSelected(null);
    ctrl.humanAct({ type: 'play', index: i, covered: cover && view.legal.canCover });
    setCover(false);
  };

  const timeLeft = ui.deadline ? Math.max(0, ui.deadline - Date.now()) : 0;
  const timerPct = ui.deadline ? (timeLeft / (save.settings.turnTimer * 1000)) * 100 : 0;

  // ---------------------------------------------------------- coach (tutorial)
  let coach: { id: string; text: string } | null = null;
  if (setup.tutorial && view.handNo === 1) {
    const partnerSig = view.signals.some((s) => s.seat !== HUMAN);
    const mySig = view.signals.some((s) => s.seat === HUMAN);
    const tips: { id: string; when: boolean; text: string }[] = [
      { id: 'start', when: view.currentRound === 0 && view.phase === 'playing', text: 'Esta é a sua mão. A vira é 7♦, então as manilhas são as Damas (Q). Sua Q♣ é o ZAP, a carta mais forte: veja a borda dourada pulsando!' },
      { id: 'signal', when: partnerSig && !mySig && view.currentRound === 0, text: 'Seu parceiro mandou um sinal (balão sobre o avatar). Só o seu time vê. Toque em 👁 Sinal e avise que você tem o Zap (♣).' },
      { id: 'play1', when: view.currentRound === 0 && myTurn && mySig, text: 'Agora jogue. Dica: abra com o 3♥ e guarde o Zap para depois.' },
      { id: 'truco', when: view.currentRound >= 1 && myTurn && view.legal.canTruco, text: 'Você tem o Zap guardado: hora de apertar TRUCO! Se aceitarem, a mão vale 3.' },
      { id: 'cover', when: view.currentRound >= 1 && myTurn && view.legal.canCover && !view.legal.canTruco, text: 'Da 2ª rodada em diante dá para jogar uma carta coberta (botão Cobrir). Ela vale zero, mas esconde informação.' },
      { id: 'end', when: view.phase === 'handEnd', text: 'Mão concluída! Continue jogando a partida para treinar, ou saia pelo ⏸.' },
    ];
    const t = tips.find((x) => x.when && !coachSeen.has(x.id));
    if (t) coach = { id: t.id, text: t.text };
  }

  const roundDots = [0, 1, 2].map((i) => {
    const r = view.rounds[i]?.result;
    const cls = r === undefined || r === null ? '' : r === 'tie' ? 'tie' : r === view.team ? 'won' : 'lost';
    return <i key={i} className={`dot ${cls}`} title={cls === 'won' ? 'ganhou' : cls === 'lost' ? 'perdeu' : cls === 'tie' ? 'empate' : 'a jogar'} />;
  });

  const seatName = (s: Seat) => players[s].name;

  return (
    <div className={`game n${n} ${shaking ? 'shake' : ''}`} style={style} data-phase={view.phase}>
      {/* placar */}
      <div className="scorebar">
        <div className="score us">
          <small>NÓS</small>
          <b>{view.scores[view.team]}</b>
        </div>
        <div className="score-mid">
          <div className={`hand-value v${view.truco.value}`}>{view.truco.value === 1 ? 'Vale 1' : `Vale ${view.truco.value}`}</div>
          <div className="round-dots" aria-label="Rodadas">{roundDots}</div>
        </div>
        <div className="score them">
          <small>ELES</small>
          <b>{view.scores[1 - view.team]}</b>
        </div>
        <button className="btn icon pause-btn" aria-label="Pausa" onClick={() => setPanel('pause')}>
          <span className="pause-ico" aria-hidden>❚❚</span>
        </button>
      </div>
      {setup.stake !== null && <div className="stake-chip">Aposta {setup.stake} · {LEVEL_LABEL[setup.level]}</div>}

      {/* mesa */}
      <div className="felt">
        {players.map((p) => {
          if (p.human) return null;
          const pp = pos[p.seat];
          const partner = p.team === view.team;
          const ph = ui.showPartners ? view.partnerHands.find((x) => x.seat === p.seat) : undefined;
          return (
            <div
              key={p.seat}
              className={`seat ${partner ? 'partner' : 'opp'} ${actor === p.seat ? 'turn' : ''} ${pp.y < 20 ? 'top' : ''} ${pp.x > 70 ? 'right' : pp.x < 30 ? 'left' : ''}`}
              style={{ left: `${pp.x}%`, top: `${pp.y}%` }}
            >
              <button className="seat-avatar" onClick={() => partner && n > 2 && setPeek(peek === p.seat ? null : p.seat)} aria-label={`${p.name}${partner ? ', parceiro' : ', adversário'}`}>
                <Avatar id={p.avatar} size={n === 6 ? 46 : 52} />
                {actor === p.seat && <span className="turn-ring" />}
                {view.dealer === p.seat && <span className="dealer-chip" title="Pé">P</span>}
                {ui.thinking === p.seat && <span className="thinking">…</span>}
              </button>
              <span className="seat-name">{p.name}</span>
              <div className="mini-hand" aria-label={`${view.handSizes[p.seat]} cartas`}>
                {ph
                  ? ph.cards.map((c, i) => <CardView key={i} card={c} vira={view.vira} highlight={highlight} className="mini face" />)
                  : Array.from({ length: view.handSizes[p.seat] }, (_, i) => <CardBack key={i} back={back} className="mini" />)}
              </div>
              {bubblesFor(p.seat).map((b) => (
                <div key={b.id} className={`bubble ${b.kind}`}>
                  {b.kind === 'signal' && <span className="sig-eye">👁 </span>}
                  {b.text}
                </div>
              ))}
              {peek === p.seat && (
                <div className="peek" onClick={() => setPeek(null)}>
                  <b>Sinais nesta mão</b>
                  {view.signals.filter((s) => s.seat === p.seat).length === 0 && <span className="muted">Nenhum</span>}
                  {view.signals
                    .filter((s) => s.seat === p.seat)
                    .map((s) => (
                      <span key={s.t}>{SIGNAL_LABEL[s.type]}</span>
                    ))}
                </div>
              )}
            </div>
          );
        })}

        {/* centro: monte + vira */}
        <div className="center-pile">
          <div className="deck">
            <CardBack back={back} className="pile" />
            <CardView card={view.vira} className="vira" label={`Vira: ${view.vira.rank}`} />
          </div>
          <div className="manilha-label">
            Manilha: <b>{manilhaRank(view.vira)}</b>
          </div>
        </div>

        {/* cartas jogadas */}
        {shownRound?.plays.map((pl, i) => {
          const pp = pos[pl.seat];
          const k = n === 2 ? 0.42 : n === 4 ? 0.5 : 0.52;
          const x = CENTER.x + (pp.x - CENTER.x) * k;
          const y = CENTER.y + (pp.y - CENTER.y) * k + (pl.seat === HUMAN ? -6 : 0);
          const winner = shownRound.winnerSeat === pl.seat;
          return (
            <div
              key={`${view.handNo}-${shownRoundIdx}-${pl.seat}`}
              className={`played ${winner ? 'winner' : ''} ${shownRound.result !== null && !winner ? 'faded' : ''}`}
              style={{ left: `${x}%`, top: `${y}%`, zIndex: 10 + i, ['--from-x' as string]: `${(pp.x - x) * 3}px`, ['--from-y' as string]: `${(pp.y - y) * 4}px` }}
            >
              {pl.covered ? <CardBack back={back} /> : <CardView card={pl.card} vira={view.vira} />}
            </div>
          );
        })}

        {ui.banner && (
          <div key={ui.banner.id} className={`truco-banner ${players[ui.banner.seat].team === view.team ? 'ours' : 'theirs'}`}>
            <span>{ui.banner.text}</span>
            <small>{seatName(ui.banner.seat)}</small>
          </div>
        )}
        {ui.toast && (
          <div key={ui.toast.id} className="table-toast">
            {ui.toast.text}
          </div>
        )}
        {view.ferro && <div className="ferro-tag">MÃO DE FERRO</div>}
      </div>

      {/* você */}
      <div className="me-area">
        <div className={`me-tag ${actor === HUMAN ? 'turn' : ''}`}>
          <Avatar id={players[HUMAN].avatar} size={34} frame={save.equipped.frame} />
          <span>{players[HUMAN].name}</span>
          {view.dealer === HUMAN && <span className="dealer-chip static">P</span>}
          {bubblesFor(HUMAN).map((b) => (
            <div key={b.id} className={`bubble mine ${b.kind}`}>
              {b.text}
            </div>
          ))}
        </div>
        {ui.hint && myTurn && <div className="hint-text">💡 {ui.hint.reason}</div>}
        {myTurn && !ui.hint && <div className="your-turn">Sua vez!</div>}
        {ui.deadline && (
          <div className="timer" aria-label="Tempo restante">
            <i style={{ width: `${timerPct}%` }} />
          </div>
        )}
        <div className={`hand ${myTurn ? 'active' : ''} ${cover ? 'covering' : ''}`}>
          {view.hand.map((c, i) => (
            <div key={`${view.handNo}-${c ? c.rank + c.suit : 'x' + i}`} className="hand-slot" style={{ ['--i' as string]: i, ['--n' as string]: view.hand.length }}>
              {ui.hint?.index === i && myTurn && <span className="hint-arrow">▼</span>}
              <CardView
                card={c}
                vira={view.vira}
                highlight={highlight}
                strengthBars={bars}
                back={back}
                onClick={() => playCard(i)}
                disabled={!myTurn}
                selected={selected === i}
                label={c ? undefined : 'Carta às cegas'}
              />
              {selected === i && myTurn && (
                <button className="btn small primary confirm-play" onClick={() => playCard(i)}>
                  {cover ? 'Jogar coberta' : 'Jogar'}
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="actions">
          <button
            className={`btn truco-btn ${view.legal.canTruco ? '' : 'off'}`}
            disabled={!view.legal.canTruco}
            onClick={() => ctrl.humanAct({ type: 'truco' })}
          >
            {valueName(view.legal.trucoValue ?? (view.truco.lastRaiseTeam === null ? 3 : nextValue(view.truco.value) ?? 12))}
          </button>
          {n > 2 && (
            <button className="btn act" onClick={() => setPanel('signal')} aria-label="Sinal">
              👁<small>Sinal</small>
            </button>
          )}
          <button className="btn act" onClick={() => setPanel('chat')} aria-label="Chat">
            💬<small>Chat</small>
          </button>
          {view.rules.cartaCoberta && (
            <button
              className={`btn act ${cover ? 'on' : ''}`}
              disabled={!view.legal.canCover}
              aria-pressed={cover}
              onClick={() => setCover(!cover)}
            >
              🂠<small>Cobrir</small>
            </button>
          )}
          <button className="btn act" disabled={!view.legal.canFold} onClick={() => setPanel('fold')}>
            🏳<small>Correr</small>
          </button>
        </div>
      </div>

      {/* resposta de truco */}
      {view.legal.mustRespond && view.truco.pending && (
        <Modal className="truco-modal">
          <div className="truco-ask">
            <Avatar id={players[view.truco.pending.bySeat].avatar} size={56} />
            <h2>
              {seatName(view.truco.pending.bySeat)} pediu <span className="gold-text">{valueName(view.truco.pending.value)}!</span>
            </h2>
            <p className="muted">
              Aceitar: a mão vale {view.truco.pending.value}. Correr: eles ganham {view.truco.value}.
            </p>
            <div className="mini-hand-row">
              {view.hand.map((c, i) => (
                <CardView key={i} card={c} vira={view.vira} highlight={highlight} className="small-card" />
              ))}
            </div>
            {ui.hint && <div className="hint-text">💡 {ui.hint.reason}</div>}
          </div>
          <div className="modal-actions three">
            <button className="btn big" onClick={() => ctrl.humanAct({ type: 'run' })}>
              Correr
            </button>
            <button className="btn big primary" onClick={() => ctrl.humanAct({ type: 'accept' })}>
              Aceitar
            </button>
            {view.legal.canRaise && (
              <button className="btn big gold" onClick={() => ctrl.humanAct({ type: 'raise' })}>
                {valueName(view.legal.raiseValue!)}!
              </button>
            )}
          </div>
        </Modal>
      )}

      {/* mão de 11 */}
      {view.legal.mao11Decision && (
        <Modal className="mao11-modal">
          <h2>Mão de 11!</h2>
          <p className="muted">Jogar vale 3 pontos (sem truco). Correr dá 1 ponto ao adversário.</p>
          <div className="mao11-hands">
            <div>
              <small>Você</small>
              <div className="mini-hand-row">
                {view.hand.map((c, i) => (
                  <CardView key={i} card={c} vira={view.vira} highlight={highlight} className="small-card" />
                ))}
              </div>
            </div>
            {view.partnerHands.map((ph) => (
              <div key={ph.seat}>
                <small>{seatName(ph.seat)}</small>
                <div className="mini-hand-row">
                  {ph.cards.map((c, i) => (
                    <CardView key={i} card={c} vira={view.vira} highlight={highlight} className="small-card" />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="small">Vira: {view.vira.rank} · Manilha: {manilhaRank(view.vira)}</p>
          {ui.hint && <div className="hint-text">💡 {ui.hint.reason}</div>}
          <div className="modal-actions">
            <button className="btn big" onClick={() => ctrl.humanAct({ type: 'mao11', play: false })}>
              Correr
            </button>
            <button className="btn big primary" onClick={() => ctrl.humanAct({ type: 'mao11', play: true })}>
              Jogar
            </button>
          </div>
        </Modal>
      )}

      {/* painéis */}
      {panel === 'signal' && (
        <Modal onClose={() => setPanel(null)} className="sheet">
          <h3>Sinal para o parceiro</h3>
          <p className="small muted">Só o seu time vê. Os adversários não sabem nem que você sinalizou.</p>
          <div className="signal-grid">
            {SIGNALS.map((s) => (
              <button
                key={s}
                className={`signal-btn ${s === 'zap' ? 'zap' : ''} ${s === 'ouros' || s === 'copas' ? 'red' : ''}`}
                onClick={() => {
                  ctrl.sendSignal(s);
                  setPanel(null);
                }}
              >
                <b>{SIGNAL_ICON[s]}</b>
                <small>{SIGNAL_LABEL[s].replace(/^[^ ]+ /, s === 'A' || s === '2' || s === '3' ? 'Tenho ' : '')}</small>
              </button>
            ))}
          </div>
        </Modal>
      )}
      {panel === 'chat' && (
        <Modal onClose={() => setPanel(null)} className="sheet">
          <h3>Chat da mesa</h3>
          <p className="small muted">Todos veem, inclusive os adversários.</p>
          <div className="chat-list">
            {ownPhrases.map((p) => (
              <button
                key={p.id}
                className={`chip ${p.kind}`}
                onClick={() => {
                  ctrl.sendChat(p.id);
                  setPanel(null);
                }}
              >
                {p.text}
              </button>
            ))}
          </div>
          <button className="btn small link" onClick={() => setPanel('log')}>
            Ver histórico
          </button>
        </Modal>
      )}
      {panel === 'log' && (
        <Modal onClose={() => setPanel(null)} className="sheet">
          <h3>Histórico do chat</h3>
          <ul className="chat-log">
            {view.chat.length === 0 && <li className="muted">Nada ainda.</li>}
            {view.chat
              .slice(-30)
              .reverse()
              .map((c) => (
                <li key={c.t}>
                  <b>{seatName(c.seat)}:</b> {PHRASES.find((p) => p.id === c.phrase)?.text ?? c.phrase}
                </li>
              ))}
          </ul>
        </Modal>
      )}
      {panel === 'fold' && (
        <Modal onClose={() => setPanel(null)}>
          <h3>Ir ao baralho?</h3>
          <p>Seu time desiste desta mão e o adversário ganha {view.truco.value} {view.truco.value === 1 ? 'ponto' : 'pontos'}.</p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setPanel(null)}>
              Cancelar
            </button>
            <button
              className="btn danger"
              onClick={() => {
                ctrl.humanAct({ type: 'fold' });
                setPanel(null);
              }}
            >
              Correr
            </button>
          </div>
        </Modal>
      )}
      {panel === 'pause' && (
        <Modal onClose={() => setPanel(null)} className="sheet">
          <h3>Pausa</h3>
          <SettingsPanel settings={save.settings} onChange={onSettings} inGame />
          <div className="modal-actions">
            <button className="btn danger" onClick={() => setPanel('quit')}>
              Sair da partida
            </button>
            <button className="btn primary" onClick={() => setPanel(null)}>
              Voltar ao jogo
            </button>
          </div>
        </Modal>
      )}
      {panel === 'quit' && (
        <Modal onClose={() => setPanel(null)}>
          <h3>Sair da partida?</h3>
          {setup.stake !== null ? <p>Abandonar uma partida apostada conta como <b>derrota</b> (−{setup.stake} moedas).</p> : <p>O progresso desta partida será perdido.</p>}
          <div className="modal-actions">
            <button className="btn" onClick={() => setPanel(null)}>
              Continuar jogando
            </button>
            <button
              className="btn danger"
              onClick={() => {
                setPanel(null);
                if (setup.stake !== null || setup.tutorial) ctrl.quit();
                else onExit();
              }}
            >
              Sair
            </button>
          </div>
        </Modal>
      )}
      {coach && !panel && !view.legal.mustRespond && (
        <div className="coach" role="status">
          <p>{coach.text}</p>
          <button className="btn small primary" onClick={() => setCoachSeen(new Set([...coachSeen, coach!.id]))}>
            Entendi
          </button>
        </div>
      )}
      {ui.summary && !ui.summary.aborted && (
        <div className={`final-flash ${ui.summary.won ? 'won' : 'lost'}`}>{ui.summary.won ? 'VITÓRIA!' : 'DERROTA'}</div>
      )}
    </div>
  );
}

/** Depuração: ?debug&scores=11,5 começa a partida com esse placar. */
function debugScores(): [number, number] | undefined {
  const q = new URLSearchParams(location.search);
  if (!q.has('debug') || !q.get('scores')) return undefined;
  const [a, b] = q.get('scores')!.split(',').map(Number);
  return Number.isFinite(a) && Number.isFinite(b) ? [a, b] : undefined;
}

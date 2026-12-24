/**
 * Motor "espelho" do modo online (aparelho convidado): não sabe nada além da
 * PlayerView que o dono da sala publica para esta cadeira. Só leitura.
 */
import type { Card } from '../engine/cards';
import type { Action, Phase, PlayerView, Seat, SignalType, TrucoVote } from '../engine/types';

export class RemoteEngine {
  view: PlayerView;
  private firstHand: { handNo: number; cards: Card[] };

  constructor(view: PlayerView) {
    this.view = view;
    this.firstHand = { handNo: view.handNo, cards: view.hand.filter((c): c is Card => !!c) };
  }

  setView(v: PlayerView) {
    if (v.handNo !== this.view.handNo) this.firstHand = { handNo: v.handNo, cards: v.hand.filter((c): c is Card => !!c) };
    this.view = v;
  }

  get numPlayers() {
    return this.view.numPlayers;
  }
  get phase(): Phase {
    return this.view.phase;
  }
  get handNo() {
    return this.view.handNo;
  }
  actor(): Seat | null {
    const v = this.view;
    if (v.phase === 'playing') return v.currentSeat;
    if (v.phase === 'truco') return v.truco.pending?.responder ?? null;
    if (v.phase === 'mao11') return v.mao11Decider;
    return null;
  }
  getViewFor(_seat: Seat): PlayerView {
    return this.view;
  }
  initialHandOf(_seat: Seat): Card[] {
    return this.firstHand.handNo === this.view.handNo ? this.firstHand.cards : [];
  }
  signalsLeft(seat: Seat): number {
    if (this.view.variant?.noSignals) return 0;
    return (this.view.variant?.handSize ?? 3) - this.view.signals.filter((s) => s.seat === seat && s.handNo === this.view.handNo).length;
  }
  // escrita: quem joga é o dono da sala
  startNextHand(): void {}
  act(_s: Seat, _a: Action): void {
    throw new Error('remoto');
  }
  vote(_s: Seat, _v: TrucoVote): void {
    throw new Error('remoto');
  }
  chat(_s: Seat, _p: string): void {
    throw new Error('remoto');
  }
  signal(_s: Seat, _t: SignalType): void {
    throw new Error('remoto');
  }
  revealHand(_s: Seat): Card[] {
    throw new Error('remoto');
  }
}

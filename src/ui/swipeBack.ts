/**
 * Pedido 270: arrastar da borda esquerda para voltar (como no iPhone), só no app instalado.
 * Vale só nas telas com a seta de voltar (componente Header): o gesto chama exatamente o mesmo onBack.
 * Na partida e na tela inicial não há Header montado, então nada acontece.
 */
import { useEffect, useRef } from 'react';

type Entry = { fn: { current: () => void }; el: { current: HTMLElement | null } };
const stack: Entry[] = [];

export const EDGE = 24; // faixa da borda onde o toque precisa começar (px)

/** Registra a ação de voltar da tela montada (a última montada vale). */
export function useSwipeBack(onBack: () => void, el: { current: HTMLElement | null }) {
  const fn = useRef(onBack);
  fn.current = onBack;
  useEffect(() => {
    const e: Entry = { fn, el };
    stack.push(e);
    return () => {
      const i = stack.indexOf(e);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [el]);
}

/** A ação de voltar ativa agora, ou null (sem seta, seta escondida ou um modal aberto por cima). */
export function activeBack(doc: Document = document): { back: () => void; host: HTMLElement | null } | null {
  if (doc.querySelector('.modal-backdrop, .gift-list-backdrop')) return null;
  for (let i = stack.length - 1; i >= 0; i--) {
    const h = stack[i].el.current;
    if (h && h.isConnected && h.getClientRects().length) return { back: stack[i].fn.current, host: h.parentElement };
  }
  return null;
}

/** Decide se o arrasto confirma: passou de 1/3 da largura ou foi um "flick" rápido para a direita. */
export function shouldConfirm(dx: number, dt: number, width: number) {
  if (dx <= 0) return false;
  return dx > width / 3 || (dx > 40 && dx / Math.max(dt, 1) > 0.5);
}

/** Decide, pelos primeiros pixels, se o movimento é um arrasto horizontal para a direita (senão desiste). */
export function classify(dx: number, dy: number): 'wait' | 'go' | 'no' {
  if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return 'wait';
  return dx > 0 && dx > Math.abs(dy) * 1.5 ? 'go' : 'no';
}

export function isStandalone(w: Window = window) {
  return !!(w.matchMedia?.('(display-mode: standalone)').matches || (w.navigator as Navigator & { standalone?: boolean }).standalone);
}

export function installSwipeBack(w: Window = window) {
  if (!isStandalone(w)) return () => {};
  const d = w.document;
  let st: { x: number; y: number; t: number; state: 'wait' | 'go'; back: () => void; dx: number } | null = null;
  let host: HTMLElement | null = null; // a tela que acompanha o dedo
  let ind: HTMLDivElement | null = null;
  const show = (dx: number) => {
    if (!ind) {
      ind = d.createElement('div');
      ind.className = 'swipe-back';
      ind.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      d.body.appendChild(ind);
    }
    const p = Math.min(1, dx / (w.innerWidth / 3));
    ind.style.transform = `translate(${Math.min(dx, w.innerWidth / 3) * 0.5 - 40}px, -50%) scale(${0.6 + p * 0.5})`;
    ind.style.opacity = String(0.3 + p * 0.7);
    ind.classList.toggle('ready', p >= 1);
    if (host) host.style.transform = `translateX(${dx * 0.35}px)`;
  };
  const reset = () => {
    const el = ind;
    ind = null;
    if (el) {
      el.style.transition = 'transform .18s, opacity .18s';
      el.style.opacity = '0';
      el.style.transform = 'translate(-40px, -50%) scale(.6)';
      w.setTimeout(() => el.remove(), 200);
    }
    const scr = host;
    host = null;
    if (scr) {
      scr.style.transition = 'transform .18s';
      scr.style.transform = '';
      w.setTimeout(() => (scr.style.transition = ''), 200);
    }
  };
  const start = (e: TouchEvent) => {
    st = null;
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    if (t.clientX > EDGE) return;
    const a = activeBack(d);
    if (!a) return;
    host = a.host;
    st = { x: t.clientX, y: t.clientY, t: e.timeStamp, state: 'wait', back: a.back, dx: 0 };
  };
  const move = (e: TouchEvent) => {
    if (!st) return;
    const t = e.touches[0];
    const dx = t.clientX - st.x, dy = t.clientY - st.y;
    if (st.state === 'wait') {
      const c = classify(dx, dy);
      if (c === 'no') { st = null; return; }
      if (c === 'wait') return;
      st.state = 'go';
    }
    if (e.cancelable) e.preventDefault(); // o arrasto é nosso: nada de rolar a tela junto
    st.dx = Math.max(0, dx);
    show(st.dx);
  };
  const end = (e: TouchEvent) => {
    if (!st) return;
    const s = st;
    st = null;
    if (s.state !== 'go') return;
    const ok = shouldConfirm(s.dx, e.timeStamp - s.t, w.innerWidth);
    reset();
    if (ok) s.back();
  };
  const cancel = () => { if (st?.state === 'go') reset(); st = null; };
  w.addEventListener('touchstart', start, { passive: true });
  w.addEventListener('touchmove', move, { passive: false });
  w.addEventListener('touchend', end, { passive: true });
  w.addEventListener('touchcancel', cancel, { passive: true });
  return () => {
    w.removeEventListener('touchstart', start);
    w.removeEventListener('touchmove', move);
    w.removeEventListener('touchend', end);
    w.removeEventListener('touchcancel', cancel);
  };
}

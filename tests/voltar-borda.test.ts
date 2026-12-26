/** Pedido 270: arrastar da borda esquerda para voltar (só no app instalado, só nas telas com a seta). */
import { describe, expect, it } from 'vitest';
import fs from 'fs';
import { EDGE, classify, isStandalone, shouldConfirm } from '../src/ui/swipeBack';

describe('pedido 270: gesto de voltar pela borda', () => {
  it('começa só na faixa de ~24px da borda', () => expect(EDGE).toBe(24));
  it('só vale movimento predominantemente horizontal para a direita', () => {
    expect(classify(4, 3)).toBe('wait');
    expect(classify(30, 5)).toBe('go');
    expect(classify(12, 30)).toBe('no'); // rolagem vertical continua normal
    expect(classify(-20, 2)).toBe('no');
    expect(classify(20, 16)).toBe('no'); // diagonal: não é nosso
  });
  it('confirma depois de 1/3 da largura ou num flick rápido; soltando antes, volta pro lugar', () => {
    expect(shouldConfirm(140, 600, 390)).toBe(true);
    expect(shouldConfirm(100, 600, 390)).toBe(false);
    expect(shouldConfirm(80, 90, 390)).toBe(true); // flick
    expect(shouldConfirm(30, 20, 390)).toBe(false);
  });
  it('só no app instalado (no Safari comum o iPhone já tem o gesto)', () => {
    const w = (standalone: boolean, nav = false) => ({ matchMedia: () => ({ matches: standalone }), navigator: { standalone: nav } }) as unknown as Window;
    expect(isStandalone(w(false))).toBe(false);
    expect(isStandalone(w(true))).toBe(true);
    expect(isStandalone(w(false, true))).toBe(true);
  });
  it('usa o mesmo onBack da seta (Header) e é ligado no início do app', () => {
    const app = fs.readFileSync('src/ui/App.tsx', 'utf8');
    expect(app).toMatch(/useSwipeBack\(onBack, ref\)/);
    expect(fs.readFileSync('src/main.tsx', 'utf8')).toMatch(/installSwipeBack\(\)/);
    // a mesa não tem Header: o gesto não faz nada na partida
    expect(fs.readFileSync('src/ui/Table.tsx', 'utf8')).not.toMatch(/<Header /);
  });
});

describe('pedido 271: grade de prêmios da trilha', () => {
  it('nome embaixo da imagem em até 2 linhas, imagem contida, descrição inteira', () => {
    const css = fs.readFileSync('src/ui/v127.css', 'utf8');
    expect(css).toMatch(/\.trail-prizes \.tp \.tp-icon \{[^}]*overflow: hidden !important/);
    expect(css).toMatch(/\.trail-prizes \.tp \.tp-label \{[^}]*-webkit-line-clamp: 2/);
    expect(css).toMatch(/\.ev-sub small \{[^}]*-webkit-line-clamp: unset !important/);
  });
});

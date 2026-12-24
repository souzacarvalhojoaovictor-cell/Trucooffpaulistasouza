import { describe, expect, it } from "vitest";

describe('pedido 123: letreiro de notícias', () => {
  it('natal mostra o atual e o próximo; réveillon só ele; fora da época, nada', async () => {
    const { eventNews } = await import('../src/state/event');
    const n = eventNews(new Date(2026, 11, 23));
    expect(n.map((x) => x.phase)).toEqual(['natal', 'reveillon']);
    expect(n[0].text).toContain('até 30/12');
    expect(eventNews(new Date(2027, 0, 3)).map((x) => x.text)).toEqual(['Evento de Ano Novo no Boteco até 06/01']);
    expect(eventNews(new Date(2026, 10, 25))[0].current).toBe(false);
    expect(eventNews(new Date(2026, 5, 10))).toEqual([]);
  });
});

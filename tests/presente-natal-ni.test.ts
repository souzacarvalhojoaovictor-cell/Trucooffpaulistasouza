/** Pedidos 272/273: presente de Natal da @nineiva (e o mesmo para a conta de teste). Só hashes aqui, nunca o código. */
import { afterEach, describe, expect, it } from 'vitest';
import fs from 'fs';
import { GIFT_CODES, NATAL_GIFT_CHESTS, NATAL_GIFT_COINS, NATAL_GIFT_ITEMS, applyGift, checkGiftHash, hashGiftUser } from '../src/state/gifts';
import { setFlagUid } from '../src/avatar/v2/flag';
import { defaultSave as newSave } from '../src/state/store';

const natal = GIFT_CODES.filter((g) => g.reward === 'natal-ni');
const ni = natal.find((g) => g.onlyUser)!;
const teste = natal.find((g) => g.onlyTest)!;
const ok = async () => 'ok' as const;

afterEach(() => setFlagUid(null));

describe('pedido 272: código de Natal da @nineiva', () => {
  it('existem os dois códigos, de uso único no jogo inteiro, com o bilhete cifrado', () => {
    expect(natal).toHaveLength(2);
    for (const g of natal) {
      expect(g.global).toBe(true);
      expect(g.note && g.note.length > 100).toBe(true);
    }
  });
  it('vale só para a conta nineiva (as outras contas veem código inválido)', async () => {
    expect(ni.onlyUser).toBe(await hashGiftUser('nineiva'));
    expect((await checkGiftHash(newSave(), ni.hash, undefined, ok, 'souza')).ok).toBe(false);
    expect((await checkGiftHash(newSave(), ni.hash, undefined, ok)).ok).toBe(false);
    const r = await checkGiftHash(newSave(), ni.hash, undefined, ok, 'NineIva');
    expect(r.ok).toBe(true);
  });
  it('entrega todos os cosméticos do Natal + moedas e baús da trilha, mesmo fora do evento', async () => {
    const r = await checkGiftHash(newSave(), ni.hash, undefined, ok, 'nineiva');
    if (!r.ok) throw new Error(r.error);
    const ids = r.items.map((i) => i.id);
    for (const id of ['phrases:natal', 'suits:natal', 'team:duendes', 'front:natal', 'name:natal', 'frame:natal', 'avatar:natal-gorro', 'kit:natal', 'title:ajudante-noel', 'shout:natal', 'back:natal-treno', 'table:natal', 'back:natal']) expect(ids).toContain(id);
    expect(ids).toEqual(NATAL_GIFT_ITEMS());
    expect(r.natal).toBe(true);
    expect(r.coins).toBe(NATAL_GIFT_COINS());
    expect(r.chests).toEqual(['incomum', 'raro', 'lendario']);
    const s = applyGift(newSave(), r);
    for (const id of ids) expect(s.owned).toContain(id);
    expect(s.redeemed).toContain(ni.hash);
    expect(s.coins).toBe(newSave().coins + NATAL_GIFT_COINS());
    expect((s.chests ?? []).length).toBe(NATAL_GIFT_CHESTS().length);
    // uso único
    expect((await checkGiftHash(s, ni.hash, undefined, ok, 'nineiva')).ok).toBe(false);
    // sem internet/conta, não entrega (a trava é na nuvem)
    expect((await checkGiftHash(newSave(), ni.hash, undefined, async () => 'offline' as const, 'nineiva')).ok).toBe(false);
  });
  it('não usa a data do evento', () => {
    const src = fs.readFileSync('src/state/gifts.ts', 'utf8');
    expect(src).not.toMatch(/eventPhase/);
  });
});

describe('pedido 273: o mesmo código para a conta de teste', () => {
  it('só a conta de teste resgata, com os mesmos itens', async () => {
    expect((await checkGiftHash(newSave(), teste.hash, undefined, ok, 'teste')).ok).toBe(false);
    setFlagUid('ceNPAXGhZHcbXaOq3UT6rUPgfLM2');
    const r = await checkGiftHash(newSave(), teste.hash, undefined, ok, 'teste');
    if (!r.ok) throw new Error(r.error);
    expect(r.items.map((i) => i.id)).toEqual(NATAL_GIFT_ITEMS());
    expect(r.natal).toBe(true);
    // a conta de teste não resgata o código da Nicole
    expect((await checkGiftHash(newSave(), ni.hash, undefined, ok, 'nineiva')).ok).toBe(false);
  });
});

describe('pedido 273: animação do presente', () => {
  it('a tela de Natal tem neve, folha vermelha, frases formadas por flocos, trenó e a lista com o botão de fechar', () => {
    const src = fs.readFileSync('src/ui/screens/NatalGift.tsx', 'utf8');
    for (const k of ['ng-snow', 'ng-paper', 'ng-flakes', 'ng-sleigh', 'ng-list', 'Fechar', 'Toque para pular']) expect(src).toContain(k);
    expect(fs.readFileSync('src/ui/screens/Redeem.tsx', 'utf8')).toMatch(/r\.natal/);
  });
});

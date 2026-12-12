/**
 * Guia de estilo "Cassino Clássico" (/dev/estilo, só em desenvolvimento):
 * cores, fontes, botões, painéis, cartas, molduras e avatar de exemplo.
 */
import { ChartBar, Eye, Flag, ShoppingBagOpen, Trophy } from '@phosphor-icons/react';
import type { Card } from '../../engine/cards';
import type { SaveData } from '../../state/store';
import { CardBack, CardView } from '../CardView';
import { Avatar, Coins, PlayerName, RarityTag } from '../common';
import { itemsOf } from '../../state/catalog';
import { ChipIcon, ChipStack, Logo, Stars } from '../design';

const C = (rank: Card['rank'], suit: Card['suit']): Card => ({ rank, suit });
const VIRA = C('3', 'o');

const SWATCHES: [string, string][] = [
  ['feltro', 'radial-gradient(#1a5a40,#0f3d2e 60%,#0a2a20)'],
  ['madeira', 'linear-gradient(160deg,#6b3a1c,#4a2511 40%,#2b1408)'],
  ['ouro', 'linear-gradient(180deg,#f3d98b,#c9a04a 55%,#8a6a25)'],
  ['marfim', '#f5ebd7'],
  ['tinta', 'rgba(18,21,18,.85)'],
  ['vinho', '#7a1f2b'],
  ['esmeralda', '#1f7a4d'],
  ['naipe vermelho', '#c8102e'],
];

export function StyleGuide({ save }: { save: SaveData }) {
  return (
    <div className="screen styleguide">
      <Logo />
      <section>
        <h3>Cores</h3>
        <div className="sg-swatches">
          {SWATCHES.map(([n, bg]) => (
            <div key={n} className="sg-swatch" style={{ background: bg, color: n === 'marfim' ? '#121512' : undefined, textShadow: n === 'marfim' ? 'none' : undefined }}>
              {n}
            </div>
          ))}
        </div>
      </section>
      <section>
        <h3>Tipografia</h3>
        <h1 style={{ margin: 0 }}>Playfair Display</h1>
        <h2 style={{ margin: 0 }}>Título de tela</h2>
        <p style={{ margin: 0 }}>Manrope para interface. Placar com números tabulares: <span className="tabnum">0123456789</span></p>
      </section>
      <section>
        <h3>Botões</h3>
        <div className="sg-row">
          <button className="btn big primary shine">JOGAR</button>
          <button className="btn big gold">APOSTADO</button>
        </div>
        <div className="sg-row" style={{ marginTop: 10 }}>
          <button className="btn primary">Aceitar</button>
          <button className="btn danger">Correr</button>
          <button className="btn secondary">Inventário</button>
          <button className="btn">
            <ShoppingBagOpen size={20} weight="duotone" /> Loja
          </button>
          <button className="btn" disabled>
            Desligado
          </button>
        </div>
      </section>
      <section>
        <h3>Ícones e moedas</h3>
        <div className="sg-row">
          <ChartBar size={28} weight="duotone" color="#f3d98b" />
          <Trophy size={28} weight="duotone" color="#f3d98b" />
          <Eye size={28} weight="duotone" color="#f3d98b" />
          <Flag size={28} weight="duotone" color="#f3d98b" />
          <ChipIcon size={30} />
          <ChipIcon size={30} tone="wine" />
          <ChipIcon size={30} tone="emerald" />
          <Coins n={1250} pill />
          <ChipStack stake={5} />
          <ChipStack stake={25} />
          <ChipStack stake={100} />
          <Stars n={3} />
        </div>
      </section>
      <section className="panel" style={{ padding: 14 }}>
        <h3 style={{ marginTop: 0 }}>Painel</h3>
        <p className="muted" style={{ margin: 0 }}>
          Fundo tinta com desfoque, borda dourada de 1 px e cantos de 18 px.
        </p>
      </section>
      <section>
        <h3>Cartas</h3>
        <div className="sg-row sg-cards">
          <CardView card={C('4', 'p')} vira={VIRA} highlight />
          <CardView card={C('4', 'c')} vira={VIRA} highlight />
          <CardView card={C('A', 'e')} vira={VIRA} />
          <CardView card={C('K', 'o')} vira={VIRA} front="front:real" suits="suits:classicos" />
          <CardView card={C('4', 'p')} vira={VIRA} highlight kit={{ kit: 'kit:realeza', map: [0, 1, 2, 3] }} />
          <div style={{ width: 58 }}><CardBack /></div>
          <div style={{ width: 58 }}><CardBack back="back:ouro" /></div>
          <div style={{ width: 58 }}><CardBack back="back:naipes" /></div>
        </div>
      </section>
      <section>
        <h3>Avatares e molduras</h3>
        <div className="sg-row">
          <Avatar id={save.profile?.avatar ?? 'av01'} size={64} />
          <Avatar id="av05" size={64} frame="frame:bronze" />
          <Avatar id="av06" size={64} frame="frame:ouro" />
          <Avatar id="av65" size={64} frame="frame:chamas" />
          <Avatar id="av66" size={64} frame="frame:cartas" />
        </div>
        <div className="sg-row" style={{ marginTop: 10 }}>
          <PlayerName name="Marfim" />
          <PlayerName name="Pôr do Sol" fx="name:por-do-sol" />
          <PlayerName name="Neon" fx="name:neon" />
          <PlayerName name="Brilho de Ouro" fx="name:ouro" />
          <RarityTag rarity="comum" />
          <RarityTag rarity="incomum" />
          <RarityTag rarity="raro" />
          <RarityTag rarity="epico" />
          <RarityTag rarity="lendario" />
        </div>
      </section>
      <section id="nomes-molduras">
        <h3>Teste visual: todos os nomes × molduras (como na mesa)</h3>
        <div className="felt sg-felt">
          {itemsOf('name').flatMap((nm, i) =>
            itemsOf('frame').map((fr, j) => (
              <div key={nm.id + fr.id} className="seat sg-seat" data-name={nm.id} data-frame={fr.id}>
                <span className="seat-avatar">
                  <Avatar id={`av${String(((i * 15 + j) % 12) + 1).padStart(2, '0')}`} size={44} frame={fr.id} team="them" />
                </span>
                <PlayerName name={nm.name} fx={nm.id} />
              </div>
            )),
          )}
        </div>
      </section>
      <section id="manilhas-mao">
        <h3>Manilhas na mão (vira K: manilha A)</h3>
        <div className="hand sg-hand">
          {(['o', 'e', 'c', 'p'] as const).map((suit, i) => (
            <div key={suit} className="hand-slot" style={{ ['--i' as string]: i, ['--n' as string]: 4 } as React.CSSProperties}>
              <CardView card={C('A', suit)} vira={C('K', 'c')} highlight onClick={() => {}} />
            </div>
          ))}
        </div>
      </section>
      <section id="kits-novos" className="sg-kits">
        <h3>Kits de manilha · novo padrão (vira 3: manilha 4, Zap 4♣)</h3>
        {['kit:bichos', 'kit:viking', 'kit:espacial', 'kit:mitologia'].map((kit) => (
          <div key={kit} className="sg-kit" data-kit={kit}>
            <h4>{kit.slice(4)}</h4>
            <div className="sg-kit-row hand-size">
              {(['o', 'e', 'c', 'p'] as const).map((suit) => (
                <div key={suit} style={{ width: 88 }}>
                  <CardView card={C('4', suit)} vira={VIRA} highlight kit={{ kit, map: [0, 1, 2, 3] }} />
                </div>
              ))}
            </div>
            <div className="sg-kit-row table-size">
              {(['o', 'e', 'c', 'p'] as const).map((suit) => (
                <div key={suit} style={{ width: 48 }}>
                  <CardView card={C('4', suit)} vira={VIRA} highlight kit={{ kit, map: [0, 1, 2, 3] }} />
                </div>
              ))}
              {(['front:marfim', 'front:gigante'] as const).map((front) => (
                <div key={front} style={{ width: 48 }}>
                  <CardView card={C('4', 'c')} vira={VIRA} front={front} kit={{ kit, map: [0, 1, 2, 3] }} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

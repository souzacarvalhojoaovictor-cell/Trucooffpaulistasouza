/**
 * Pedido 82 (só em desenvolvimento, /dev/fundador): folha para os prints de aprovação.
 *  ?p=itens&de=0&ate=7  → miniatura + aplicado de cada item Fundador
 *  ?p=barra             → barra com 1 e com 3 presentes + a lista
 *  ?p=grito&e=fundador|dama&lvl=3  → um grito parado (o print congela os quadros)
 *  ?p=revelar           → revelação do Kit Fundador
 */
import { DAMA_ITEMS, DEV_TITLE, FUNDADOR_ITEMS } from '../../state/catalog';
import type { PendingPresent } from '../../state/founders';
import type { SaveData } from '../../state/store';
import { DamaPetalRain, FundadorEntrance } from '../damaPetals';
import { ManilhaFx, manilhaFxFor, ZapScene } from '../manilhaFx';
import { DamaShout, FundadorShout } from '../ShoutSpecial';
import { GiftList, GiftReveal, GiftStrip } from './GiftBar';
import { PreviewTable } from './ItemPreview';
import { CANDIDATES, CandName } from '../inkCandidates';
import { DamaGift } from './DamaGift';
import { ShelfItem } from './Shop';
import { Scoreboard } from '../Scoreboard';
import { Avatar, PlayerName } from '../common';
import { useEffect, useState } from 'react';

export function FundadorSheet({ save }: { save: SaveData }) {
  const q = new URLSearchParams(location.search);
  const p = q.get('p') ?? 'itens';
  const all = q.get('e') === 'dama' ? DAMA_ITEMS : [...FUNDADOR_ITEMS, DEV_TITLE];
  if (p === 'placar') return <PlacarDemo />;
  // pedido 108: folha do nome do Fundador (plaquinha da mesa e cartão grande)
  if (p === 'nome111') return <Nome111 />;
  if (p === 'fontes117') return <Fontes117 />;
  if (p === 'nomes112') return <Nomes112 />;
  if (p === 'nome108') {
    const v = q.get('v') ?? 'A';
    const it = all.find((x) => x.id === 'name:fundador')!;
    return (
      <div className={`screen game n108-${v}`} style={{ padding: 16, display: 'grid', gap: 16, justifyItems: 'center', background: 'radial-gradient(ellipse at 50% 30%, #1a2a5a, #070b1a)' }}>
        <div className="me-area" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="me-avatar"><Avatar id="fundador" size={40} frame="frame:fundador" team="us" /></span>
          <span className="team-plate us"><span className="plate-name"><PlayerName name="Souza" fx="name:fundador" /></span></span>
        </div>
        <div className="shelf nm-big" style={{ display: 'block', width: 170 }}>
          <ShelfItem it={it} save={save} onOpen={() => undefined} footer={<small>Tinta de Ata</small>} />
        </div>
        <div className="nm-big" style={{ fontSize: 34 }}><PlayerName name="Souza" fx="name:fundador" /></div>
      </div>
    );
  }
  if (p === 'barra') {
    const list: PendingPresent[] = [
      { key: 'k', source: 'kit', title: 'Kit Fundador', sub: 'Kit completo + título Desenvolvedor' },
      { key: 'a', source: 'amigo', title: 'Presente de @camara', sub: '100 moedas', gift: { id: 'a', from: 'camara', to: 'souza', kind: 'coins', amount: 100, created: '' } },
      { key: 'b', source: 'amigo', title: 'Presente de @nineiva', sub: '1 Baú Comum', gift: { id: 'b', from: 'nineiva', to: 'souza', kind: 'chest', amount: 1, created: '' } },
    ];
    return (
      <div className="screen fund-sheet" style={{ padding: 16, gap: 14, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <small style={{ opacity: 0.7 }}>1 presente</small>
        <GiftStrip count={1} onClick={() => undefined} />
        <small style={{ opacity: 0.7, marginTop: 10 }}>3 presentes</small>
        <GiftStrip count={3} onClick={() => undefined} />
        <GiftList list={[...list.map((e) => ({ ...e, claimed: false })), ...list.slice(1).map((e) => ({ ...e, key: e.key + 'x', claimed: true }))]} onClaim={() => undefined} onClose={() => undefined} />
      </div>
    );
  }
  if (p === 'revelar')
    return <GiftReveal r={{ title: 'Kit Fundador', sub: 'Obrigado por estar aqui desde a versão beta.', kit: true, items: all, coins: 0, chests: 0 }} save={save} onEquipAll={() => undefined} onClose={() => undefined} />;
  if (p === 'grito') {
    const lvl = Number(q.get('lvl') ?? 3);
    const text = lvl >= 12 ? 'DOZE!' : lvl >= 9 ? 'NOVE!' : lvl >= 6 ? 'SEIS!' : 'TRUCO!';
    const C = q.get('e') === 'dama' ? DamaShout : FundadorShout;
    return (
      <div className="game" style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #1f6b45, #0b2a1c)' }}>
        <C lvl={lvl} text={text} who="Você pediu" ours />
      </div>
    );
  }
  if (p === 'presente')
    return <DamaGift items={DAMA_ITEMS} message="Para a dona do meu coração." save={save} onEquipAll={() => undefined} onClose={() => undefined} />;
  if (p === 'entrada')
    return (
      <div className="game" style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #1f6b45, #0b2a1c)' }}>
        {q.get('e') === 'dama' ? <DamaPetalRain /> : <FundadorEntrance />}
      </div>
    );
  if (p === 'zap') {
    const fx = manilhaFxFor(q.get('e') === 'dama' ? 'kit:dama' : 'kit:fundador', q.get('z') !== '0', (q.get('s') ?? 'o') as 'o' | 'e' | 'c');
    return (
      <div className="game" style={{ position: 'fixed', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, #1f6b45, #0b2a1c)' }}>
        {fx.scene ? <ZapScene fx={fx} x={innerWidth / 2} y={innerHeight / 2} reduced={false} /> : <div style={{ position: 'absolute', left: '50%', top: '50%' }}><ManilhaFx fx={fx} reduced={false} /></div>}
      </div>
    );
  }
  const from = Number(q.get('de') ?? 0);
  const to = Number(q.get('ate') ?? all.length);
  return (
    <div className="screen fund-sheet" style={{ padding: 10, display: 'grid', gridTemplateColumns: '150px 1fr', gap: 10, alignItems: 'center', overflow: 'visible' }}>
      {all.slice(from, to).map((it) => (
        <div key={it.id} style={{ display: 'contents' }}>
          <div className="shelf" style={{ display: 'block' }}>
            <ShelfItem it={it} save={save} onOpen={() => undefined} footer={<small>{it.kind}</small>} />
          </div>
          <div className="item-detail" style={{ minWidth: 0 }}>
            <b style={{ color: '#ffe08a' }}>{it.name}</b> <small style={{ opacity: 0.7 }}>· {it.desc ?? ''}</small>
            <PreviewTable it={it} save={save} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Pedido 94 (2.5): placar da Ata — marca um ponto depois de 600 ms (us) e põe a mão de 11 no outro lado. */
function PlacarDemo() {
  const [us, setUs] = useState(Number(new URLSearchParams(location.search).get('us') ?? 4));
  useEffect(() => {
    const t = window.setTimeout(() => setUs((x) => x + 1), 600);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="screen game" style={{ padding: 16 }}>
      <Scoreboard
        board={new URLSearchParams(location.search).get('b') ?? 'board:fundador'}
        us={us}
        them={11}
        usName="Fundadores"
        themName="Eles"
        usCls="team-fundador"
        mid={
          <>
            <div className="hand-value v1">Vale 1</div>
            <div className="round-dots" aria-label="Rodadas">
              <i className="dot won" />
              <i className="dot" />
              <i className="dot" />
            </div>
          </>
        }
      >
        <button className="btn icon pause-btn" aria-label="Pausa">II</button>
      </Scoreboard>
    </div>
  );
}

/** Pedido 111.3: folha da escrita letra por letra (monta depois que a fonte carregou). */
function Nome111() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setOn(true), 1500);
    return () => window.clearTimeout(t);
  }, []);
  if (!on) return <div className="screen game" style={{ background: '#0b1226' }} />;
  return (
    <div className="screen game" style={{ padding: 16, display: 'grid', gap: 18, justifyItems: 'center', alignContent: 'start', background: 'radial-gradient(ellipse at 50% 30%, #1d3a2a, #0b1a12)' }}>
      <div className="me-area" style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8 }}>
        <span className="me-avatar"><Avatar id="fundador" size={40} frame="frame:fundador" team="us" /></span>
        <span className="team-plate us"><span className="plate-name"><PlayerName name="Souza" fx="name:fundador" /></span></span>
      </div>
      <div className="nm-big" style={{ fontSize: 40 }}><PlayerName name="Fundador" fx="name:fundador" /></div>
    </div>
  );
}

/** Pedido 112: nomes com enfeite nas linhas de lista e no perfil. */
function Nomes112() {
  const rows: [string, string][] = [['Souza', 'name:fundador'], ['camara', 'name:coroa-fogo'], ['Lenda', 'name:fogo'], ['nineiva', 'name:dama'], ['Joana', 'name:neon']];
  return (
    <div className="screen" style={{ padding: 12, display: 'grid', gap: 6, alignContent: 'start', background: '#0b1a12' }}>
      <ol className="fr-list" style={{ margin: 0, padding: 0 }}>
        {rows.map(([n, fx], i) => (
          <li key={n} style={{ listStyle: 'none', marginBottom: 6 }}>
            <button className="fr-row">
              <span className={`fr-pos p${i + 1}`}>{i + 1}</span>
              <Avatar id="av02" size={44} />
              <span className="fr-name"><PlayerName name={n} fx={fx} /><small>@{n.toLowerCase()}</small></span>
            </button>
          </li>
        ))}
      </ol>
      {rows.slice(0, 3).map(([n, fx]) => (
        <div key={n} className="pvs-id"><h3><PlayerName name={n} fx={fx} /></h3></div>
      ))}
    </div>
  );
}

/** Pedido 117: 3 fontes de assinatura com floreios próprios + "Fundadores" do placar em cada uma. */
function Fontes117() {
  const base = import.meta.env.BASE_URL;
  const css = CANDIDATES.map((c) => `@font-face{font-family:'Cand ${c.name}';src:url(${base}fonts/cand/${c.file});font-feature-settings:'${c.tag}' 1;}
.cand-${c.id} .bd-fundador .score small.team-fundador{font-family:'Cand ${c.name}',cursive;font-feature-settings:'${c.tag}' 1;}`).join('\n');
  return (
    <div className="screen game f117" style={{ padding: '8px 10px', display: 'grid', gap: 10, alignContent: 'start', background: 'radial-gradient(ellipse at 50% 30%, #1a2a5a, #070b1a)' }}>
      <style>{css}</style>
      {CANDIDATES.map((c, i) => (
        <section key={c.id} className={`cand-${c.id}`} style={{ display: 'grid', gap: 2 }}>
          <small style={{ color: '#9fb0d8' }}>{String.fromCharCode(65 + i)}) {c.name} — {c.note}</small>
          <Scoreboard board="board:fundador" us={4} them={7} usName="Fundadores" themName="Eles" usCls="team-fundador" mid={<div className="hand-value v1">Vale 1</div>}>
            <button className="btn icon pause-btn" aria-label="Pausa">II</button>
          </Scoreboard>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '0 18px', paddingLeft: 6 }}>
            {['Souza', 'Ni Neiva', 'Camara'].map((n) => <CandName key={n} file={c.file} tag={c.tag} text={n} size={40} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

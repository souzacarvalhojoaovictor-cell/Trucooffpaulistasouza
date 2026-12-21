import { useState } from 'react';
import { RIVALS, rivalRecord, rivalsBeaten, type Rival } from '../../state/rivals';
import type { SaveData } from '../../state/store';
import { Header } from '../App';
import { Avatar, OnTop, PlayerName } from '../common';
import { FloatingDecor } from '../design';

/** Rivais fixos (pedido 32.5): lista com confronto e ficha de cada um. */
export function RivalsScreen({ save, onBack }: { save: SaveData; onBack: () => void }) {
  const [open, setOpen] = useState<Rival | null>(null);
  return (
    <div className="screen decor rivals-screen">
      <FloatingDecor />
      <Header title="Rivais" onBack={onBack} />
      <p className="small muted center">
        Eles aparecem sempre no Normal, Apostado e Ranqueado. Vencidos: {rivalsBeaten(save)}/{RIVALS.length}
      </p>
      <div className="rival-list">
        {RIVALS.map((r) => {
          const rec = rivalRecord(save, r.id);
          const met = rec.w + rec.l > 0;
          return (
            <button key={r.id} className={`rival-row${met ? '' : ' unmet'}`} onClick={() => setOpen(r)}>
              <Avatar id={r.avatar} frame={r.frame} size={52} />
              <span className="rv-name">
                <PlayerName name={r.name} fx={r.nameFx} />
                <small>{r.nick}</small>
              </span>
              <span className="rv-score">
                {met ? (
                  <>
                    <b className="w">{rec.w}</b>
                    <i>x</i>
                    <b className="l">{rec.l}</b>
                  </>
                ) : (
                  <small>Ainda não jogou</small>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {open && <RivalSheet save={save} rival={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function RivalSheet({ save, rival: r, onClose }: { save: SaveData; rival: Rival; onClose: () => void }) {
  const rec = rivalRecord(save, r.id);
  const games = rec.w + rec.l;
  const pct = games ? Math.round((rec.w / games) * 100) : 0;
  const trait = (v: number, lo: string, mid: string, hi: string) => (v < -0.02 ? lo : v > 0.02 ? hi : mid);
  return (
    <OnTop>
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal rival-sheet" onClick={(e) => e.stopPropagation()}>
        <Avatar id={r.avatar} frame={r.frame} size={96} />
        <h3>
          <PlayerName name={r.name} fx={r.nameFx} />
        </h3>
        <small className="muted">{r.nick}</small>
        <p className="rv-pers">{r.personality}</p>
        <div className="rv-traits">
          <span>Truco: {trait(r.style.truco, 'grita muito', 'na média', 'só com jogo')}</span>
          <span>Blefe: {r.style.bluff >= 1.3 ? 'muito' : r.style.bluff <= 0.6 ? 'quase nunca' : 'às vezes'}</span>
          <span>Aceita: {trait(r.style.accept, 'quase tudo', 'na média', 'corre fácil')}</span>
        </div>
        <div className="stats-hero">
          <div>
            <b>{rec.w}</b>
            <small>vitórias suas</small>
          </div>
          <div>
            <b>{rec.l}</b>
            <small>derrotas</small>
          </div>
          <div>
            <b>{pct}%</b>
            <small>aproveitamento</small>
          </div>
        </div>
        <p className="small muted">"{r.lines.hello[0]}"</p>
        <button className="btn" onClick={onClose}>
          Fechar
        </button>
      </div>
    </div>
    </OnTop>
  );
}

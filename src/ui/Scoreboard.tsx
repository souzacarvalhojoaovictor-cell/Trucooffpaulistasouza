import { FitText } from './FitText';
/**
 * Placar de cima com o item da categoria Placar (pedido 63): fundo, números e moldura do item,
 * animação ao pontuar (raro+), na mão de 11 (épico+), efeito contínuo e cena de vitória (lendário+).
 * Os nomes continuam vindo dos Times. Só transform/opacity nas animações.
 */
import { FundadorBoardFx, FundadorCrest } from './fundadorArt';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { itemById } from '../state/catalog';
import { DamaBoardFx , DamaCrest } from './damaArt';

interface Props {
  board?: string;
  us: number;
  them: number;
  usName: ReactNode;
  themName: ReactNode;
  usCls?: string;
  themCls?: string;
  mid?: ReactNode;
  won?: boolean;
  children?: ReactNode;
}

const RANK: Record<string, number> = { comum: 0, incomum: 1, raro: 2, epico: 3, lendario: 4, mitico: 5, fundador: 5, dama: 5 };

export function boardLevel(board?: string): number {
  const it = board ? itemById(board) : undefined;
  return it?.kind === 'board' ? RANK[it.rarity] ?? 0 : 0;
}

export function Scoreboard({ board = 'board:madeira', us, them, usName, themName, usCls = '', themCls = '', mid, won, children }: Props) {
  const it = itemById(board);
  const fx = it?.kind === 'board' ? it.fx ?? 'bd-madeira' : 'bd-madeira';
  const lvl = boardLevel(board);
  const prev = useRef<[number, number]>([us, them]);
  const [pop, setPop] = useState<{ side: 'us' | 'them'; n: number } | null>(null);
  useEffect(() => {
    const [pu, pt] = prev.current;
    prev.current = [us, them];
    if (lvl < 2) return;
    const side = us > pu ? 'us' : them > pt ? 'them' : null;
    if (!side) return;
    setPop((p) => ({ side, n: (p?.n ?? 0) + 1 }));
    const t = window.setTimeout(() => setPop(null), 1400);
    return () => window.clearTimeout(t);
  }, [us, them, lvl]);
  const at11 = lvl >= 3 && (us === 11 || them === 11);
  const cell = (side: 'us' | 'them', name: ReactNode, cls: string, v: number) => (
    <div className={`score ${side} ${pop?.side === side ? 'scored' : ''} ${v === 11 ? 'on11' : ''}`}>
      {lvl >= 2 && <i className="bd-deco" aria-hidden />}
      <small className={cls}>
        <FitText min={7}>{name}</FitText>
      </small>
      <b key={pop?.side === side ? `p${pop.n}` : 'v'} className={pop?.side === side ? 'pop' : ''}>
        {v}
      </b>
    </div>
  );
  return (
    <div className={`scorebar ${fx} bd-l${lvl} ${at11 ? 'at11' : ''} ${won && lvl >= 4 ? 'won' : ''}`}>
      {lvl >= 4 && <i className="bd-fx" aria-hidden />}
      {fx === 'bd-dama' && <DamaBoardFx />}
      {fx === 'bd-fundador' && <FundadorBoardFx />}
      {cell('us', usName, usCls, us)}
      <div className="score-mid">
        {fx === 'bd-fundador' && <FundadorCrest />}
        {fx === 'bd-dama' && <DamaCrest />}
        {mid}
      </div>
      {cell('them', themName, themCls, them)}
      {children}
      {won && lvl >= 4 && (
        <div className="bd-win" aria-hidden>
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} style={{ ['--k' as string]: i }} />
          ))}
        </div>
      )}
    </div>
  );
}

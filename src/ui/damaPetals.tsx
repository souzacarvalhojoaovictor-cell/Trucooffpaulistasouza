/** Pedido 79: chuva de pétalas rosa por ~3 s no início da partida quando há uma Primeira Dama na mesa. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { WaxSeal } from './fundadorArt';

export const PETAL_MS = 3200;

/** Liga uma vez por partida (por montagem da mesa); não repete a cada mão. */
export function useDamaPetals(active: boolean): boolean {
  return useMatchEntrance(active ? 'dama' : null) === 'dama';
}

/**
 * Pedido 82: efeito de entrada da partida (uma vez por montagem da mesa). Pétalas da Primeira Dama
 * ganham do selo do Fundador; se a Primeira Dama aparecer depois do selo começar, troca para as pétalas.
 */
export function useMatchEntrance(kind: 'dama' | 'fundador' | null, delay = 0): 'dama' | 'fundador' | null {
  const started = useRef<'dama' | 'fundador' | null>(null);
  const [on, setOn] = useState<'dama' | 'fundador' | null>(null);
  useEffect(() => {
    if (!kind || started.current === 'dama' || started.current === kind) return;
    started.current = kind;
    // pedido 119: com chefão, a entrada espera a apresentação dele terminar
    const t0 = setTimeout(() => setOn(kind), delay);
    const t = setTimeout(() => setOn(null), delay + PETAL_MS);
    return () => { clearTimeout(t0); clearTimeout(t); };
  }, [kind]);
  return on;
}

/** Pedido 82: entrada do Fundador — o selo de cera desce e carimba, com brilho esmeralda. */
export function FundadorEntrance() {
  return (
    <div className="fund-entrance" aria-hidden>
      <i className="fe-glow" />
      <i className="fe-ring" />
      <i className="fe-ring two" />
      {Array.from({ length: 14 }, (_, i) => (
        <i key={i} className="fe-mote" style={{ ['--a' as string]: `${i * (360 / 14)}deg` } as CSSProperties} />
      ))}
      <div className="fe-seal">
        <WaxSeal size={300} />
      </div>
      <b className="fe-text">FUNDADOR</b>
    </div>
  );
}

export function DamaPetalRain() {
  return (
    <div className="dama-rain" aria-hidden>
      {Array.from({ length: 26 }, (_, i) => (
        <b
          key={i}
          className={i % 4 === 3 ? 'dr-heart' : 'dr-petal'}
          style={{ left: `${(i * 37 + 5) % 100}%`, ['--dl' as string]: `${((i * 53) % 900) / 1000}s`, ['--du' as string]: `${1.9 + ((i * 29) % 9) / 10}s`, ['--sx' as string]: `${((i * 17) % 60) - 30}px`, ['--sc' as string]: `${0.7 + ((i * 13) % 6) / 10}` } as CSSProperties}
        />
      ))}
    </div>
  );
}

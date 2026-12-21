/** Pedido 79: chuva de pétalas rosa por ~3 s no início da partida quando há uma Primeira Dama na mesa. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';

export const PETAL_MS = 3200;

/** Liga uma vez por partida (por montagem da mesa); não repete a cada mão. */
export function useDamaPetals(active: boolean): boolean {
  const done = useRef(false);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!active || done.current) return;
    done.current = true;
    setOn(true);
    const t = setTimeout(() => setOn(false), PETAL_MS);
    return () => clearTimeout(t);
  }, [active]);
  return on;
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

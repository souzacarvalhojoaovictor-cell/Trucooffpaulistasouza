/**
 * Pedido 94 item 3: na Coleção, o kit de manilha mostra as cartas paradas; o botão "Ver animação"
 * toca a cena de manilha e, em seguida, a do zap do kit (vale para todos os kits).
 */
import { useEffect, useState } from 'react';
import { Play, X } from '@phosphor-icons/react';
import { sound } from '../../audio/sound';
import type { Card } from '../../engine/cards';
import { DEFAULT_KIT_MAP } from '../../state/catalog';
import { CardView } from '../CardView';
import { OnTop } from '../common';
import { ManilhaFx, manilhaFxFor, ZapScene } from '../manilhaFx';

const VIRA: Card = { rank: 'J', suit: 'o' };

export function KitAnimButton({ kitId, front, suits }: { kitId: string; front?: string; suits?: string }) {
  const [step, setStep] = useState<null | 'man' | 'zap'>(null);
  const fx = step ? manilhaFxFor(kitId, step === 'zap', 'c') : null;
  useEffect(() => {
    if (!fx) return;
    try {
      sound.play(fx.sound);
    } catch {
      /* sem som não quebra a prévia */
    }
    const t = window.setTimeout(() => setStep(step === 'man' ? 'zap' : null), fx.dur * 1000 + 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);
  const card: Card = step === 'zap' ? { rank: 'K', suit: 'p' } : { rank: 'K', suit: 'c' };
  const cardEl = <CardView card={card} vira={VIRA} highlight front={front} suits={suits} kit={{ kit: kitId, map: DEFAULT_KIT_MAP }} />;
  return (
    <>
      <button type="button" className="btn kit-anim-btn" onClick={(e) => { e.stopPropagation(); setStep('man'); }}>
        <Play size={16} weight="fill" /> Ver animação
      </button>
      {fx && (
        <OnTop>
          <div className="kit-anim game" role="dialog" aria-label="Animação do kit" onClick={() => setStep(null)}>
            <div className="kit-anim-felt felt">
              {fx.scene ? (
                <ZapScene key={step} fx={fx} x={innerWidth / 2} y={innerHeight / 2} reduced={false} card={cardEl} />
              ) : (
                <>
                  <div className="kit-anim-card">{cardEl}</div>
                  <div className="kit-anim-fx" key={step}>
                    <ManilhaFx fx={fx} reduced={false} />
                  </div>
                </>
              )}
            </div>
            <b className="kit-anim-label">{step === 'zap' ? 'Zap' : 'Manilha'}</b>
            <button type="button" className="kit-anim-close" aria-label="Fechar" onClick={() => setStep(null)}>
              <X size={20} weight="bold" />
            </button>
          </div>
        </OnTop>
      )}
    </>
  );
}

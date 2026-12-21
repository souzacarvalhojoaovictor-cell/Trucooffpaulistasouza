/**
 * Animações de pedido, cada uma com identidade própria e mais intensa a cada nível:
 *  TRUCO "o tapa na mesa" · SEIS "as fichas" · NOVE "a tempestade" · DOZE "é loucura".
 * Segurança: no máximo 3 clarões por segundo. Efeitos reduzidos: versão curta e estática.
 */
import { useEffect, type CSSProperties } from 'react';
import { shoutCls, ShoutEdges, ShoutSprinkle, shoutStyle, ThemedShout } from './ShoutBanner';
import { DamaShout, FundadorShout } from './ShoutSpecial';
import { itemById, shoutStructure } from '../state/catalog';

interface Props {
  value: number;
  text: string;
  who: string;
  ours: boolean;
  reduced: boolean;
  /** Grito de truco de quem pediu (pedido 61). */
  shout?: string;
}

const n = (k: number) => Array.from({ length: k }, (_, i) => i);

/** v1.27: camada por raridade do grito (vale para todos os níveis, por cima da animação própria). */
function TierFx({ tier, id }: { tier: string; id?: string }) {
  const big = tier === 'lendario' || tier === 'mitico';
  useEffect(() => {
    if (!big) return;
    const g = document.querySelector('.game');
    g?.classList.add('tfx-shake');
    const t = setTimeout(() => g?.classList.remove('tfx-shake'), 520);
    return () => {
      clearTimeout(t);
      g?.classList.remove('tfx-shake');
    };
  }, [big]);
  if (tier === 'classic' || tier === 'comum') return null;
  return (
    <div className={`tfx tfx-${tier} ${shoutCls(id)}`} aria-hidden>
      <i className="tfx-glow" />
      {(tier === 'epico' || big) && <i className="tfx-impact" />}
      {big && (
        <div className="tfx-parts">
          {n(tier === 'mitico' ? 14 : 10).map((i) => (
            <i key={i} style={{ ['--k' as string]: i } as CSSProperties} />
          ))}
        </div>
      )}
      {tier === 'mitico' && <i className="tfx-take" />}
    </div>
  );
}

export function TrucoBanner(props: Props) {
  const tier = shoutStyle(props.shout).tier;
  // pedido 82: Fundador e Primeira Dama têm estrutura própria (sem a camada genérica da raridade)
  const special = shoutStructure(itemById(props.shout ?? '')) !== 'padrao';
  return (
    <>
      <TrucoBannerInner {...props} />
      {!props.reduced && !special && <TierFx tier={tier} id={props.shout} />}
    </>
  );
}

function TrucoBannerInner({ value, text, who, ours, reduced, shout }: Props) {
  const lvl = value >= 12 ? 12 : value >= 9 ? 9 : value >= 6 ? 6 : 3;
  const tier = shoutStyle(shout).tier;
  const sh = shoutCls(shout);
  if (reduced) {
    return (
      <div className={`tb tb-static tb${lvl} ${sh} ${ours ? 'ours' : 'theirs'}`} role="alert">
        <span className="tb-word">{text}</span>
        <small className="tb-who">{who}</small>
      </div>
    );
  }
  const structure = shoutStructure(itemById(shout ?? ''));
  if (structure === 'dama') return <DamaShout lvl={lvl} text={text} who={who} ours={ours} />;
  if (structure === 'fundador') return <FundadorShout lvl={lvl} text={text} who={who} ours={ours} />;
  if (shout && (tier === 'epico' || tier === 'lendario' || tier === 'mitico')) {
    return <ThemedShout id={shout} lvl={lvl} text={text} who={who} ours={ours} />;
  }
  const fx = <ShoutSprinkle id={shout} lvl={lvl} />;
  if (lvl === 3) {
    return (
      <div className={`tb tb3 ${sh} ${ours ? 'ours' : 'theirs'}`} role="alert">
        {fx}
        <i className="tb3-dust" aria-hidden />
        <i className="tb3-dust two" aria-hidden />
        <span className="tb-word">{text}</span>
        <small className="tb-who">{who}</small>
      </div>
    );
  }
  if (lvl === 6) {
    return (
      <div className={`tb tb6 ${sh} ${ours ? 'ours' : 'theirs'}`} role="alert">
        {fx}
        <i className="tb-dim" aria-hidden />
        <div className="tb6-stack" aria-hidden>
          {n(10).map((i) => (
            <i key={i} className={`tb6-chip ${i % 2 ? 'from-r' : 'from-l'}`} style={{ ['--k' as string]: i } as CSSProperties} />
          ))}
        </div>
        <div className="tb6-coin" aria-hidden>
          <b>6</b>
        </div>
        <span className="tb-word">{text}</span>
        <small className="tb-who">{who}</small>
      </div>
    );
  }
  if (lvl === 9) {
    return (
      <div className={`tb tb9 ${sh} ${ours ? 'ours' : 'theirs'}`} role="alert">
        {fx}
        <i className="tb-dim strong" aria-hidden />
        <i className="tb9-vignette" aria-hidden />
        <svg className="tb9-bolt" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <polyline points="88,0 62,30 70,34 40,62 50,66 12,100" />
        </svg>
        <i className="tb-flash one" aria-hidden />
        <div className="tb9-word">
          <span className="tb-word">{text}</span>
          <svg className="tb9-cracks" viewBox="0 0 300 100" aria-hidden>
            <polyline points="40,0 55,35 45,55 60,100" />
            <polyline points="150,0 140,40 158,62 148,100" />
            <polyline points="250,0 236,30 252,58 240,100" />
          </svg>
          {n(9).map((i) => (
            <i key={i} className="tb9-spark" style={{ ['--k' as string]: i } as CSSProperties} aria-hidden />
          ))}
        </div>
        <small className="tb-who">{who}</small>
      </div>
    );
  }
  // DOZE: congela → 3… 6… 9… → explosão
  return (
    <div className={`tb tb12 ${sh} ${ours ? 'ours' : 'theirs'}`} role="alert">
        {fx}
      <i className="tb12-freeze" aria-hidden />
      <div className="tb12-count" aria-hidden>
        <b className="c1">3…</b>
        <b className="c2">6…</b>
        <b className="c3">9…</b>
      </div>
      <div className="tb12-boom">
        <i className="tb-flash a" aria-hidden />
        <svg className="tb12-bolts" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
          <polyline points="5,0 22,28 14,32 30,58" />
          <polyline points="95,0 80,25 88,30 70,60" />
        </svg>
        <div className="tb12-rain" aria-hidden>
          {n(18).map((i) => (
            <i key={i} className={i % 3 === 0 ? 'chip' : 'confetti'} style={{ ['--k' as string]: i } as CSSProperties} />
          ))}
        </div>
        <span className="tb-word">{text}</span>
        <small className="tb-who">{who}</small>
      </div>
    </div>
  );
}

/** Bordas da tela em chamas enquanto a mão vale 12 (no tom do grito lendário/mítico de quem pediu). */
export function DozeEdges({ shout }: { shout?: string }) {
  const tier = shoutStyle(shout).tier;
  if (shout && (tier === 'lendario' || tier === 'mitico')) return <ShoutEdges id={shout} />;
  return <div className="doze-edges" aria-hidden />;
}

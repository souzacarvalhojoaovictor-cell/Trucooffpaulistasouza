declare module '@letele/playing-cards' {
  import type { ComponentType, CSSProperties } from 'react';
  type CardSvg = ComponentType<{ style?: CSSProperties; title?: string; className?: string }>;
  export const B1: CardSvg, B2: CardSvg;
  export const C2: CardSvg, C3: CardSvg, C4: CardSvg, C5: CardSvg, C6: CardSvg, C7: CardSvg, Ca: CardSvg, Cj: CardSvg, Ck: CardSvg, Cq: CardSvg;
  export const D2: CardSvg, D3: CardSvg, D4: CardSvg, D5: CardSvg, D6: CardSvg, D7: CardSvg, Da: CardSvg, Dj: CardSvg, Dk: CardSvg, Dq: CardSvg;
  export const H2: CardSvg, H3: CardSvg, H4: CardSvg, H5: CardSvg, H6: CardSvg, H7: CardSvg, Ha: CardSvg, Hj: CardSvg, Hk: CardSvg, Hq: CardSvg;
  export const S2: CardSvg, S3: CardSvg, S4: CardSvg, S5: CardSvg, S6: CardSvg, S7: CardSvg, Sa: CardSvg, Sj: CardSvg, Sk: CardSvg, Sq: CardSvg;
}

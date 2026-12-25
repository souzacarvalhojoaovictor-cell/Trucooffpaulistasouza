/**
 * v1.27 (3.1): imagem de vitória para compartilhar (estilo Cassino Clássico).
 * Só entra o que é público do jogo: placar, modo, nome/título/avatar e um destaque.
 * NUNCA dados de conta, e-mail, senha, token ou códigos.
 */
import { avatarUrl, itemById } from '../state/catalog';
import { fallbackId, lookForId, lookUrl } from '../avatar/v2/render';
import { myAvatarId } from '../avatar/v2/save';
import type { MatchSummary } from '../state/controller';
import type { SaveData } from '../state/store';

export interface ShareCard {
  title: string;
  score: [number, number];
  /** Pedido 84: selo "Lavada!" quando o placar real passa de 12. */
  lavada?: boolean;
  names: [string, string];
  mode: string;
  player: string;
  playerTitle: string;
  avatar: string;
  highlight: string;
  game: string;
}

export function modeLabel(setup: { mode: string; journey?: number; ranked?: boolean; stake: number | null; daily?: string; duel?: unknown; online?: unknown }): string {
  if (setup.journey) return `Jornada · Fase ${setup.journey}`;
  if (setup.ranked) return `Ranqueado · ${setup.mode}`;
  if (setup.daily) return 'Desafio do dia';
  if (setup.duel) return `Duelo · ${setup.mode}`;
  if (setup.online) return `Online · ${setup.mode}`;
  if (setup.stake) return `Apostado · ${setup.mode}`;
  return `Partida · ${setup.mode}`;
}

/** Pedido 84: a mão final passou do 12 (placar real maior que o placar de regra). */
export function isLavada(summary: Pick<MatchSummary, 'scores' | 'realScores'>): boolean {
  const r = summary.realScores;
  return !!r && Math.max(r[0], r[1]) > Math.max(summary.scores[0], summary.scores[1]);
}

/** Monta os textos do cartão. Só campos públicos (nome de exibição, título, avatar). */
export function shareCardData(save: SaveData, summary: MatchSummary, setup: Parameters<typeof modeLabel>[0], names: [string, string]): ShareCard {
  const t = save.equipped.title && save.equipped.title !== 'title:nenhum' ? itemById(save.equipped.title)?.name ?? '' : '';
  return {
    title: 'VITÓRIA!',
    score: [(summary.realScores ?? summary.scores)[0], (summary.realScores ?? summary.scores)[1]],
    lavada: isLavada(summary),
    names,
    mode: modeLabel(setup),
    player: (save.profile?.name || 'Jogador').slice(0, 24),
    playerTitle: t,
    // pedido 260: o visual em uso (avatar novo quando ligado)
    avatar: myAvatarId(save),
    highlight: summary.highlights[0] ?? '',
    game: 'Truco Paulista',
  };
}

const loadImg = (src: string) =>
  new Promise<HTMLImageElement | null>((ok) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => ok(null);
    im.src = src;
  });

export async function renderShareImage(c: ShareCard): Promise<Blob | null> {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  if (!g) return null;
  // feltro verde com vinheta
  const bg = g.createRadialGradient(W / 2, H * 0.42, 80, W / 2, H / 2, H * 0.75);
  bg.addColorStop(0, '#1f7a4a');
  bg.addColorStop(0.6, '#0e4a2c');
  bg.addColorStop(1, '#04180e');
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  // moldura dourada dupla
  g.strokeStyle = '#d4af37';
  g.lineWidth = 14;
  g.strokeRect(34, 34, W - 68, H - 68);
  g.strokeStyle = 'rgba(243,217,139,.55)';
  g.lineWidth = 3;
  g.strokeRect(62, 62, W - 124, H - 124);
  // naipes nos cantos
  g.font = '64px Georgia, serif';
  g.fillStyle = 'rgba(243,217,139,.8)';
  g.textAlign = 'center';
  [['♠', 120, 150], ['♥', W - 120, 150], ['♣', 120, H - 110], ['♦', W - 120, H - 110]].forEach(([s, x, y]) => g.fillText(s as string, x as number, y as number));
  const serif = 'Georgia, "Times New Roman", serif';
  const text = (s: string, y: number, size: number, color: string, weight = 'bold', maxW = W - 200) => {
    let f = size;
    g.font = `${weight} ${f}px ${serif}`;
    while (g.measureText(s).width > maxW && f > 18) {
      f -= 2;
      g.font = `${weight} ${f}px ${serif}`;
    }
    g.fillStyle = color;
    g.fillText(s, W / 2, y);
  };
  text(c.game.toUpperCase(), 160, 52, '#f3d98b');
  g.shadowColor = 'rgba(255,215,106,.8)';
  g.shadowBlur = 30;
  text(c.title, 300, 130, '#ffe79a');
  g.shadowBlur = 0;
  // avatar
  const look = lookForId(c.avatar);
  const av = await loadImg(look ? await lookUrl(look).catch(() => avatarUrl(fallbackId(c.avatar))) : avatarUrl(fallbackId(c.avatar)));
  const ay = 420, ar = 110;
  g.save();
  g.beginPath();
  g.arc(W / 2, ay + ar, ar, 0, Math.PI * 2);
  g.closePath();
  g.fillStyle = '#0b2a1a';
  g.fill();
  if (av) {
    g.clip();
    g.drawImage(av, W / 2 - ar, ay, ar * 2, ar * 2);
  }
  g.restore();
  g.strokeStyle = '#d4af37';
  g.lineWidth = 10;
  g.beginPath();
  g.arc(W / 2, ay + ar, ar + 5, 0, Math.PI * 2);
  g.stroke();
  text(c.player, 720, 60, '#fff8e6');
  if (c.playerTitle) text(c.playerTitle, 775, 36, '#f3d98b', 'italic');
  // placar
  g.fillStyle = 'rgba(0,0,0,.45)';
  g.beginPath();
  g.roundRect(160, 830, W - 320, 220, 30);
  g.fill();
  text(`${c.score[0]}  x  ${c.score[1]}`, 975, 120, '#ffffff');
  if (c.lavada) {
    // selo inclinado "LAVADA!" no canto do placar
    g.save();
    g.translate(W - 250, 850);
    g.rotate(-0.22);
    g.fillStyle = '#a3122c';
    g.strokeStyle = '#f3d98b';
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(-150, -48, 300, 96, 18);
    g.fill();
    g.stroke();
    g.fillStyle = '#fff3d6';
    g.font = '900 58px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('LAVADA!', 0, 4);
    g.restore();
  }
  text(`${c.names[0]}   ·   ${c.names[1]}`, 1030, 30, 'rgba(255,255,255,.75)', 'normal');
  text(c.mode, 1120, 40, '#f3d98b');
  if (c.highlight) text(`★ ${c.highlight}`, 1180, 34, '#ffffff', 'normal');
  return new Promise((ok) => cv.toBlob((b) => ok(b), 'image/png'));
}

/** Compartilha (Web Share com arquivo) ou baixa a imagem. */
export async function shareVictory(c: ShareCard): Promise<'shared' | 'downloaded' | 'failed'> {
  const blob = await renderShareImage(c);
  if (!blob) return 'failed';
  const file = new File([blob], 'truco-vitoria.png', { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: 'Vitória no Truco Paulista', text: `${c.title} ${c.score[0]} x ${c.score[1]} · ${c.mode}` });
      return 'shared';
    } catch (e) {
      if ((e as Error)?.name === 'AbortError') return 'shared';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'truco-vitoria.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}

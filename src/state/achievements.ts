import { CATEGORIES } from './catalog';

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  reward: number;
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'primeira', name: 'Primeira vitória', desc: 'Vença sua primeira partida', reward: 50 },
  { id: 'zapHora', name: 'Zap na hora certa', desc: 'Ganhe a 3ª rodada com o Zap', reward: 50 },
  { id: 'blefe', name: 'Blefe de mestre', desc: 'Ganhe uma mão trucada sem manilha nem 3', reward: 100 },
  { id: 'doze', name: 'Doze!', desc: 'Ganhe uma mão valendo 12', reward: 150 },
  { id: 'sobrevivente', name: 'Sobrevivente', desc: 'Vença uma mão de ferro', reward: 100 },
  { id: 'lenda', name: 'Lenda', desc: 'Vença 10 partidas no Mestre', reward: 500 },
  // coleção: completar cada categoria do inventário e a coleção inteira
  ...CATEGORIES.map((c) => ({ id: `colecao-${c.kind}`, name: `Coleção: ${c.label}`, desc: `Tenha todos os itens de ${c.label}`, reward: 200 })),
  { id: 'colecao', name: 'Colecionador', desc: 'Complete a coleção inteira', reward: 2000 },
];

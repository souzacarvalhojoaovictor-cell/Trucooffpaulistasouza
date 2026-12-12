import { pick, shuffle, type Rng } from '../engine/rng';

export const BOT_NAMES = `José, João, Antônio, Francisco, Carlos, Paulo, Pedro, Lucas, Luiz, Marcos,
Luis, Gabriel, Rafael, Daniel, Marcelo, Bruno, Eduardo, Felipe, Rodrigo, Gustavo,
Matheus, Fernando, Fábio, Leonardo, Thiago, Diego, Vinícius, André, Ricardo, Sérgio,
Raimundo, Sebastião, Geraldo, Jorge, Roberto, Juliano, Wesley, Anderson, Renan, Caio,
Igor, Otávio, Heitor, Davi, Arthur, Bernardo, Murilo, Enzo, Kauã, Breno,
Maria, Ana, Francisca, Júlia, Antônia, Juliana, Adriana, Fernanda, Márcia, Patrícia,
Aline, Camila, Bruna, Letícia, Amanda, Larissa, Beatriz, Mariana, Gabriela, Vanessa,
Sandra, Luciana, Cristina, Daniela, Rita, Tatiane, Renata, Carla, Raquel, Simone,
Helena, Valentina, Sofia, Laura, Isadora, Manuela, Lívia, Cecília, Yasmin, Rayssa,
Josefa, Benedita, Iracema, Dandara, Jussara, Cleide, Odair, Valdir, Juvenal, Tião`
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

export const NICKNAMES = ['Zé do Zap', 'Tonhão', 'Dona Cida', 'Mineiro', 'Seu Valdir', 'Paulinha', 'Chicão', 'Tia Neide'];

/** Sorteia nomes sem repetir na mesa (15% de chance de apelido de mesa). */
export function drawBotNames(count: number, rng: Rng, exclude: string[] = []): string[] {
  const used = new Set(exclude.map((x) => x.toLowerCase()));
  const pool = shuffle(BOT_NAMES, rng);
  const nicks = shuffle(NICKNAMES, rng);
  const out: string[] = [];
  for (const name of pool) {
    if (out.length >= count) break;
    let chosen = name;
    if (rng() < 0.15 && nicks.length) chosen = nicks.pop()!;
    if (used.has(chosen.toLowerCase())) continue;
    used.add(chosen.toLowerCase());
    out.push(chosen);
  }
  return out;
}

export { pick };

import { pick, shuffle, type Rng } from '../engine/rng';

/** Gênero de nome/avatar. 'u' = unissex (nome) ou neutro (avatar). */
export type Gender = 'm' | 'f' | 'u';

const list = (s: string) =>
  s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);

export const MALE_NAMES = list(`José, João, Antônio, Francisco, Carlos, Paulo, Pedro, Lucas, Luiz, Marcos,
Luis, Gabriel, Rafael, Daniel, Marcelo, Bruno, Eduardo, Felipe, Rodrigo, Gustavo,
Matheus, Fernando, Fábio, Leonardo, Thiago, Diego, Vinícius, André, Ricardo, Sérgio,
Raimundo, Sebastião, Geraldo, Jorge, Roberto, Juliano, Wesley, Anderson, Renan, Caio,
Igor, Otávio, Heitor, Davi, Arthur, Bernardo, Murilo, Enzo, Kauã, Breno, Odair, Juvenal`);

export const FEMALE_NAMES = list(`Maria, Ana, Francisca, Júlia, Antônia, Juliana, Adriana, Fernanda, Márcia, Patrícia,
Aline, Camila, Bruna, Letícia, Amanda, Larissa, Beatriz, Mariana, Gabriela, Vanessa,
Sandra, Luciana, Cristina, Daniela, Rita, Tatiane, Renata, Carla, Raquel, Simone,
Helena, Valentina, Sofia, Laura, Isadora, Manuela, Lívia, Cecília, Yasmin, Rayssa,
Josefa, Benedita, Iracema, Dandara, Jussara, Cleide`);

export const MALE_NICKNAMES = list(`Zé do Zap, Tonhão, Chicão, Mineiro, Seu Valdir, Tião Manilha, Paulão, Bigode,
Tio Juca, Juca Seis, Nenê do Truco, Baixinho, Zé Espadilha, Seu Dito, Dito Corre, Véio Truqueiro`);

export const FEMALE_NICKNAMES = list(`Dona Cida, Paulinha, Tia Neide, Dona Zica, Tia Lurdinha, Vó Nena, Rainha do Zap,
Marizete, Tia Cotinha, Dona Fia, Dona Zefinha, Lurdes Nove, Tia Bete, Dona Preta, Cidinha`);

/** Sobrenomes: unissex. */
export const SURNAMES = list(`Silva, Santos, Oliveira, Souza, Rodrigues, Ferreira, Alves, Pereira, Lima, Gomes,
Costa, Ribeiro, Martins, Carvalho, Almeida, Lopes, Soares, Fernandes, Vieira, Barbosa,
Rocha, Dias, Nascimento, Andrade, Moreira, Nunes, Marques, Machado, Mendes, Freitas,
Cardoso, Ramos, Gonçalves, Santana, Teixeira, Araújo, Moura, Batista, Campos, Prado`);

const MALE_TITLES = ['Seu', 'Sr.'];
const FEMALE_TITLES = ['Dona', 'Sra.'];

/** Nome + sobrenome; acima de 14 caracteres usa nome + inicial ("Sebastião C."). */
export function withSurname(name: string, surname: string): string {
  const full = `${name} ${surname}`;
  return full.length > 14 ? `${name} ${surname[0]}.` : full;
}

/** Compatível com versões antigas (todos os nomes / apelidos). */
export const BOT_NAMES = [...MALE_NAMES, ...FEMALE_NAMES];
export const NICKNAMES = [...MALE_NICKNAMES, ...FEMALE_NICKNAMES];

export interface BotName {
  name: string;
  gender: Gender;
  format: 'name' | 'fullName' | 'nickname' | 'title' | 'surname';
}

/**
 * Sorteia nomes sem repetir na mesa. Formatos:
 * apelido (~15%), tratamento + sobrenome (~10%), só sobrenome (~7%, unissex),
 * e o resto nome sozinho ou nome + sobrenome (meio a meio).
 */
export function drawBotNames(count: number, rng: Rng, exclude: string[] = []): BotName[] {
  const used = new Set(exclude.map((x) => x.toLowerCase()));
  const males = shuffle(MALE_NAMES, rng);
  const females = shuffle(FEMALE_NAMES, rng);
  const mNicks = shuffle(MALE_NICKNAMES, rng);
  const fNicks = shuffle(FEMALE_NICKNAMES, rng);
  const out: BotName[] = [];
  for (let guard = 0; out.length < count && guard < 500; guard++) {
    const g: 'm' | 'f' = rng() < 0.5 ? 'm' : 'f';
    const r = rng();
    let cand: BotName;
    if (r < 0.15) {
      const nick = (g === 'm' ? mNicks : fNicks).pop();
      if (!nick) continue;
      cand = { name: nick, gender: g, format: 'nickname' };
    } else if (r < 0.25) {
      const t = pick(g === 'm' ? MALE_TITLES : FEMALE_TITLES, rng);
      cand = { name: `${t} ${pick(SURNAMES, rng)}`, gender: g, format: 'title' };
    } else if (r < 0.32) {
      cand = { name: pick(SURNAMES, rng), gender: 'u', format: 'surname' };
    } else {
      const first = (g === 'm' ? males : females).pop();
      if (!first) continue;
      cand = rng() < 0.5 ? { name: withSurname(first, pick(SURNAMES, rng)), gender: g, format: 'fullName' } : { name: first, gender: g, format: 'name' };
    }
    if (used.has(cand.name.toLowerCase())) continue;
    used.add(cand.name.toLowerCase());
    out.push(cand);
  }
  return out;
}

/** Nome masculino só com avatar masculino ou neutro; feminino só com feminino ou neutro; unissex com qualquer um. */
export function avatarFits(nameGender: Gender, avatarGender: Gender): boolean {
  return nameGender === 'u' || avatarGender === 'u' || nameGender === avatarGender;
}

export { pick };

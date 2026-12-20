/**
 * Pedido 54/73: "Decide você" e votação só existem em equipe (2x2 e 3x3).
 * No 1x1 (Normal, Apostado, Ranqueado, Jornada, Desafio, Duelo fantasma) o jogador decide direto.
 */
export const showDecideForMe = (numPlayers: number): boolean => numPlayers > 2;

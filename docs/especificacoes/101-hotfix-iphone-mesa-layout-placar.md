# Pedido 101 — URGENTE: hotfix iPhone (mesa estática, layout da mesa, placar, área do jogador)

## Mensagem 1
URGENTE — v1.37.1/v1.38.0 no iPhone real: a mesa Noite da Fundação ficou TODA ESTÁTICA. Não aparece a constelação/selo, nem estrela piscando, nem animação (efeitos reduzidos desligado; modo [1x1/2x2]).
Suspeitas (só funciona no simulador, não no Safari iOS):
1. `contain: strict` em .fsky-live/.fsky-flares: com contenção de tamanho, a camada pode ficar com tamanho 0 no Safari. Troque por `contain: paint` (ou remova) e garanta width/height explícitos.
2. Linhas do selo com `transform-box: fill-box` + `scaleX(0)` animado em <line> SVG: o Safari iOS tem suporte ruim a transform em elementos SVG; se a animação não roda, a linha fica em scaleX(0) invisível. Use stroke-dashoffset em <path> com pathLength="1" (ou transform no <g> com transform-origin em coordenadas do usuário), com estado final visível como padrão.
3. Cálculo da área livre: confira com o tamanho real do iPhone (viewport do PWA, com safe-area) se ele não está devolvendo "sem espaço" e escondendo o selo.
Regra: o estado padrão (sem animação) tem que ser o selo COMPLETO visível; a animação só enfeita por cima. Teste no WebKit (Playwright webkit) com viewport de iPhone antes de publicar. Mesma checagem na moldura Órbita da constelação.
Publique como hotfix e me diga a versão.

## Mensagem 2
URGENTE — iPhone real, v1.38.0 (print de partida 2x2 na Jornada, fase 21):

A) MESA NOITE DA FUNDAÇÃO ESTÁTICA: no 2x2 não aparece constelação/selo nem animação nenhuma (efeitos reduzidos desligado).
Suspeitas (funciona no simulador, não no Safari iOS):
1. `contain: strict` em .fsky-live/.fsky-flares pode deixar a camada com tamanho 0 no Safari: troque por `contain: paint` (ou remova) com width/height explícitos.
2. Linhas do selo com `transform-box: fill-box` + `scaleX(0)` em <line> SVG: o Safari iOS anima mal transform em SVG; se não roda, a linha fica invisível. Use stroke-dashoffset em <path> com pathLength="1"; o estado final (selo completo) é o padrão visível.
3. Área livre: confira com o tamanho real do PWA no iPhone (safe-area) se não está devolvendo "sem espaço".
Teste no WebKit (Playwright webkit) com viewport de iPhone antes de publicar. Mesma checagem na moldura Órbita da constelação.

B) LAYOUT DA MESA (vale para todas as mesas):
1. Cartas jogadas: o conjunto fica no CENTRO da mesa (hoje fica baixo, com o 7♥ encostando na borda de baixo e o topo vazio). Formação simétrica e organizada: cada carta perto de quem jogou, alinhadas entre si.
2. Monte + "Manilha: X": dentro do feltro, sem passar por cima da borda de madeira e sem encostar nas cartas do jogador ao lado.
3. Avatar do parceiro de cima: não passa por cima da borda da mesa; o balão "..." não pode ser cortado.
4. Nomes com efeito (ex.: "Daniel" azul em plaquinha vermelha): garantir contraste legível (contorno/sombra ou cor clara) em qualquer combinação.

C) PLACAR: "Vale 1" e as bolinhas das rodadas centralizados embaixo do brasão (hoje estão puxados para a esquerda).

D) ÁREA DO JOGADOR: plaquinha (nome + título + "Pé") mais compacta, com o "Pé" encaixado e não solto na ponta. Reduzir o espaço vazio entre a mesa, a plaquinha e a mão; a mesa pode crescer um pouco para usar melhor a tela.

Publique como hotfix e mande UM print de conferência: partida 2x2 no tamanho de iPhone, com cartas jogadas.

## Mensagem 3
C) PLACAR: o brasão (escudo com coroa) tem que ficar exatamente em cima do "Vale 1", e as bolinhas das rodadas logo abaixo, tudo na mesma linha vertical, no centro do espaço entre a caixa do meu time e a do adversário. Hoje o brasão está no centro do placar e o "Vale 1" deslocado para a esquerda. O brasão também não pode ficar cortado no topo da tela (safe-area do iPhone).

## Mensagem 4
A2) NOVA POSIÇÃO DA CONSTELAÇÃO (substitui o "selo na área livre"):
- O selo-constelação fica GRANDE e CENTRALIZADO na mesa, em todos os modos (1x1, 2x2, 3x3), como estampa do feltro, ATRÁS de tudo. Pode ficar por baixo de avatares e cartas: é fundo.
- No início de cada mão: o selo acende forte e se desenha estrela por estrela (~2 s), com os nomes Presidente/Madrinha/Sócio aparecendo; depois baixa para um brilho suave de fundo (linhas finas, opacidade baixa) e os nomes somem. Estrelas piscando de leve continuam.
- Com efeitos reduzidos: selo completo parado, no brilho suave, sem nomes.
- Mesma regra de desempenho do hotfix (só transform/opacity, sem filtro animado) e mesmo cuidado com o Safari iOS.

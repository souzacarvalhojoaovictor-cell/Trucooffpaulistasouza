# Pedido 270: arrastar da borda esquerda para voltar

Texto do pedido (literal):

> Novo: gesto de "arrastar da borda esquerda pra voltar", igual iPhone/Instagram.
>
> - Vale SÓ nos menus: telas com botão de voltar (seta ←) fora da partida, como Amigos, Coleção, Perfil, Loja, Jornada, Mundos, escolha de fase, Configurações etc. Arrastar o dedo começando bem na borda esquerda (faixa de ~24px) em direção à direita, em qualquer altura da tela, executa exatamente a mesma ação da seta de voltar daquela tela (mesmo handler).
> - Na partida/mesa o gesto NÃO faz nada. Telas sem voltar (tela inicial): também não faz nada.
> - Feedback visual: a tela acompanha o dedo deslizando pra direita ou um indicador de seta que cresce na borda. Confirma se passar de ~1/3 da largura ou num "flick" rápido; se soltar antes, volta pro lugar.
> - Sem conflito com nada: só inicia se o toque começar na borda e o movimento for predominantemente horizontal. Não pode interferir em rolagem vertical, rolagens horizontais (ex.: fileira Vitórias / % vitória / Estrelas...), sliders ou qualquer outro gesto.
> - Ativar só no app instalado (standalone/PWA). No Safari comum o iPhone já tem o gesto nativo, então desativar lá pra não voltar duas vezes.
>
> Testes e build passando, e publica.

## Feito

- `src/ui/swipeBack.ts`:
  - Toda tela com a seta (componente Header) registra o próprio onBack, e o gesto chama esse mesmo handler.
  - A partida e a tela inicial não têm Header, então o gesto não faz nada nelas. Com um modal aberto, também não.
- O toque precisa começar nos primeiros 24 px da borda. Nos primeiros 10 px de movimento, o gesto decide se é horizontal para a direita (dx > 1,5 × |dy|); se não for, desiste e a rolagem segue normal.
- A tela acompanha o dedo e uma seta dourada cresce na borda.
- Confirma passando de 1/3 da largura ou num flick rápido. Soltando antes, a tela volta para o lugar.
- Só no app instalado (display-mode standalone ou navigator.standalone).

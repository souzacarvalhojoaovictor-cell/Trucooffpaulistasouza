import { useState, type ReactNode } from 'react';
import { manilhaRank, type Card, type Rank } from '../../engine/cards';
import { Header } from '../App';
import { FloatingDecor } from '../design';
import { CardView } from '../CardView';

const C = (rank: Rank, suit: Card['suit']): Card => ({ rank, suit });

function Row({ children }: { children: ReactNode }) {
  return <div className="tut-row">{children}</div>;
}

const ORDER: Rank[] = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3'];

export function TutorialIntro({ onBack, onPractice }: { onBack: () => void; onPractice: () => void }) {
  const [step, setStep] = useState(0);
  const [vira, setVira] = useState<Rank>('7');
  const v = C(vira, 'o');
  const m = manilhaRank(v);
  const steps: { title: string; body: ReactNode }[] = [
    {
      title: '1. Ordem das cartas',
      body: (
        <>
          <p>Baralho de 40 cartas (sem 8, 9, 10 e coringas). Da mais fraca para a mais forte:</p>
          <Row>
            {ORDER.map((r) => (
              <CardView key={r} card={C(r, 'c')} className="tut-card" />
            ))}
          </Row>
          <p className="muted">Entre cartas comuns o naipe não importa: dois 3 empatam.</p>
        </>
      ),
    },
    {
      title: '2. Vira e manilhas',
      body: (
        <>
          <p>
            Depois de dar as cartas, vira-se uma carta: a <b>vira</b>. As <b>manilhas</b> são as cartas logo acima dela na ordem (circular: vira 3 → manilha 4).
          </p>
          <div className="tut-vira">
            <div>
              <small>Vira</small>
              <CardView card={v} className="tut-card big" />
            </div>
            <span className="arrow">→</span>
            <div>
              <small>Manilha: {m}</small>
              <Row>
                {(['o', 'e', 'c', 'p'] as const).map((s) => (
                  <CardView key={s} card={C(m, s)} vira={v} highlight className="tut-card" />
                ))}
              </Row>
            </div>
          </div>
          <p>
            Entre as manilhas a ordem é fixa: <b>♦ Pica-fumo &lt; ♠ Espadilha &lt; ♥ Copas &lt; ♣ ZAP</b>. Na sua mão elas ganham uma borda dourada, e o Zap pulsa mais forte (dá para desligar em Configurações).
          </p>
          <div className="segmented small">
            {ORDER.map((r) => (
              <button key={r} className={r === vira ? 'on' : ''} onClick={() => setVira(r)}>
                {r}
              </button>
            ))}
          </div>
          <p className="muted small">Toque numa vira para ver a manilha mudar.</p>
        </>
      ),
    },
    {
      title: '3. Rodadas e empate',
      body: (
        <>
          <p>Cada um recebe 3 cartas. Cada <b>rodada</b> é uma carta de cada; quem ganhar <b>2 de 3</b> leva a mão (1 ponto). A partida vai até <b>12</b>.</p>
          <ul>
            <li>Empatou a 1ª: ganha quem vencer a 2ª.</li>
            <li>Empatou a 2ª ou a 3ª: ganha quem venceu a 1ª.</li>
            <li>Empatou as três: ninguém pontua.</li>
          </ul>
          <p className="muted">Em times, vence quem jogou a carta mais forte. Se seu parceiro já está ganhando, jogue a mais baixa!</p>
        </>
      ),
    },
    {
      title: '4. Truco!',
      body: (
        <>
          <p>
            Na sua vez, antes de jogar, peça <b>TRUCO</b>: a mão passa a valer 3. O adversário pode <b>aceitar</b>, <b>correr</b> (você ganha o valor anterior) ou <b>aumentar</b> para SEIS → NOVE → DOZE.
          </p>
          <p className="muted">Blefar faz parte! Mas cuidado: os bots difíceis desconfiam.</p>
        </>
      ),
    },
    {
      title: '5. Sinais e chat',
      body: (
        <>
          <p>
            Em 2x2 e 3x3, use o botão <b>Sinal</b> (ícone de olho) para contar ao parceiro o que tem (Zap, copas, 3…). Só o seu time vê.
          </p>
          <p>
            O <b>Chat</b> (balão) tem frases prontas que todos veem: “Faz essa rodada!”, “Deixa comigo”, “Pede truco!”… Seus parceiros bots obedecem, e os adversários escutam!
          </p>
        </>
      ),
    },
    {
      title: '6. Mão de 11 e mão de ferro',
      body: (
        <>
          <p>
            <b>Mão de 11:</b> quando seu time chega a 11, vocês veem as cartas do parceiro e decidem <b>jogar</b> (vale 3, sem truco) ou <b>correr</b> (o adversário ganha 1).
          </p>
          <p>
            <b>Mão de ferro:</b> 11 x 11, todos jogam às cegas, sem truco. Quem ganhar, leva a partida.
          </p>
          <p>
            <b>Carta coberta:</b> da 2ª rodada em diante você pode jogar uma carta virada. Ela vale zero, mas esconde informação.
          </p>
        </>
      ),
    },
  ];
  const s = steps[step];
  return (
    <div className="screen tutorial decor">
      <FloatingDecor />
      <Header title="Tutorial" onBack={onBack} />
      <div className="tut-dots">
        {steps.map((_, i) => (
          <i key={i} className={i === step ? 'on' : i < step ? 'done' : ''} />
        ))}
      </div>
      <div className="tut-step">
        <h2>{s.title}</h2>
        <div className="tut-body">{s.body}</div>
      </div>
      <div className="tut-actions">
        <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Voltar
        </button>
        {step < steps.length - 1 ? (
          <button className="btn primary" onClick={() => setStep(step + 1)}>
            Próximo
          </button>
        ) : (
          <button className="btn primary" onClick={onPractice}>
            Jogar a mão guiada
          </button>
        )}
      </div>
    </div>
  );
}

/** Baralho roteirizado da mão guiada (2x2; o humano é o mão). */
export function tutorialDeck(): Card[] {
  const hands: Card[][] = [
    [C('Q', 'p'), C('3', 'c'), C('5', 'e')], // você: Zap, 3, 5
    [C('K', 'e'), C('4', 'p'), C('6', 'c')],
    [C('Q', 'c'), C('A', 'o'), C('7', 'e')], // parceiro: copas
    [C('J', 'p'), C('5', 'o'), C('6', 'o')],
  ];
  const vira = C('7', 'o');
  const order: Card[] = [];
  for (let c = 0; c < 3; c++) for (let i = 0; i < 4; i++) order.push(hands[i][c]);
  order.push(vira);
  const used = new Set(order.map((x) => x.rank + x.suit));
  for (const s of ['o', 'e', 'c', 'p'] as const) for (const r of ORDER) if (!used.has(r + s)) order.push(C(r, s));
  return order;
}

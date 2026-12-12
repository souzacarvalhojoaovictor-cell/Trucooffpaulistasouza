import { AVATAR_CREDITS } from '../../state/catalog';
import { Header } from '../App';

export function Credits({ onBack }: { onBack: () => void }) {
  const av = AVATAR_CREDITS as Record<string, { title: string; creator: string; source: string; license: { name: string; url: string } }>;
  return (
    <div className="screen credits">
      <Header title="Créditos" onBack={onBack} />
      <h3>Cartas</h3>
      <p>
        Baralho francês clássico de <b>Adrian Kennard</b> (me.uk/cards), em componentes SVG do pacote
        <b> @letele/playing-cards</b> (Letele Motebang). Licença: <b>CC0 1.0</b> (domínio público).
      </p>
      <h3>Avatares</h3>
      <p>Gerados na build com DiceBear (sem acesso à internet durante o jogo).</p>
      <ul>
        {Object.entries(av).map(([k, c]) => (
          <li key={k}>
            Estilo <b>{c.title}</b> por {c.creator}. Licença: <b>{c.license.name}</b>.
          </li>
        ))}
      </ul>
      <h3>Ícones</h3>
      <p>
        Ícones dos kits de manilha e da loja: <b>game-icons.net</b> (Lorc, Delapouite e colaboradores). Licença: <b>CC BY 3.0</b>.
      </p>
      <p>
        Ícones da interface: <b>Phosphor Icons</b> (Helena Zhang e Tobias Fried). Licença: <b>MIT</b>.
      </p>
      <h3>Fontes</h3>
      <p>
        <b>Playfair Display</b> (Claus Eggers Sørensen) e <b>Manrope</b> (Mikhail Sharanda), empacotadas no app. Licença: <b>SIL Open Font License 1.1</b>.
      </p>
      <h3>Sons e música</h3>
      <p>Sintetizados no próprio aparelho via Web Audio (sem arquivos de terceiros). O grito de “TRUCO!” usa a voz do sistema quando disponível offline.</p>
      <h3>Jogo</h3>
      <p>Truco Offline: código aberto, sem anúncios, sem compras, sem rastreamento. Todo o progresso fica no seu aparelho.</p>
    </div>
  );
}

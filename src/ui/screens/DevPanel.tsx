import { useEffect, useState } from 'react';
import { getSession } from '../../state/cloud';
import { DEV_USER, loadDevStats, type DevStats } from '../../social/devStats';
import { Modal } from '../common';
import { AdminReset } from './Recovery';

/** Pedido 169: só a conta souza vê (e as regras do banco só deixam ela ler os totais). */
export const isDev = () => getSession()?.username === DEV_USER;

export function DevPanel({ onClose }: { onClose: () => void }) {
  const [st, setSt] = useState<(DevStats & { pending: boolean }) | null>(null);
  const [err, setErr] = useState('');
  const load = () => {
    setErr('');
    setSt(null);
    loadDevStats().then(setSt, () => setErr('Não deu para ler agora (sem conexão com a conta). Tente de novo.'));
  };
  useEffect(load, []);
  const row = (label: string, v: number | string) => (
    <div className="dev-row"><span>{label}</span><b className="tabnum">{v}</b></div>
  );
  return (
    <Modal onClose={onClose} className="sheet dev-panel">
      <h3>Painel do Desenvolvedor</h3>
      {err && <p className="small dev-err">{err}</p>}
      {!st && !err && <p className="small muted">Carregando…</p>}
      {st && (
        <>
          <h4 className="dev-h">Contas</h4>
          {row('Registradas', st.accounts)}
          {row('Novas (7 dias)', st.new7)}
          {row('Novas (30 dias)', st.new30)}
          <h4 className="dev-h">Jogadores</h4>
          {row('Anônimos (online sem conta)', st.pending ? '—' : st.anon)}
          {row('Ativos hoje (24h)', st.pending ? '—' : st.active1)}
          {row('Ativos (7 dias)', st.pending ? '—' : st.active7)}
          {row('Ativos (30 dias)', st.pending ? '—' : st.active30)}
          <h4 className="dev-h">Partidas online</h4>
          {row('Total', st.pending ? '—' : st.matches)}
          {row('Últimos 7 dias', st.pending ? '—' : st.matches7)}
          {st.pending && <p className="small dev-err">Acessos, anônimos e partidas aparecem depois de publicar as regras novas do banco (Firebase → Realtime Database → Regras).</p>}
          {st.recent.length > 0 && (
            <>
              <h4 className="dev-h">Contas mais novas</h4>
              <p className="small muted">{st.recent.map((r) => r.name).join(', ')}</p>
            </>
          )}
          <p className="small muted">Acessos, anônimos e partidas contam a partir da v1.55.0.</p>
        </>
      )}
      <AdminReset />
      <div className="modal-actions">
        <button className="btn secondary" onClick={load}>Atualizar</button>
        <button className="btn" onClick={onClose}>Fechar</button>
      </div>
    </Modal>
  );
}

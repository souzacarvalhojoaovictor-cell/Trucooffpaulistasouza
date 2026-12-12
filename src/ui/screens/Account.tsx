import { CloudArrowUp, SignOut, UserCircle } from '@phosphor-icons/react';
import { useState } from 'react';
import { cloudConfigured, createAccount, getSession, login, logout, type Session } from '../../state/cloud';
import type { SaveData } from '../../state/store';

/** Entrar / criar conta (usuário e senha) e status da sincronização. */
export function AccountPanel({ save, onSynced, syncNow, flash }: { save: SaveData; onSynced: (s: SaveData) => void; syncNow: () => Promise<void>; flash: (t: string) => void }) {
  const [session, setSession] = useState<Session | null>(() => getSession());
  const [mode, setMode] = useState<'login' | 'create'>('login');
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [keep, setKeep] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!cloudConfigured())
    return (
      <div className="account-panel">
        <h3>
          <UserCircle size={22} weight="duotone" /> Conta
        </h3>
        <p className="small muted">As contas ainda não foram configuradas neste site. Seu progresso continua salvo neste aparelho, com cópia de segurança.</p>
      </div>
    );
  if (session)
    return (
      <div className="account-panel">
        <h3>
          <UserCircle size={22} weight="duotone" /> Conta: {session.username}
        </h3>
        <p className="small muted">{session.lastSync ? `Sincronizado em ${new Date(session.lastSync).toLocaleString('pt-BR')}` : 'Ainda não sincronizado'}</p>
        <div className="modal-actions wrap">
          <button
            className="btn secondary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await syncNow();
              setSession(getSession());
              setBusy(false);
            }}
          >
            <CloudArrowUp size={18} weight="duotone" /> Sincronizar agora
          </button>
          <button
            className="btn link"
            onClick={() => {
              logout();
              setSession(null);
              flash('Você saiu da conta (o progresso fica neste aparelho)');
            }}
          >
            <SignOut size={16} /> Sair
          </button>
        </div>
      </div>
    );
  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      const s = mode === 'create' ? await createAccount(user, pass, save, keep) : await login(user, pass, save, keep);
      onSynced(s);
      setSession(getSession());
      flash(mode === 'create' ? 'Conta criada com o seu progresso' : 'Conectado e sincronizado');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sem conexão. Tente de novo.');
    }
    setBusy(false);
  };
  return (
    <div className="account-panel">
      <h3>
        <UserCircle size={22} weight="duotone" /> {mode === 'create' ? 'Criar conta' : 'Entrar na conta'}
      </h3>
      <p className="small muted">Guarde seu progresso e jogue em outro aparelho. Funciona sem internet: sincroniza quando conectar.</p>
      <input className="acc-input" placeholder="Usuário" value={user} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" onChange={(e) => setUser(e.target.value)} />
      <input className="acc-input" placeholder="Senha" type="password" value={pass} autoComplete={mode === 'create' ? 'new-password' : 'current-password'} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
      <label className="acc-keep">
        <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> Manter conectado
      </label>
      {error && <p className="redeem-error">{error}</p>}
      <div className="modal-actions wrap">
        <button className="btn gold" disabled={busy || !user || !pass} onClick={submit}>
          {busy ? 'Aguarde…' : mode === 'create' ? 'Criar conta' : 'Entrar'}
        </button>
        <button className="btn link" onClick={() => setMode(mode === 'create' ? 'login' : 'create')}>
          {mode === 'create' ? 'Já tenho conta' : 'Criar uma conta'}
        </button>
      </div>
    </div>
  );
}

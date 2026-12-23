import { CloudArrowUp, SignOut, UserCircle } from '@phosphor-icons/react';
import { socialSignOut } from '../../social/socialDb';
import { useState } from 'react';
import { cloudConfigured, createAccount, getSession, login, logout, type Session } from '../../state/cloud';
import type { SaveData } from '../../state/store';

/** Entrar / criar conta (usuário e senha) e status da sincronização. */
/** Pedido 124: "há X min" sem data nem segundos. */
export function syncAgo(ts: number | string, now = Date.now()): string {
  const m = Math.max(0, Math.floor((now - new Date(ts).getTime()) / 60000));
  if (m < 1) return 'agora';
  if (m < 60) return `há ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.floor(h / 24);
  return `há ${d} ${d === 1 ? 'dia' : 'dias'}`;
}

export function AccountPanel({ save, onSynced, syncNow, flash, compact }: { compact?: boolean; save: SaveData; onSynced: (s: SaveData) => void; syncNow: () => Promise<void>; flash: (t: string) => void }) {
  const [session, setSession] = useState<Session | null>(() => getSession());
  const [mode, setMode] = useState<'login' | 'create'>('login');
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const keep = true; // pedido 111.4: o login fica salvo até tocar em Sair
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const doSync = async () => {
    setBusy(true);
    await syncNow();
    setSession(getSession());
    setBusy(false);
  };
  const doLogout = () => {
    logout();
    void socialSignOut();
    setSession(null);
    flash('Você saiu da conta (o progresso fica neste aparelho)');
  };
  // pedido 124: versão enxuta para os Ajustes — uma linha com status, Sincronizar e Sair discreto
  if (session && compact)
    return (
      <div className="acc-compact">
        <div className="acc-line">
          <UserCircle size={22} weight="duotone" />
          <span className="acc-who">
            <b>{session.username}</b>
            <small>{session.lastSync ? `Sincronizado ${syncAgo(session.lastSync)}` : 'Ainda não sincronizado'}</small>
          </span>
          <button className="btn small secondary" disabled={busy} onClick={() => void doSync()}>
            <CloudArrowUp size={16} weight="duotone" /> Sincronizar
          </button>
        </div>
        <button className="acc-out" onClick={doLogout}>Sair da conta</button>
      </div>
    );
  if (session)
    return (
      <div className="account-panel">
        <h3>
          <UserCircle size={22} weight="duotone" /> Conta: {session.username}
        </h3>
        <p className="small muted">
          {session.lastSync ? `Sincronizado em ${new Date(session.lastSync).toLocaleString('pt-BR')}` : 'Ainda não sincronizado'}
          {typeof navigator !== 'undefined' && !navigator.onLine ? ' · sem internet: sincroniza quando conectar' : ''}
        </p>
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
              void socialSignOut();
              setSession(null);
              flash('Você saiu da conta (o progresso fica neste aparelho)');
            }}
          >
            <SignOut size={16} /> Sair
          </button>
        </div>
      </div>
    );
  const off = !cloudConfigured();
  const submit = async () => {
    if (off) return;
    setBusy(true);
    setError('');
    try {
      const s = mode === 'create' ? await createAccount(user, pass, save, keep) : await login(user, pass, save, keep);
      onSynced(s);
      setSession(getSession());
      // pedido 80: a conta já é do Firebase (amigos e ranking global entram juntos)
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
      {off ? (
        <p className="acc-off">Contas em configuração. Por enquanto seu progresso fica salvo neste aparelho, com cópia de segurança.</p>
      ) : (
        <p className="small muted">Guarde seu progresso e jogue em outro aparelho. Funciona sem internet: sincroniza quando conectar.</p>
      )}
      <input className="acc-input" disabled={off} placeholder="Usuário" value={user} autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="username" onChange={(e) => setUser(e.target.value)} />
      <input className="acc-input" disabled={off} placeholder="Senha" type="password" value={pass} autoComplete={mode === 'create' ? 'new-password' : 'current-password'} onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
      {error && <p className="redeem-error">{error}</p>}
      <div className="modal-actions wrap">
        <button className="btn gold" disabled={off || busy || !user || !pass} onClick={submit}>
          {busy ? 'Aguarde…' : mode === 'create' ? 'Criar conta' : 'Entrar'}
        </button>
        <button className={`btn ${mode === 'create' ? 'link' : 'secondary'}`} disabled={off} onClick={() => setMode(mode === 'create' ? 'login' : 'create')}>
          {mode === 'create' ? 'Já tenho conta' : 'Criar conta'}
        </button>
      </div>
    </div>
  );
}

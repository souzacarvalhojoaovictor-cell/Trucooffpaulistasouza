import { APP_VERSION } from '../../version';
import { useState } from 'react';
import { canVibrate } from '../../audio/sound';
import { saveRepository } from '../../state/repository';
import type { SaveData, Settings } from '../../state/store';
import { Header } from '../App';
import { Modal, Segmented, Toggle } from '../common';
import { Gift } from '@phosphor-icons/react';
import { RedeemModal } from './Redeem';
import { AccountPanel } from './Account';

export function SettingsPanel({ settings, onChange, inGame = false }: { settings: Settings; onChange: (s: Settings) => void; inGame?: boolean }) {
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });
  return (
    <div className="settings">
      <Toggle label="Efeitos sonoros" value={settings.sfx} onChange={(v) => set('sfx', v)} />
      {settings.sfx && (
        <label className="row">
          <span>Volume dos efeitos</span>
          <input type="range" min={0} max={1} step={0.05} value={settings.sfxVolume} onChange={(e) => set('sfxVolume', Number(e.target.value))} />
        </label>
      )}
      <Toggle label="Música" value={settings.music} onChange={(v) => set('music', v)} />
      {settings.music && (
        <label className="row">
          <span>Volume da música</span>
          <input type="range" min={0} max={1} step={0.05} value={settings.musicVolume} onChange={(e) => set('musicVolume', Number(e.target.value))} />
        </label>
      )}
      {canVibrate() && <Toggle label="Vibração" value={settings.vibration} onChange={(v) => set('vibration', v)} />}
      <Segmented
        label="Prioridade do som do jogo"
        value={settings.playInSilent ? 'tocar' : 'misturar'}
        options={[
          { v: 'misturar', l: 'Misturar com minha música' },
          { v: 'tocar', l: 'Tocar mesmo no silencioso' },
        ]}
        onChange={(v) => set('playInSilent', v === 'tocar')}
      />
      <p className="small muted setting-hint">Misturar: o jogo toca junto com o Spotify/YouTube e respeita a chave do silencioso. Tocar mesmo no silencioso: o jogo toca sempre e pausa a música dos outros apps.</p>
      <Toggle label="Efeitos visuais reduzidos" hint="Troca animações e partículas por quadros estáticos" value={settings.reducedEffects} onChange={(v) => set('reducedEffects', v)} />
      <Toggle label="Destaque dourado de manilhas" hint="Desligado = modo raiz, sem nenhum destaque de força" value={settings.highlightManilhas} onChange={(v) => set('highlightManilhas', v)} />
      <Toggle label="Mostrar ordem das manilhas" hint="Legenda discreta no canto da mesa: ♦ ouros < ♠ espadas < ♥ copas < ♣ zap" value={settings.showManilhaOrder} onChange={(v) => set('showManilhaOrder', v)} />
      <Toggle label="Ordenar mão automaticamente" hint="Da mais fraca para a mais forte, Zap na ponta direita" value={settings.autoSortHand} onChange={(v) => set('autoSortHand', v)} />
      <Toggle label="Modo dica" hint="Só no modo Normal" value={settings.hints} onChange={(v) => set('hints', v)} />
      <Segmented
        label="Tempo por jogada"
        value={settings.turnTimer}
        options={[
          { v: 9, l: '9 s' },
          { v: 12, l: '12 s' },
          { v: 18, l: '18 s' },
        ]}
        onChange={(v) => set('turnTimer', v)}
      />
      {!inGame && (
        <>
          <h3>Regras da casa</h3>
          <Toggle label="Mão de ferro (11 x 11 às cegas)" value={settings.rules.maoDeFerro} onChange={(v) => set('rules', { ...settings.rules, maoDeFerro: v })} />
          <Toggle label="Carta coberta (a partir da 2ª rodada)" value={settings.rules.cartaCoberta} onChange={(v) => set('rules', { ...settings.rules, cartaCoberta: v })} />
          <Segmented
            label="Empate nas 3 rodadas"
            value={settings.rules.tripleTie}
            options={[
              { v: 'none', l: 'Ninguém pontua' },
              { v: 'pe', l: 'Pé ganha' },
            ]}
            onChange={(v) => set('rules', { ...settings.rules, tripleTie: v })}
          />
        </>
      )}
    </div>
  );
}

export function SettingsScreen({ save, update, onBack, flash, onReset, syncNow, onCredits, onTutorial }: { onTutorial?: () => void; onCredits: () => void; syncNow: () => Promise<void>; save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void; flash: (t: string) => void; onReset: () => void }) {
  const [confirm, setConfirm] = useState(0);
  const [redeem, setRedeem] = useState(false);
  return (
    <div className="screen">
      <Header title="Configurações" onBack={onBack} />
      <AccountPanel save={save} onSynced={(s) => update(() => s)} syncNow={syncNow} flash={flash} />
      <SettingsPanel settings={save.settings} onChange={(st) => update((s) => ({ ...s, settings: st }))} />
      <button className="btn gold" onClick={() => setRedeem(true)}>
        <Gift size={20} weight="duotone" /> Resgatar código
      </button>
      {redeem && <RedeemModal save={save} update={update} onClose={() => setRedeem(false)} />}
      {onTutorial && (
        <button className="btn" onClick={onTutorial}>
          Como jogar
        </button>
      )}
      <button className="btn" onClick={onCredits}>
        Créditos
      </button>
      <button className="btn danger" onClick={() => setConfirm(1)}>
        Resetar progresso
      </button>
      {confirm > 0 && (
        <Modal onClose={() => setConfirm(0)}>
          {confirm === 1 ? (
            <>
              <h3>Resetar todo o progresso?</h3>
              <p>Nome, moedas, estatísticas, conquistas e itens da loja serão apagados.</p>
              <div className="modal-actions">
                <button className="btn" onClick={() => setConfirm(0)}>Cancelar</button>
                <button className="btn danger" onClick={() => setConfirm(2)}>Sim, resetar</button>
              </div>
            </>
          ) : (
            <>
              <h3>Tem certeza mesmo?</h3>
              <p>Não dá para desfazer.</p>
              <div className="modal-actions">
                <button className="btn" onClick={() => setConfirm(0)}>Cancelar</button>
                <button
                  className="btn danger"
                  onClick={() => {
                    const fresh = saveRepository.reset();
                    update(() => fresh);
                    setConfirm(0);
                    flash('Progresso apagado');
                    onReset();
                  }}
                >
                  Apagar tudo
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
      <p className="small muted center app-version">Versão {APP_VERSION}</p>
    </div>
  );
}

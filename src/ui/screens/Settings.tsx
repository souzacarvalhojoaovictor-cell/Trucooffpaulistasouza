import { APP_VERSION } from '../../version';
import { getSession } from '../../state/cloud';
import { useState, type ReactNode } from 'react';
import { canVibrate } from '../../audio/sound';
import { saveRepository } from '../../state/repository';
import type { SaveData, Settings } from '../../state/store';
import { Header } from '../App';
import { Modal } from '../common';
import { BookOpen, CaretRight, Crown, Equals, EyeSlash, HandFist, Info, Lightbulb, ListNumbers, MusicNotes, SortAscending, Sparkle, SpeakerHigh, SpeakerSimpleSlash, Ticket, Timer, Vibrate } from '@phosphor-icons/react';
import { OnOff, Seg, SPanel, SRow, SVol } from '../settingsUi';
import { GiftIcon } from './GiftBar';
import { RedeemModal } from './Redeem';
import { AccountPanel } from './Account';
import { DevPanel, isDev } from './DevPanel';

const TIMER_OPTS: { v: 9 | 12 | 18; l: string }[] = [
  { v: 9, l: '9s' },
  { v: 12, l: '12s' },
  { v: 18, l: '18s' },
];

/** Pedido 124: ajustes rápidos da Pausa (som, música, tempo por jogada e, pedido 255, ordenar mão; o resto fica no menu principal). */
export function QuickSettings({ settings, onChange, timer = true, sort = timer }: { timer?: boolean; sort?: boolean; settings: Settings; onChange: (s: Settings) => void }) {
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });
  return (
    <div className="s-list">
      <SRow icon={<SpeakerHigh size={20} weight="duotone" />} label="Efeitos sonoros">
        <OnOff label="Efeitos sonoros" value={settings.sfx} onChange={(v) => set('sfx', v)} />
      </SRow>
      {settings.sfx && <SVol label="Volume dos efeitos" value={settings.sfxVolume} onChange={(v) => set('sfxVolume', v)} />}
      <SRow icon={<MusicNotes size={20} weight="duotone" />} label="Música">
        <OnOff label="Música" value={settings.music} onChange={(v) => set('music', v)} />
      </SRow>
      {settings.music && <SVol label="Volume da música" value={settings.musicVolume} onChange={(v) => set('musicVolume', v)} />}
      {timer && <TimerRow settings={settings} onChange={onChange} />}
      {sort && (
        <SRow icon={<SortAscending size={20} weight="duotone" />} label="Ordenar mão" info="Da mais fraca para a mais forte, Zap na ponta direita.">
          <OnOff label="Ordenar mão" value={settings.autoSortHand} onChange={(v) => set('autoSortHand', v)} />
        </SRow>
      )}
    </div>
  );
}

function TimerRow({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  return (
    <SRow icon={<Timer size={20} weight="duotone" />} label="Tempo por jogada">
      <Seg label="Tempo por jogada" value={settings.turnTimer} options={TIMER_OPTS} onChange={(v) => onChange({ ...settings, turnTimer: v })} />
    </SRow>
  );
}

/** Ajustes do menu principal, em painéis (Som, Visual, Jogo, Regras da casa). */
export function SettingsPanel({ settings, onChange }: { settings: Settings; onChange: (s: Settings) => void }) {
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...settings, [k]: v });
  const rule = <K extends keyof Settings['rules']>(k: K, v: Settings['rules'][K]) => set('rules', { ...settings.rules, [k]: v });
  return (
    <>
      <SPanel title="Som">
        <QuickSettings timer={false} settings={settings} onChange={onChange} />
        {canVibrate() && (
          <SRow icon={<Vibrate size={20} weight="duotone" />} label="Vibração">
            <OnOff label="Vibração" value={settings.vibration} onChange={(v) => set('vibration', v)} />
          </SRow>
        )}
        <SRow icon={<SpeakerSimpleSlash size={20} weight="duotone" />} label="Prioridade" info="Misturar: toca junto com a sua música e respeita a chave do silencioso. Silencioso: o jogo toca sempre e pausa a música dos outros apps.">
          <Seg label="Prioridade do som" value={settings.playInSilent ? 'tocar' : 'misturar'} options={[{ v: 'misturar', l: 'Misturar' }, { v: 'tocar', l: 'Silencioso' }]} onChange={(v) => set('playInSilent', v === 'tocar')} />
        </SRow>
      </SPanel>
      <SPanel title="Visual">
        <SRow icon={<Sparkle size={20} weight="duotone" />} label="Efeitos reduzidos" info="Troca animações e partículas por quadros parados.">
          <OnOff label="Efeitos reduzidos" value={settings.reducedEffects} onChange={(v) => set('reducedEffects', v)} />
        </SRow>
        <SRow icon={<Crown size={20} weight="duotone" />} label="Destaque manilhas" info="Brilho dourado nas manilhas. Desligado = modo raiz.">
          <OnOff label="Destaque de manilhas" value={settings.highlightManilhas} onChange={(v) => set('highlightManilhas', v)} />
        </SRow>
        <SRow icon={<ListNumbers size={20} weight="duotone" />} label="Ordem das manilhas" info="Legenda no canto da mesa: ouros < espadas < copas < zap.">
          <OnOff label="Ordem das manilhas" value={settings.showManilhaOrder} onChange={(v) => set('showManilhaOrder', v)} />
        </SRow>
      </SPanel>
      <SPanel title="Jogo">
        <TimerRow settings={settings} onChange={onChange} />
        <SRow icon={<SortAscending size={20} weight="duotone" />} label="Ordenar mão" info="Da mais fraca para a mais forte, Zap na ponta direita.">
          <OnOff label="Ordenar mão" value={settings.autoSortHand} onChange={(v) => set('autoSortHand', v)} />
        </SRow>
        <SRow icon={<Lightbulb size={20} weight="duotone" />} label="Modo dica" info="Sugere a jogada. Só no modo Normal.">
          <OnOff label="Modo dica" value={settings.hints} onChange={(v) => set('hints', v)} />
        </SRow>
      </SPanel>
      <SPanel title="Regras da casa">
        <SRow icon={<HandFist size={20} weight="duotone" />} label="Mão de ferro" info="11 x 11: a mão é jogada às cegas.">
          <OnOff label="Mão de ferro" value={settings.rules.maoDeFerro} onChange={(v) => rule('maoDeFerro', v)} />
        </SRow>
        <SRow icon={<EyeSlash size={20} weight="duotone" />} label="Carta coberta" info="Pode jogar carta virada a partir da 2ª rodada.">
          <OnOff label="Carta coberta" value={settings.rules.cartaCoberta} onChange={(v) => rule('cartaCoberta', v)} />
        </SRow>
        <SRow icon={<Equals size={20} weight="duotone" />} label="Empate triplo" info="O que acontece se as 3 rodadas empatarem.">
          <Seg label="Empate nas 3 rodadas" value={settings.rules.tripleTie} options={[{ v: 'none', l: 'Ninguém pontua' }, { v: 'pe', l: 'Pé ganha' }]} onChange={(v) => rule('tripleTie', v)} />
        </SRow>
      </SPanel>
    </>
  );
}

export function SettingsScreen({ save, update, onBack, flash, onReset, syncNow, onCredits, onTutorial, onGiftHistory }: { onGiftHistory?: () => void; onTutorial?: () => void; onCredits: () => void; syncNow: () => Promise<void>; save: SaveData; update: (fn: (s: SaveData) => SaveData) => void; onBack: () => void; flash: (t: string) => void; onReset: () => void }) {
  const [confirm, setConfirm] = useState(0);
  const [redeem, setRedeem] = useState(false);
  const [dev, setDev] = useState(false);
  const [idCopied, setIdCopied] = useState(false);
  const link = (icon: ReactNode, text: string, on: () => void) => (
    <button className="s-link" onClick={on}>
      <span className="s-ico" aria-hidden>{icon}</span>
      <span>{text}</span>
      <CaretRight size={16} weight="bold" />
    </button>
  );
  return (
    <div className="screen settings-screen">
      <Header title="Ajustes" onBack={onBack} />
      <SPanel title="Conta">
        <AccountPanel compact save={save} onSynced={(s) => update(() => s)} syncNow={syncNow} flash={flash} />
      </SPanel>
      <SettingsPanel settings={save.settings} onChange={(st) => update((s) => ({ ...s, settings: st }))} />
      <SPanel title="Mais">
        {onTutorial && link(<BookOpen size={20} weight="duotone" />, 'Como jogar', onTutorial)}
        {onGiftHistory && link(<GiftIcon size={20} />, 'Histórico de presentes', onGiftHistory)}
        {link(<Ticket size={20} weight="duotone" />, 'Resgatar código', () => setRedeem(true))}
        {link(<Info size={20} weight="duotone" />, 'Créditos', onCredits)}
        {isDev() && link(<ListNumbers size={20} weight="duotone" />, 'Painel do Desenvolvedor', () => setDev(true))}
      </SPanel>
      {dev && <DevPanel onClose={() => setDev(false)} />}
      {redeem && <RedeemModal save={save} update={update} onClose={() => setRedeem(false)} />}
      <button className="s-reset" onClick={() => setConfirm(1)}>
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
      <p
        className="small muted center app-version"
        onClick={() => {
          // pedido 142: 5 toques na versão ligam/desligam o diagnóstico de fundo (html vermelho, body azul)
          const w = window as { __vTaps?: number[] };
          const now = Date.now();
          w.__vTaps = [...(w.__vTaps ?? []).filter((t) => now - t < 2500), now];
          if (w.__vTaps.length >= 5) { w.__vTaps = []; void import('../viewportFix').then((m) => m.toggleDiag()); }
        }}
      >
        Versão {APP_VERSION}
      </p>
      {/* pedido 227: ID da conta (uid) para o interruptor do avatar novo / conta de teste */}
      {getSession()?.uid && (
        <p className="small muted center">
          <button
            className="btn ghost small copy-id"
            onClick={() => {
              const id = getSession()?.uid ?? '';
              void navigator.clipboard?.writeText(id).then(
                () => setIdCopied(true),
                () => window.prompt('Seu ID', id),
              );
            }}
          >
            {idCopied ? 'ID copiado' : 'Copiar meu ID'}
          </button>
        </p>
      )}
    </div>
  );
}

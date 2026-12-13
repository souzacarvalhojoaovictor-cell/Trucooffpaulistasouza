import type React from 'react';
import { useEffect, useState } from 'react';
import { FREE_AVATARS } from '../../state/catalog';
import { Avatar } from '../common';
import { FloatingDecor } from '../design';

export function Onboarding({ onDone, accountSlot }: { onDone: (name: string, avatar: string, tutorial: boolean) => void; accountSlot?: React.ReactNode }) {
  const [acc, setAcc] = useState(false);
  const [step, setStep] = useState<'splash' | 'name' | 'tutorial'>('splash');
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(FREE_AVATARS[0]);

  useEffect(() => {
    if (step === 'splash') {
      const t = window.setTimeout(() => setStep('name'), 1400);
      return () => window.clearTimeout(t);
    }
  }, [step]);

  if (step === 'splash')
    return (
      <div className="screen splash" onClick={() => setStep('name')}>
        <FloatingDecor />
        {/* mesma arte e posição da tela de carregamento (index.html) e da abertura do iOS */}
        <img className="splash-logo" src="icons/abertura-logo.png" alt="Truco Paulista Offline" />
      </div>
    );

  if (step === 'name')
    return (
      <div className="screen onboarding">
        <h2>Bem-vindo à mesa!</h2>
        <label className="field">
          <span>Seu nome</span>
          <input value={name} maxLength={12} placeholder="Até 12 letras" onChange={(e) => setName(e.target.value)} autoFocus />
        </label>
        <p className="muted">Escolha seu avatar</p>
        <p className="avatar-note">Você escolhe <b>só um</b> agora. Os outros você desbloqueia jogando, na loja.</p>
        <div className="avatar-grid">
          {FREE_AVATARS.map((a) => (
            <button key={a} className={`avatar-pick ${a === avatar ? 'on' : ''}`} onClick={() => setAvatar(a)} aria-label={`Avatar ${a}`}>
              <Avatar id={a} size={56} />
            </button>
          ))}
        </div>
        <button className="btn big primary" disabled={!name.trim()} onClick={() => setStep('tutorial')}>
          Continuar
        </button>
        {accountSlot && (
          <button className="btn link" onClick={() => setAcc(!acc)}>
            Já tenho conta
          </button>
        )}
        {acc && accountSlot}
      </div>
    );

  return (
    <div className="screen onboarding center">
      <Avatar id={avatar} size={96} />
      <h2>Prazer, {name.trim()}!</h2>
      <p>Você ganhou <b>100 moedas</b> de boas-vindas. Todo dia tem mais 100 esperando por você.</p>
      <p className="muted">Quer aprender as regras com um tutorial rápido (≈3 min)?</p>
      <button className="btn big primary" onClick={() => onDone(name.trim(), avatar, true)}>
        Fazer o tutorial
      </button>
      <button className="btn big" onClick={() => onDone(name.trim(), avatar, false)}>
        Pular, já sei jogar
      </button>
    </div>
  );
}

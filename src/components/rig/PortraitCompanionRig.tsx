import { CSSProperties, useEffect, useState } from 'react';
import { CompanionEmotion } from '../../companion/companionStates';
import { getCompanionRigConfig } from '../../companion/companionRigConfig';
import { PORTRAIT_RIG_ARTWORK } from './portraitRigArtwork';

interface PortraitCompanionRigProps {
  avatarId: string;
  displayName: string;
  emotion: CompanionEmotion;
  gentleAnimationsEnabled: boolean;
  width: number;
}

export function PortraitCompanionRig({ avatarId, displayName, emotion, gentleAnimationsEnabled, width }: PortraitCompanionRigProps) {
  const config = getCompanionRigConfig(avatarId);
  const artwork = PORTRAIT_RIG_ARTWORK[avatarId];
  const [isBlinking, setIsBlinking] = useState(false);

  useEffect(() => {
    if (!gentleAnimationsEnabled || emotion === 'sleeping') {
      setIsBlinking(emotion === 'sleeping');
      return;
    }

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let blinkTimer: number | null = null;
    let closeTimer: number | null = null;
    let disposed = false;
    const stop = (resetFace = true) => {
      if (blinkTimer !== null) window.clearTimeout(blinkTimer);
      if (closeTimer !== null) window.clearTimeout(closeTimer);
      blinkTimer = closeTimer = null;
      if (resetFace) setIsBlinking(false);
    };
    const schedule = () => {
      if (disposed || motionQuery.matches || document.visibilityState !== 'visible') return;
      blinkTimer = window.setTimeout(() => {
        blinkTimer = null;
        setIsBlinking(true);
        closeTimer = window.setTimeout(() => {
          closeTimer = null;
          setIsBlinking(false);
          schedule();
        }, 145);
      }, 2600 + Math.random() * 2200);
    };
    const refresh = () => {
      stop();
      if (!motionQuery.matches && document.visibilityState === 'visible') schedule();
    };
    const visibility = () => { if (document.visibilityState === 'visible') refresh(); else stop(); };
    refresh();
    motionQuery.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      disposed = true;
      stop(false);
      motionQuery.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [emotion, gentleAnimationsEnabled]);

  const style = {
    width,
    height: Math.round(width * 1.5),
    '--portrait-body-pivot-x': `${config.anchors.body[0] * 100}%`,
    '--portrait-body-pivot-y': `${config.anchors.body[1] * 100}%`,
    '--portrait-head-pivot-x': `${config.anchors.head[0] * 100}%`,
    '--portrait-head-pivot-y': `${config.anchors.head[1] * 100}%`,
    '--portrait-head-limit': `${config.headMovementLimitDeg}deg`,
    '--portrait-head-left': `${-config.headMovementLimitDeg * 0.25}deg`,
    '--portrait-head-right': `${config.headMovementLimitDeg * 0.25}deg`,
    '--portrait-breath-duration': `${4.2 - config.idleIntensity * 0.7}s`,
    '--portrait-celebration-scale': 1 + config.celebrationIntensity * 0.025,
    '--portrait-idle-intensity': config.idleIntensity,
    '--portrait-celebration-intensity': config.celebrationIntensity,
    '--portrait-reaction-intensity': config.gentleReactionIntensity,
    '--portrait-lid-color': config.eyelidColor,
    '--portrait-lid-outline': config.eyelidOutline,
  } as CSSProperties;

  return (
    <div
      className="portrait-puppet"
      style={style}
      data-animation-enabled={gentleAnimationsEnabled ? 'true' : 'false'}
      data-state={emotion}
      data-blink={isBlinking || emotion === 'sleeping' ? 'true' : 'false'}
      data-companion-id={avatarId}
      role="img"
      aria-label={`${displayName} animated companion`}
    >
      <img className="portrait-puppet-body" src={artwork.body} alt="" draggable={false} decoding="async" />
      <div className="portrait-puppet-head">
        <img src={artwork.head} alt="" draggable={false} decoding="async" />
        <svg className="portrait-puppet-lids" viewBox="0 0 1024 1536" aria-hidden="true">
          {config.eyelids.map((eye, index) => (
            <ellipse key={index} cx={eye.x} cy={eye.y} rx={eye.rx} ry={eye.ry} />
          ))}
        </svg>
      </div>
    </div>
  );
}

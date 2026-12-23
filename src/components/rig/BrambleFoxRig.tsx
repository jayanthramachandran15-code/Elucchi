import React, { useEffect, useId, useRef } from 'react';
import { CompanionEmotion } from '../../companion/companionStates';
import armLeft from '../../assests/avatars/bramble/layers/arm-left.webp';
import armRight from '../../assests/avatars/bramble/layers/arm-right.webp';
import earLeft from '../../assests/avatars/bramble/layers/ear-left.webp';
import earRight from '../../assests/avatars/bramble/layers/ear-right.webp';
import eyeLeft from '../../assests/avatars/bramble/layers/eye-left.webp';
import eyeRight from '../../assests/avatars/bramble/layers/eye-right.webp';
import irisLeft from '../../assests/avatars/bramble/layers/iris-left.webp';
import irisRight from '../../assests/avatars/bramble/layers/iris-right.webp';
import head from '../../assests/avatars/bramble/layers/head.webp';
import legLeft from '../../assests/avatars/bramble/layers/leg-left.webp';
import legRight from '../../assests/avatars/bramble/layers/leg-right.webp';
import mouth from '../../assests/avatars/bramble/layers/mouth.webp';
import neutralMouth from '../../assests/avatars/bramble/layers/mouth-neutral.webp';
import sadMouth from '../../assests/avatars/bramble/layers/mouth-sad.webp';
import { BrambleMouthState, getBrambleMouthState } from './brambleMouthState';
import tail from '../../assests/avatars/bramble/layers/tail.webp';
import torso from '../../assests/avatars/bramble/layers/torso-base.webp';

interface BrambleFoxRigProps {
  emotion: CompanionEmotion;
  isSpeaking: boolean;
  dialogueLength: number;
  gentleAnimationsEnabled: boolean;
  isWalking: boolean;
  width: number;
}

const CANVAS_WIDTH = 1024;
const CANVAS_HEIGHT = 1536;

/**
 * Source-aligned painterly puppet. Every PNG is kept on the original
 * 1024 × 1536 canvas so animation never resizes individual body parts.
 */
export const BrambleFoxRig: React.FC<BrambleFoxRigProps> = ({
  emotion,
  isSpeaking,
  dialogueLength,
  gentleAnimationsEnabled,
  isWalking,
  width,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leftPupilRef = useRef<SVGGElement | null>(null);
  const rightPupilRef = useRef<SVGGElement | null>(null);
  const clipId = `bramble-eye-aperture-${useId().replace(/:/g, '')}`;

  // Cursor tracking is local to the portrait. The source iris position is
  // gently corrected toward center, then only moves a few source pixels.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    // The source pose points slightly toward its own right. These small
    // outward corrections bring both irises toward a viewer-facing baseline.
    const base = { leftX: -15, leftY: 5, rightX: -7, rightY: 5 };
    let current = { ...base };
    let target = { ...base };
    let frame = 0;
    let touchReset: number | null = null;

    const draw = () => {
      frame = 0;
      current = {
        leftX: current.leftX + (target.leftX - current.leftX) * 0.22,
        leftY: current.leftY + (target.leftY - current.leftY) * 0.22,
        rightX: current.rightX + (target.rightX - current.rightX) * 0.22,
        rightY: current.rightY + (target.rightY - current.rightY) * 0.22,
      };
      if (leftPupilRef.current) leftPupilRef.current.setAttribute('transform', `translate(${current.leftX} ${current.leftY})`);
      if (rightPupilRef.current) rightPupilRef.current.setAttribute('transform', `translate(${current.rightX} ${current.rightY})`);
      if (Math.abs(current.leftX - target.leftX) + Math.abs(current.leftY - target.leftY) > 0.08 ||
          Math.abs(current.rightX - target.rightX) + Math.abs(current.rightY - target.rightY) > 0.08) {
        frame = window.requestAnimationFrame(draw);
      }
    };
    const moveTo = (nx: number, ny: number) => {
      // Each eye has a slightly different painted baseline. Small offsets keep
      // the paired gaze natural and safely inside the painted sclera.
      const dx = Math.max(-5, Math.min(5, nx * 5));
      const dy = Math.max(-3, Math.min(3, ny * 3));
      target = { leftX: base.leftX + dx, leftY: base.leftY + dy, rightX: base.rightX + dx, rightY: base.rightY + dy };
      if (!frame) frame = window.requestAnimationFrame(draw);
    };
    const reset = () => moveTo(0, 0);
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || !gentleAnimationsEnabled || motionQuery.matches) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      moveTo((event.clientX - rect.left) / rect.width * 2 - 1, (event.clientY - rect.top) / rect.height * 2 - 1);
    };
    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') reset();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch' || !gentleAnimationsEnabled || motionQuery.matches) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      moveTo((event.clientX - rect.left) / rect.width * 2 - 1, (event.clientY - rect.top) / rect.height * 2 - 1);
      if (touchReset !== null) window.clearTimeout(touchReset);
      touchReset = window.setTimeout(() => { touchReset = null; reset(); }, 650);
    };
    const restore = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      current = { ...base };
      target = { ...base };
      if (leftPupilRef.current) leftPupilRef.current.setAttribute('transform', `translate(${base.leftX} ${base.leftY})`);
      if (rightPupilRef.current) rightPupilRef.current.setAttribute('transform', `translate(${base.rightX} ${base.rightY})`);
    };
    const onMotionChange = () => { if (motionQuery.matches || !gentleAnimationsEnabled) restore(); };

    svg.addEventListener('pointermove', onPointerMove);
    svg.addEventListener('pointerleave', onPointerLeave);
    svg.addEventListener('pointerdown', onPointerDown);
    motionQuery.addEventListener('change', onMotionChange);
    if (!gentleAnimationsEnabled || motionQuery.matches) restore();
    return () => {
      svg.removeEventListener('pointermove', onPointerMove);
      svg.removeEventListener('pointerleave', onPointerLeave);
      svg.removeEventListener('pointerdown', onPointerDown);
      motionQuery.removeEventListener('change', onMotionChange);
      if (frame) window.cancelAnimationFrame(frame);
      if (touchReset !== null) window.clearTimeout(touchReset);
    };
  }, [gentleAnimationsEnabled]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let blinkTimer: number | null = null;
    let blinkCloseTimer: number | null = null;
    let mouthTimer: number | null = null;
    let mouthStopTimer: number | null = null;

    const stopTimers = () => {
      if (blinkTimer !== null) window.clearTimeout(blinkTimer);
      if (blinkCloseTimer !== null) window.clearTimeout(blinkCloseTimer);
      if (mouthTimer !== null) window.clearInterval(mouthTimer);
      if (mouthStopTimer !== null) window.clearTimeout(mouthStopTimer);
      blinkTimer = blinkCloseTimer = mouthTimer = mouthStopTimer = null;
    };

    const setStaticFace = () => {
      svg.dataset.blink = emotion === 'sleeping' ? 'true' : 'false';
      svg.dataset.gaze = 'center';
      svg.dataset.mouth = getBrambleMouthState(emotion, isSpeaking);
    };

    const scheduleBlink = () => {
      if (emotion === 'sleeping') return;
      blinkTimer = window.setTimeout(() => {
        blinkTimer = null;
        svg.dataset.blink = 'true';
        blinkCloseTimer = window.setTimeout(() => {
          blinkCloseTimer = null;
          svg.dataset.blink = 'false';
          scheduleBlink();
        }, 135);
      }, 2600 + Math.random() * 2400);
    };

    const startMouth = () => {
      const restingState = getBrambleMouthState(emotion, isSpeaking);
      if (!isSpeaking || emotion === 'sleeping' || restingState !== 'speaking-open') {
        svg.dataset.mouth = restingState;
        return;
      }
      const frames: BrambleMouthState[] = ['speaking-open', 'neutral', 'speaking-mid', 'neutral'];
      let frame = 0;
      svg.dataset.mouth = frames[frame];
      mouthTimer = window.setInterval(() => {
        frame = (frame + 1) % frames.length;
        svg.dataset.mouth = frames[frame];
      }, 175);
      mouthStopTimer = window.setTimeout(() => {
        if (mouthTimer !== null) window.clearInterval(mouthTimer);
        mouthTimer = null;
        mouthStopTimer = null;
        svg.dataset.mouth = getBrambleMouthState(emotion, false);
      }, Math.min(2700, Math.max(900, dialogueLength * 42)));
    };

    const refreshMotion = () => {
      stopTimers();
      if (!gentleAnimationsEnabled || motionQuery.matches) {
        setStaticFace();
        return;
      }
      svg.dataset.blink = emotion === 'sleeping' ? 'true' : 'false';
      svg.dataset.gaze = 'center';
      scheduleBlink();
      startMouth();
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refreshMotion();
      else stopTimers();
    };

    refreshMotion();
    motionQuery.addEventListener('change', refreshMotion);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      stopTimers();
      motionQuery.removeEventListener('change', refreshMotion);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [emotion, isSpeaking, dialogueLength, gentleAnimationsEnabled]);

  const image = (src: string, className?: string) => (
    <image
      href={src}
      x="0"
      y="0"
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      preserveAspectRatio="none"
      className={className}
      pointerEvents="none"
    />
  );

  return (
    <svg
      ref={svgRef}
      width={width}
      height={Math.round(width * 1.5)}
      viewBox={`0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`}
      className={`bramble-rig rig-state-${emotion}${isWalking ? ' rig-walking' : ''}${gentleAnimationsEnabled ? '' : ' rig-static'}`}
      data-blink={emotion === 'sleeping' ? 'true' : 'false'}
      data-gaze="center"
      data-mouth={getBrambleMouthState(emotion, isSpeaking)}
      role="img"
      aria-label="Bramble the Fox Ranger animated companion"
    >
      {/* Rear tail and the original painted body remain separate layers. */}
      <g className="rig-tail" style={{ transformOrigin: '638px 1068px' }}>
        {image(tail)}
      </g>
      <g className="rig-body" style={{ transformOrigin: '520px 810px' }}>
        {image(torso)}
      </g>

      {/* Legs include their original trouser, fur and boot details as one piece. */}
      <g className="rig-leg-r" style={{ transformOrigin: '410px 1010px' }}>
        {image(legLeft)}
      </g>
      <g className="rig-leg-l" style={{ transformOrigin: '555px 1010px' }}>
        {image(legRight)}
      </g>

      {/* Arms stay grouped with their cuffs, paws and source accessories. */}
      <g className="rig-upper-arm-r" style={{ transformOrigin: '350px 706px' }}>
        {image(armLeft)}
      </g>
      <g className="rig-upper-arm-l" style={{ transformOrigin: '653px 692px' }}>
        {image(armRight)}
      </g>

      <g className="rig-head" style={{ transformOrigin: '505px 462px' }}>
        {image(head)}
        <g className="rig-ear-r" style={{ transformOrigin: '337px 220px' }}>
          {image(earLeft)}
        </g>
        <g className="rig-ear-l" style={{ transformOrigin: '590px 162px' }}>
          {image(earRight)}
        </g>
        <defs>
          <clipPath id={`${clipId}-left`} clipPathUnits="userSpaceOnUse">
            <path d="M432 341 C434 320 448 307 466 304 C489 299 509 314 519 335 C525 350 515 367 499 373 C480 381 453 374 441 359 C435 352 432 346 432 341Z" />
          </clipPath>
          <clipPath id={`${clipId}-right`} clipPathUnits="userSpaceOnUse">
            <path d="M568 307 C568 286 579 270 594 269 C612 268 624 288 626 307 C628 327 617 341 600 342 C581 343 568 325 568 307Z" />
          </clipPath>
        </defs>
        <g className="rig-eyes" style={{ transformOrigin: '532px 338px' }}>
          {image(eyeLeft, 'rig-eye-left')}
          {image(eyeRight, 'rig-eye-right')}
          <g ref={leftPupilRef} className="rig-pupil-left" clipPath={`url(#${clipId}-left)`} transform="translate(-15 5)">
            {image(irisLeft)}
          </g>
          <g ref={rightPupilRef} className="rig-pupil-right" clipPath={`url(#${clipId}-right)`} transform="translate(-7 5)">
            {image(irisRight)}
          </g>
        </g>
        <g className="rig-mouth" style={{ transformOrigin: '566px 414px' }}>
          {image(neutralMouth, 'rig-mouth-neutral')}
          {image(mouth, 'rig-mouth-open')}
          {image(sadMouth, 'rig-mouth-sad')}
        </g>
      </g>
    </svg>
  );
};

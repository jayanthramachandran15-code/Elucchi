import React, { useEffect, useRef } from 'react';
import { CompanionEmotion } from '../../companion/companionStates';

interface BrambleFoxRigProps {
  emotion: CompanionEmotion;
  isSpeaking: boolean;
  dialogueLength: number;
  gentleAnimationsEnabled: boolean;
  isWalking: boolean;
  width: number;
}

/**
 * Pilot articulated 2D puppet rig for Bramble the Fox Ranger.
 * Independently animates head, ears, eyes/gaze, eyelids/blinking, eyebrows,
 * mouth lip-sync, body breathing, upper arms, forearms, hands, legs/feet, and tail.
 *
 * Blinking, eye gaze, and speaking mouth frames update `data-*` attributes
 * directly on the SVG DOM node to avoid per-frame React re-renders.
 */
export const BrambleFoxRig: React.FC<BrambleFoxRigProps> = ({
  emotion,
  isSpeaking,
  dialogueLength,
  gentleAnimationsEnabled,
  isWalking,
  width,
}) => {
  const height = Math.round(width * 1.46);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (!gentleAnimationsEnabled || prefersReduced) {
      svg.dataset.blink = emotion === 'sleeping' ? 'true' : 'false';
      svg.dataset.gaze = 'center';
      svg.dataset.mouth =
        emotion === 'sleeping' ? 'closed' : emotion === 'disappointed' ? 'sad' : 'smile';
      return;
    }

    let blinkTimer: number | null = null;
    let blinkCloseTimer: number | null = null;
    let gazeTimer: number | null = null;
    let mouthTimer: number | null = null;
    let mouthStopTimer: number | null = null;

    const scheduleBlink = () => {
      if (emotion === 'sleeping') return;
      const delay = 2600 + Math.floor(Math.random() * 2200);
      blinkTimer = window.setTimeout(() => {
        blinkTimer = null;
        svg.dataset.blink = 'true';
        blinkCloseTimer = window.setTimeout(() => {
          blinkCloseTimer = null;
          svg.dataset.blink = 'false';
          scheduleBlink();
        }, 145);
      }, delay);
    };

    const gazes = ['center', 'left', 'center', 'right'] as const;
    let gazeIdx = 0;

    const scheduleGaze = () => {
      if (emotion !== 'idle' && emotion !== 'happy') return;
      const delay = 2900 + Math.floor(Math.random() * 2200);
      gazeTimer = window.setTimeout(() => {
        gazeTimer = null;
        gazeIdx = (gazeIdx + 1) % gazes.length;
        svg.dataset.gaze = gazes[gazeIdx];
        scheduleGaze();
      }, delay);
    };

    const startMouth = () => {
      if (emotion === 'sleeping') {
        svg.dataset.mouth = 'closed';
      } else if (emotion === 'disappointed') {
        svg.dataset.mouth = 'sad';
      } else if (isSpeaking) {
        const frames = ['mid', 'open', 'mid', 'smile'] as const;
        let frameIdx = 0;
        svg.dataset.mouth = 'mid';
        mouthTimer = window.setInterval(() => {
          frameIdx = (frameIdx + 1) % frames.length;
          svg.dataset.mouth = frames[frameIdx];
        }, 135);

        const speakMs = Math.min(2700, Math.max(1000, dialogueLength * 42));
        mouthStopTimer = window.setTimeout(() => {
          if (mouthTimer !== null) {
            window.clearInterval(mouthTimer);
            mouthTimer = null;
          }
          mouthStopTimer = null;
          svg.dataset.mouth = 'smile';
        }, speakMs);
      } else {
        svg.dataset.mouth = 'smile';
      }
    };

    const stopLoops = () => {
      if (blinkTimer !== null) window.clearTimeout(blinkTimer);
      if (blinkCloseTimer !== null) window.clearTimeout(blinkCloseTimer);
      if (gazeTimer !== null) window.clearTimeout(gazeTimer);
      if (mouthTimer !== null) window.clearInterval(mouthTimer);
      if (mouthStopTimer !== null) window.clearTimeout(mouthStopTimer);
      blinkTimer = null;
      blinkCloseTimer = null;
      gazeTimer = null;
      mouthTimer = null;
      mouthStopTimer = null;
    };

    const handleVisibility = () => {
      stopLoops();
      svg.dataset.blink = emotion === 'sleeping' ? 'true' : 'false';
      svg.dataset.gaze = 'center';
      if (document.visibilityState === 'visible') {
        scheduleBlink();
        scheduleGaze();
        startMouth();
      }
    };

    // Initial gaze & mouth state
    svg.dataset.blink = emotion === 'sleeping' ? 'true' : 'false';
    svg.dataset.gaze = emotion === 'listening' || emotion === 'speaking' ? 'center' : 'center';

    if (document.visibilityState === 'visible') {
      scheduleBlink();
      scheduleGaze();
      startMouth();
    } else {
      svg.dataset.mouth = emotion === 'disappointed' ? 'sad' : 'smile';
    }
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      stopLoops();
    };
  }, [emotion, isSpeaking, dialogueLength, gentleAnimationsEnabled]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox="0 0 240 340"
      className={`bramble-rig rig-state-${emotion}${isWalking ? ' rig-walking' : ''}${gentleAnimationsEnabled ? '' : ' rig-static'}`}
      data-blink={emotion === 'sleeping' ? 'true' : 'false'}
      data-gaze="center"
      data-mouth={emotion === 'disappointed' ? 'sad' : 'smile'}
      role="img"
      aria-label="Bramble the Fox Ranger animated companion"
    >
      <defs>
        <linearGradient id="fox-coat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E97932" />
          <stop offset="100%" stopColor="#C4561D" />
        </linearGradient>
        <linearGradient id="ranger-cape" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#657B48" />
          <stop offset="100%" stopColor="#445630" />
        </linearGradient>
        <linearGradient id="tunic-cream" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5EAD3" />
          <stop offset="100%" stopColor="#DECBAE" />
        </linearGradient>
        <linearGradient id="boot-leather" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#895936" />
          <stop offset="100%" stopColor="#5C381F" />
        </linearGradient>
      </defs>

      {/* 1. TAIL (behind hips) */}
      <g className="rig-tail">
        <path
          d="M132 232 C170 218 202 236 198 264 C194 286 160 288 134 260 Z"
          fill="url(#fox-coat)"
          stroke="#4A2D1B"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M174 232 C194 236 202 254 196 268 C186 278 168 276 164 264 C172 256 176 244 174 232 Z"
          fill="#FAF0DA"
        />
      </g>

      {/* 2. CAPE BACK DRAPE */}
      <g className="rig-cloak-back">
        <path
          d="M72 146 L48 214 Q120 226 190 212 L168 144 Z"
          fill="#3E4E2B"
          stroke="#2F3B20"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>

      {/* 3. LEGS (Upper -> Lower -> Boots/Feet) */}
      <g className="rig-leg-r">
        <g className="rig-upper-leg-r">
          <path
            d="M84 226 L112 226 L108 266 L82 266 Z"
            fill="#596A42"
            stroke="#344024"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="80" y="262" width="30" height="11" rx="3" fill="#BFA972" stroke="#5A4528" strokeWidth="1.8" />
        </g>
        <g className="rig-lower-leg-r">
          <rect x="86" y="272" width="18" height="20" fill="#D86526" stroke="#4A2D1B" strokeWidth="2" />
          <g className="rig-foot-r">
            <path
              d="M78 290 L108 290 L110 310 C110 317 72 317 70 310 C68 303 76 298 78 290 Z"
              fill="url(#boot-leather)"
              stroke="#3E2414"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <rect x="83" y="298" width="16" height="5" rx="1.5" fill="#4A2D1B" />
            <rect x="88" y="297" width="6" height="7" rx="1" fill="#E3B354" stroke="#5C381F" strokeWidth="1" />
          </g>
        </g>
      </g>

      <g className="rig-leg-l">
        <g className="rig-upper-leg-l">
          <path
            d="M124 226 L154 226 L158 266 L130 266 Z"
            fill="#596A42"
            stroke="#344024"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="128" y="262" width="32" height="11" rx="3" fill="#BFA972" stroke="#5A4528" strokeWidth="1.8" />
        </g>
        <g className="rig-lower-leg-l">
          <rect x="135" y="272" width="18" height="20" fill="#D86526" stroke="#4A2D1B" strokeWidth="2" />
          <g className="rig-foot-l">
            <path
              d="M132 290 L160 290 L168 310 C168 317 130 317 130 310 Z"
              fill="url(#boot-leather)"
              stroke="#3E2414"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <rect x="138" y="298" width="16" height="5" rx="1.5" fill="#4A2D1B" />
            <rect x="143" y="297" width="6" height="7" rx="1" fill="#E3B354" stroke="#5C381F" strokeWidth="1" />
          </g>
        </g>
      </g>

      {/* 4. BODY & RANGER TUNIC / CAPE */}
      <g className="rig-body">
        {/* Tunic */}
        <path
          d="M84 146 L156 146 L162 232 Q120 242 78 232 Z"
          fill="url(#tunic-cream)"
          stroke="#5A4528"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Waist belt */}
        <rect x="82" y="198" width="76" height="10" rx="3" fill="#7D4F2D" stroke="#4A2D1B" strokeWidth="1.8" />
        <rect x="113" y="196" width="14" height="14" rx="2.5" fill="#E3B354" stroke="#5C381F" strokeWidth="1.6" />

        {/* Crossbody satchel strap */}
        <path d="M148 142 L82 214" stroke="#7D4F2D" strokeWidth="7" strokeLinecap="round" />

        {/* Moss-green hooded ranger cape shoulders */}
        <path
          d="M72 142 Q120 128 168 142 L176 186 Q146 194 134 156 L120 152 L106 156 Q94 194 64 186 Z"
          fill="url(#ranger-cape)"
          stroke="#344024"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Gold leaf clasp */}
        <circle cx="120" cy="144" r="9.5" fill="#E5B657" stroke="#6D472C" strokeWidth="2" />
        <path d="M120 138 C116 142 116 146 120 149 C124 146 124 142 120 138 Z" fill="#657B48" />

        {/* Satchel pouch on right hip */}
        <g transform="translate(62, 200)">
          <rect x="0" y="0" width="34" height="30" rx="8" fill="#8E5A36" stroke="#4A2D1B" strokeWidth="2.2" />
          <path d="M0 6 Q17 18 34 6 L34 0 L0 0 Z" fill="#A66B42" stroke="#4A2D1B" strokeWidth="1.8" />
          <rect x="14" y="10" width="6" height="8" rx="1.5" fill="#E3B354" />
        </g>
      </g>

      {/* 5. RIGHT ARM (Viewer's Left: Upper Arm -> Forearm -> Hand) */}
      <g className="rig-upper-arm-r">
        <path
          d="M84 152 L66 180 L78 188 L94 162 Z"
          fill="#EFE3C8"
          stroke="#5A4528"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <g className="rig-forearm-r">
          <path
            d="M68 180 L84 186 L88 176 L74 170 Z"
            fill="#D86526"
            stroke="#4A2D1B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <g className="rig-hand-r">
            <circle cx="88" cy="182" r="9" fill="#4E3426" stroke="#2D1B10" strokeWidth="2" />
          </g>
        </g>
      </g>

      {/* 6. LEFT ARM (Viewer's Right: Upper Arm -> Forearm -> Hand + Golden Compass) */}
      <g className="rig-upper-arm-l">
        <path
          d="M154 152 L172 178 L160 186 L144 162 Z"
          fill="#EFE3C8"
          stroke="#5A4528"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <g className="rig-forearm-l">
          <path
            d="M168 178 L164 152 L154 156 L158 182 Z"
            fill="#D86526"
            stroke="#4A2D1B"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <g className="rig-hand-l">
            <circle cx="160" cy="150" r="9" fill="#4E3426" stroke="#2D1B10" strokeWidth="2" />
            {/* Golden Ranger Compass */}
            <g transform="translate(166, 134)">
              <circle cx="0" cy="-14" r="3.5" fill="none" stroke="#C89332" strokeWidth="2" />
              <circle cx="0" cy="0" r="12" fill="#E8BA5A" stroke="#6D472C" strokeWidth="2" />
              <circle cx="0" cy="0" r="8.5" fill="#FFF7E2" stroke="#B77B20" strokeWidth="1" />
              <polygon points="0,-6 2.2,0 0,6 -2.2,0" fill="#C94C38" />
            </g>
          </g>
        </g>
      </g>

      {/* 7. HEAD, EARS, EYES, EYELIDS, EYEBROWS & MOUTH */}
      <g className="rig-head">
        {/* Right Ear (Viewer's Left) */}
        <g className="rig-ear-r">
          <path
            d="M84 68 L68 20 L106 46 Z"
            fill="url(#fox-coat)"
            stroke="#4A2D1B"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M68 20 L82 31 L73 36 Z" fill="#4A2D1B" />
          <path d="M84 62 L76 34 L100 48 Z" fill="#FAF0DA" />
        </g>

        {/* Left Ear (Viewer's Right) */}
        <g className="rig-ear-l">
          <path
            d="M156 68 L172 20 L134 46 Z"
            fill="url(#fox-coat)"
            stroke="#4A2D1B"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M172 20 L158 31 L167 36 Z" fill="#4A2D1B" />
          <path d="M156 62 L164 34 L140 48 Z" fill="#FAF0DA" />
        </g>

        {/* Fox Head Base */}
        <path
          d="M72 86 C72 52 100 40 120 40 C140 40 168 52 168 86 C174 102 164 126 120 128 C76 126 66 102 72 86 Z"
          fill="url(#fox-coat)"
          stroke="#4A2D1B"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />

        {/* Cream Cheeks & Muzzle */}
        <path
          d="M74 96 C88 86 104 94 120 104 C136 94 152 86 166 96 C162 118 142 128 120 128 C98 128 78 118 74 96 Z"
          fill="#FAF0DA"
        />

        {/* Eyes Group */}
        <g className="rig-eyes">
          {/* Eye Whites */}
          <ellipse className="rig-eye-white" cx="101" cy="83" rx="11" ry="12" fill="#FFFDF8" stroke="#3E2414" strokeWidth="2" />
          <ellipse className="rig-eye-white" cx="139" cy="83" rx="11" ry="12" fill="#FFFDF8" stroke="#3E2414" strokeWidth="2" />

          {/* Pupils + Amber Irises (animated via data-gaze) */}
          <g className="rig-pupils">
            <circle cx="102" cy="84" r="7" fill="#C4741B" />
            <circle cx="102" cy="84" r="4.5" fill="#2B190E" />
            <circle cx="99.5" cy="81" r="2.2" fill="#FFFFFF" />

            <circle cx="140" cy="84" r="7" fill="#C4741B" />
            <circle cx="140" cy="84" r="4.5" fill="#2B190E" />
            <circle cx="137.5" cy="81" r="2.2" fill="#FFFFFF" />
          </g>

          {/* Curved closed-eye smile used for Bramble's happy expression. */}
          <g className="rig-happy-eyes" fill="none" stroke="#3E2414" strokeWidth="3" strokeLinecap="round">
            <path d="M92 85 Q101 76 110 85" />
            <path d="M130 85 Q139 76 148 85" />
          </g>

          {/* Eyelids (animated via data-blink & sleeping) */}
          <g className="rig-eyelids">
            <ellipse cx="101" cy="83" rx="11.5" ry="12.5" fill="#E0702D" stroke="#4A2D1B" strokeWidth="2" />
            <ellipse cx="139" cy="83" rx="11.5" ry="12.5" fill="#E0702D" stroke="#4A2D1B" strokeWidth="2" />
            <path d="M92 85 Q101 91 110 85" stroke="#3E2414" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M130 85 Q139 91 148 85" stroke="#3E2414" strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>
        </g>

        {/* Expressive Eyebrows */}
        <g className="rig-eyebrows">
          <path
            className="rig-brow-r"
            d="M91 66 Q101 60 110 66"
            stroke="#3E2414"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            className="rig-brow-l"
            d="M130 66 Q139 60 149 66"
            stroke="#3E2414"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Nose */}
        <ellipse cx="120" cy="99" rx="5.5" ry="4" fill="#2D1B10" />

        {/* Animated Mouth Group */}
        <g className="rig-mouth">
          <path
            className="mouth-shape mouth-closed"
            d="M111 110 Q120 114 129 110"
            stroke="#3E2414"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            className="mouth-shape mouth-smile"
            d="M108 108 Q120 118 132 108"
            stroke="#3E2414"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <g className="mouth-shape mouth-mid">
            <path
              d="M109 108 Q120 120 131 108 Z"
              fill="#6E241D"
              stroke="#3E2414"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <ellipse cx="120" cy="113" rx="4.5" ry="2.2" fill="#E68A7B" />
          </g>
          <g className="mouth-shape mouth-open">
            <path
              d="M107 107 Q120 126 133 107 Z"
              fill="#6E241D"
              stroke="#3E2414"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <ellipse cx="120" cy="115" rx="5.5" ry="3.2" fill="#E68A7B" />
          </g>
          <path
            className="mouth-shape mouth-sad"
            d="M111 114 Q120 108 129 114"
            stroke="#3E2414"
            strokeWidth="2.3"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      </g>
    </svg>
  );
};

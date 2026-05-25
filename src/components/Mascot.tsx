import React from 'react';

interface MascotProps {
  state: 'idle' | 'correct' | 'wrong' | 'victory';
  bubbleText?: string;
}

export default function Mascot({ state, bubbleText }: MascotProps) {
  // Eye paths/styles depending on state
  const renderEyes = () => {
    switch (state) {
      case 'correct':
        // Happy arch or heart eyes
        return (
          <>
            {/* Left Happy Eye */}
            <path
              d="M 33 48 C 33 42, 43 42, 43 48"
              fill="none"
              stroke="#5D4037"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Right Happy Eye */}
            <path
              d="M 57 48 C 57 42, 67 42, 67 48"
              fill="none"
              stroke="#5D4037"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </>
        );
      case 'wrong':
        // Dizzy cross eyes or teary eyes
        return (
          <>
            {/* Left Cross Eye */}
            <path
              d="M 33 44 L 41 52 M 41 44 L 33 52"
              fill="none"
              stroke="#5D4037"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {/* Right Cross Eye */}
            <path
              d="M 59 44 L 67 52 M 67 44 L 59 52"
              fill="none"
              stroke="#5D4037"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </>
        );
      case 'victory':
        // Twinkling/Sparkling happy eyes
        return (
          <>
            {/* Left Winking/Happy Eye */}
            <path
              d="M 32 48 Q 38 40 44 48"
              fill="none"
              stroke="#5D4037"
              strokeWidth="4"
              strokeLinecap="round"
            />
            {/* Right Sparkle Star Eye */}
            <path
              d="M 60 42 L 62 46 L 66 48 L 62 50 L 60 54 L 58 50 L 54 48 L 58 46 Z"
              fill="#FFD54F"
            />
          </>
        );
      case 'idle':
      default:
        // Regular blinking cute dots
        return (
          <>
            {/* Left Eye */}
            <ellipse
              cx="38"
              cy="48"
              rx="4.5"
              ry="6"
              fill="#5D4037"
              className="origin-[38px_48px] animate-mascot-blink"
            />
            {/* Right Eye */}
            <ellipse
              cx="62"
              cy="48"
              rx="4.5"
              ry="6"
              fill="#5D4037"
              className="origin-[62px_48px] animate-mascot-blink"
            />
          </>
        );
    }
  };

  // Mouth path depending on state
  const renderMouth = () => {
    switch (state) {
      case 'correct':
        // Big open happy mouth
        return (
          <path
            d="M 44 58 Q 50 68 56 58 Z"
            fill="#E57373"
            stroke="#5D4037"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        );
      case 'wrong':
        // Flat/squiggly worried mouth
        return (
          <path
            d="M 44 60 Q 50 56 56 60"
            fill="none"
            stroke="#5D4037"
            strokeWidth="3"
            strokeLinecap="round"
          />
        );
      case 'victory':
        // Super wide joyous display mouth
        return (
          <path
            d="M 42 56 Q 50 68 58 56"
            fill="none"
            stroke="#5D4037"
            strokeWidth="4"
            strokeLinecap="round"
          />
        );
      case 'idle':
      default:
        // Sweet kitten mouth (猫咪嘴/W型嘴)
        return (
          <path
            d="M 44 58 Q 47 61 50 58 Q 53 61 56 58"
            fill="none"
            stroke="#5D4037"
            strokeWidth="3"
            strokeLinecap="round"
          />
        );
    }
  };

  // Blush cheek circles
  const renderBlush = () => {
    const isSad = state === 'wrong';
    return (
      <>
        <circle cx="28" cy="54" r="5" fill={isSad ? '#90CAF9' : '#FFA7A7'} opacity={isSad ? 0.6 : 0.8} />
        <circle cx="72" cy="54" r="5" fill={isSad ? '#90CAF9' : '#FFA7A7'} opacity={isSad ? 0.6 : 0.8} />
      </>
    );
  };

  // Left & Right Arm representations
  const renderArms = () => {
    if (state === 'correct' || state === 'victory') {
      // Arms raised high in the air
      return (
        <>
          {/* Raised Left Arm */}
          <path
            d="M 18 64 C 10 52, 6 42, 10 38 C 14 34, 20 44, 24 54"
            fill="#FFE0B2"
            stroke="#5D4037"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Raised Right Arm */}
          <path
            d="M 82 64 C 90 52, 94 42, 90 38 C 86 34, 80 44, 76 54"
            fill="#FFE0B2"
            stroke="#5D4037"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </>
      );
    }

    if (state === 'wrong') {
      // Arms hiding face or held down sheepishly
      return (
        <>
          {/* Left Arm covering cheek */}
          <path
            d="M 18 64 C 15 64, 24 58, 28 58"
            fill="#FFE0B2"
            stroke="#5D4037"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Right Arm covering cheek */}
          <path
            d="M 82 64 C 85 64, 76 58, 72 58"
            fill="#FFE0B2"
            stroke="#5D4037"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      );
    }

    // Idle: Resting comfortably on hips or soft sides
    return (
      <>
        {/* Left Arm resting */}
        <path
          d="M 18 64 C 10 68, 12 76, 20 72"
          fill="#FFE0B2"
          stroke="#5D4037"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Right Arm resting */}
        <path
          d="M 82 64 C 90 68, 88 76, 80 72"
          fill="#FFE0B2"
          stroke="#5D4037"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
      </>
    );
  };

  // Hat/Ear decorations depending on state
  const renderAccessories = () => {
    if (state === 'victory') {
      // Give the bear a little golden king/queen crown!
      return (
        <g id="crown" transform="translate(37, 2) scale(0.26)">
          <polygon
            points="50,15 90,80 10,80"
            fill="#FFD54F"
            stroke="#5D4037"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <polygon
            points="50,15 70,55 30,55"
            fill="#FFB300"
            stroke="#5D4037"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <circle cx="50" cy="15" r="6" fill="#E57373" stroke="#5D4037" strokeWidth="4" />
          <polygon points="10,80 50,45 90,80" fill="#FFC107" stroke="#5D4037" strokeWidth="6" strokeLinejoin="round" />
        </g>
      );
    }
    return null;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 my-2 select-none">
      {/* SVG Mascot Character (Custard/Pudding Bear) */}
      <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex-shrink-0 animate-soft-float">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-md"
        >
          {/* Bear Outer Ears */}
          <circle cx="22" cy="24" r="14" fill="#FFE0B2" stroke="#5D4037" strokeWidth="3.5" />
          <circle cx="78" cy="24" r="14" fill="#FFE0B2" stroke="#5D4037" strokeWidth="3.5" />
          
          {/* Bear Ear Inners */}
          <circle cx="22" cy="24" r="8" fill="#FFB7B2" />
          <circle cx="78" cy="24" r="8" fill="#FFB7B2" />

          {/* Bear Main Body Head */}
          <rect
            x="12"
            y="24"
            width="76"
            height="64"
            rx="32"
            ry="32"
            fill="#FFE0B2"
            stroke="#5D4037"
            strokeWidth="3.5"
          />

          {/* Bear Muzzle Snout */}
          <ellipse cx="50" cy="59" rx="14" ry="10" fill="#FFF" stroke="#5D4037" strokeWidth="2.5" />
          <polygon points="46,54 54,54 50,59" fill="#5D4037" stroke="#5D4037" strokeWidth="1" strokeLinejoin="round" />

          {/* Dynamic Parts */}
          {renderBlush()}
          {renderEyes()}
          {renderMouth()}
          {renderArms()}
          {renderAccessories()}
          
          {/* Subtle sweat drop when user answers wrong */}
          {state === 'wrong' && (
            <path
              d="M 80 40 Q 82 46 80 50 Q 77 46 80 40"
              fill="#90CAF9"
              className="animate-bounce"
            />
          )}
        </svg>
      </div>

      {/* Speech Chat Bubble */}
      {bubbleText && (
        <div className="relative bg-white text-gray-700 px-5 py-3 rounded-2xl max-w-xs text-base sm:text-lg font-medium tracking-wide shadow-sm border-2 border-[#EBF2F7] flex items-center justify-center macaron-shadow-sm">
          {/* Left Arrow for desktop */}
          <div className="hidden sm:block absolute left-0 top-1/2 -translate-x-2 -translate-y-2 w-4 h-4 bg-white border-l-2 border-b-2 border-[#EBF2F7] rotate-45" />
          {/* Top Arrow for mobile */}
          <div className="block sm:hidden absolute top-0 left-1/2 -translate-x-2 -translate-y-2 w-4 h-4 bg-white border-l-2 border-t-2 border-[#EBF2F7] rotate-45" />
          <p className="text-center relative z-10 leading-relaxed font-sans select-none text-emerald-800">
            {bubbleText}
          </p>
        </div>
      )}
    </div>
  );
}

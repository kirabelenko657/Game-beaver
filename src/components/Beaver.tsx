import React from 'react';
import { motion } from 'motion/react';

interface BeaverProps {
  isWhacked: boolean;
  isActive: boolean;
  onClick: (e: React.MouseEvent) => void;
  size?: number;
}

export const Beaver: React.FC<BeaverProps> = ({
  isWhacked,
  isActive,
  onClick,
  size = 140,
}) => {
  return (
    <div
      className="relative flex items-center justify-center cursor-none select-none"
      style={{ width: size, height: size }}
      onClick={(e) => {
        if (isActive && !isWhacked) {
          onClick(e);
        }
      }}
    >
      {/* Dizzy/Hitting Stars & Bump */}
      {isWhacked && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 pointer-events-none z-30">
          <motion.div
            initial={{ scale: 0, y: 10 }}
            animate={{ scale: [1, 1.2, 1], y: [0, -5, 0], rotate: 360 }}
            transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
            className="flex space-x-1"
          >
            {/* Spinning Golden Stars */}
            <svg className="w-5 h-5 text-yellow-400 drop-shadow" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
            <svg className="w-4 h-4 text-yellow-300 drop-shadow" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
          </motion.div>
        </div>
      )}

      {/* Beaver body with motion */}
      <motion.div
        className="w-full h-full relative flex items-end justify-center"
        initial={{ y: 100, scaleY: 0.8 }}
        animate={
          isActive
            ? isWhacked
              ? { y: 20, scaleY: 0.9, rotate: [0, -10, 10, -10, 0] } // Whacked state bounce
              : { y: 0, scaleY: 1, rotate: 0 } // Active popping state
            : { y: 100, scaleY: 0.8, rotate: 0 } // Hidden state
        }
        transition={
          isWhacked
            ? { type: "spring", stiffness: 400, damping: 10 }
            : { type: "spring", stiffness: 350, damping: 18 }
        }
      >
        <svg
          viewBox="0 0 200 200"
          className="w-full h-full filter drop-shadow-md overflow-visible"
        >
          {/* Background Soil/Dust Splash (only when appearing/active) */}
          {isActive && !isWhacked && (
            <motion.path
              d="M 40,170 C 40,160 60,150 100,150 C 140,150 160,160 160,170 C 160,180 140,185 100,185 C 60,185 40,180 40,170 Z"
              fill="#5C4033"
              opacity="0.3"
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1 }}
            />
          )}

          {/* Beaver Ears */}
          <g id="ears">
            {/* Left Ear */}
            <path
              d="M 50,75 C 35,75 35,45 55,45 C 70,45 70,65 65,75"
              fill="#5F3A22"
              stroke="#3A2010"
              strokeWidth="4"
            />
            <path
              d="M 50,70 C 42,70 42,53 53,53 C 62,53 62,65 59,70"
              fill="#D2B48C"
            />

            {/* Right Ear */}
            <path
              d="M 150,75 C 165,75 165,45 145,45 C 130,45 130,65 135,75"
              fill="#5F3A22"
              stroke="#3A2010"
              strokeWidth="4"
            />
            <path
              d="M 150,70 C 158,70 158,53 147,53 C 138,53 138,65 141,70"
              fill="#D2B48C"
            />
          </g>

          {/* Beaver Main Head & Torso */}
          <path
            d="M 45,170 C 40,130 50,65 100,65 C 150,65 160,130 155,170 C 155,180 45,180 45,170 Z"
            fill="#72482E"
            stroke="#3A2010"
            strokeWidth="5"
            strokeLinejoin="round"
          />

          {/* Beaver Belly/Chest patch */}
          <path
            d="M 70,170 C 70,140 85,130 100,130 C 115,130 130,140 130,170"
            fill="#EEDBB5"
          />

          {/* Beaver Light Muzzle Area */}
          <path
            d="M 65,125 C 65,100 80,95 100,95 C 120,95 135,100 135,125 C 135,145 120,150 100,150 C 80,150 65,145 65,125 Z"
            fill="#E4C89D"
            stroke="#5F3A22"
            strokeWidth="2.5"
          />

          {/* Beaver Whiskers */}
          <g stroke="#402008" strokeWidth="2.5" strokeLinecap="round" opacity="0.8">
            {/* Left side whiskers */}
            <line x1="60" y1="125" x2="25" y2="120" />
            <line x1="58" y1="133" x2="20" y2="135" />
            <line x1="61" y1="140" x2="28" y2="148" />

            {/* Right side whiskers */}
            <line x1="140" y1="125" x2="175" y2="120" />
            <line x1="142" y1="133" x2="180" y2="135" />
            <line x1="139" y1="140" x2="172" y2="148" />
          </g>

          {/* Eyebrows */}
          {!isWhacked ? (
            <g stroke="#3A2010" strokeWidth="4.5" strokeLinecap="round">
              <path d="M 65,77 C 72,73 80,75 83,79" fill="none" />
              <path d="M 135,77 C 128,73 120,75 117,79" fill="none" />
            </g>
          ) : (
            <g stroke="#3A2010" strokeWidth="4.5" strokeLinecap="round">
              {/* Worried tilted eyebrows */}
              <path d="M 65,75 C 72,81 80,81 83,77" fill="none" />
              <path d="M 135,75 C 128,81 120,81 117,77" fill="none" />
            </g>
          )}

          {/* Eyes */}
          {!isWhacked ? (
            <g id="healthy-eyes">
              {/* Left Eye (with blink animation potential) */}
              <circle cx="75" cy="88" r="8" fill="#1A1A1A" />
              <circle cx="73" cy="85" r="2.5" fill="#FFFFFF" />

              {/* Right Eye */}
              <circle cx="125" cy="88" r="8" fill="#1A1A1A" />
              <circle cx="123" cy="85" r="2.5" fill="#FFFFFF" />
            </g>
          ) : (
            <g id="whacked-eyes" stroke="#3A2010" strokeWidth="4.5" strokeLinecap="round">
              {/* Left Cross Eye */}
              <line x1="68" y1="81" x2="82" y2="95" />
              <line x1="82" y1="81" x2="68" y2="95" />

              {/* Right Cross Eye */}
              <line x1="118" y1="81" x2="132" y2="95" />
              <line x1="132" y1="81" x2="118" y2="95" />
            </g>
          )}

          {/* Comical Band-aid on Cheek (only when whacked) */}
          {isWhacked && (
            <g transform="translate(130, 115) rotate(15)">
              <rect x="0" y="0" width="28" height="11" rx="2" fill="#ECA277" stroke="#9E5830" strokeWidth="1" />
              <circle cx="14" cy="5.5" r="2" fill="#D18357" />
              <line x1="7" y1="2" x2="7" y2="9" stroke="#D18357" strokeWidth="1" />
              <line x1="21" y1="2" x2="21" y2="9" stroke="#D18357" strokeWidth="1" />
            </g>
          )}

          {/* Big Buck Teeth (Trademark Beaver Feature!) */}
          <g id="buck-teeth">
            {/* White teeth sticking out under the nose */}
            <rect
              x="89"
              y="136"
              width="10"
              height="18"
              rx="1.5"
              fill="#FFFFFF"
              stroke="#2B1D0E"
              strokeWidth="2.5"
            />
            <rect
              x="101"
              y="136"
              width="10"
              height="18"
              rx="1.5"
              fill="#FFFFFF"
              stroke="#2B1D0E"
              strokeWidth="2.5"
            />
            {/* Line splitting the teeth */}
            <line x1="100" y1="136" x2="100" y2="153" stroke="#2B1D0E" strokeWidth="1.5" />
          </g>

          {/* Cute Nose */}
          <path
            d="M 86,118 C 86,110 114,110 114,118 C 114,127 86,127 86,118 Z"
            fill="#211E1D"
          />
          {/* Nose shine */}
          <ellipse cx="94" cy="116" rx="4" ry="2" fill="#FFFFFF" opacity="0.6" />

          {/* Mouth/Muzzle lines */}
          <path
            d="M 88,126 C 94,132 100,132 100,132 C 100,132 106,132 112,126"
            fill="none"
            stroke="#3A2010"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* Cute pink rosy cheeks */}
          <circle cx="68" cy="112" r="5" fill="#FF7F7F" opacity="0.4" />
          <circle cx="132" cy="112" r="5" fill="#FF7F7F" opacity="0.4" />

          {/* Red swelling bump on head when whacked */}
          {isWhacked && (
            <motion.path
              d="M 90,65 C 90,52 110,52 110,65 Z"
              fill="#FF4C4C"
              stroke="#8B0000"
              strokeWidth="2"
              initial={{ scaleY: 0 }}
              animate={{ scaleY: 1.3 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
              className="origin-bottom"
            />
          )}
        </svg>
      </motion.div>
    </div>
  );
};

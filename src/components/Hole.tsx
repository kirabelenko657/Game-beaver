import React from 'react';
import { Beaver } from './Beaver';
import { motion, AnimatePresence } from 'motion/react';

interface HoleProps {
  id: number;
  isActive: boolean;
  isWhacked: boolean;
  onWhack: (e: React.MouseEvent) => void;
  onMiss: () => void;
  isPlaying: boolean;
}

export const Hole: React.FC<HoleProps> = ({
  id,
  isActive,
  isWhacked,
  onWhack,
  onMiss,
  isPlaying,
}) => {
  const handleCellClick = (e: React.MouseEvent) => {
    if (isPlaying) {
      if (isActive) {
        if (!isWhacked) {
          onWhack(e);
        }
      } else {
        onMiss();
      }
    }
  };

  return (
    <div
      id={`hole-${id}`}
      onClick={handleCellClick}
      className={`relative flex flex-col items-center justify-end h-36 w-full max-w-[150px] md:h-44 md:max-w-[180px] bg-emerald-950/20 rounded-2xl p-2 select-none border border-emerald-800/10 hover:bg-emerald-900/10 transition-colors overflow-hidden group ${
        isPlaying ? 'cursor-none' : 'cursor-pointer'
      }`}
    >
      {/* 3D Underground Hole Back Shadow */}
      <div className="absolute bottom-6 w-5/6 h-12 bg-stone-900 rounded-[50%] border-t border-stone-950/40 z-0 shadow-inner" />

      {/* Beaver Container with clipping (overflow-hidden) */}
      <div className="absolute bottom-6 w-full h-32 overflow-hidden flex items-end justify-center z-10 pointer-events-none">
        <Beaver
          isActive={isActive}
          isWhacked={isWhacked}
          onClick={(e) => {
            // Stop propagation to prevent hitting the cell underneath twice
            e.stopPropagation();
            onWhack(e);
          }}
          size={110}
        />
      </div>

      {/* 3D Hole Front Grass/Earth Mound Lip */}
      <div className="absolute bottom-0 w-11/12 h-10 bg-gradient-to-t from-emerald-800 via-emerald-600 to-emerald-500 rounded-[50%] border-b-4 border-emerald-900 z-20 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200">
        {/* Hole outline rim accent */}
        <div className="absolute top-0.5 w-11/12 h-6 border-t-2 border-emerald-400/40 rounded-[50%]" />
        
        {/* Stone details in the soil */}
        <div className="absolute left-4 bottom-2 w-2 h-1 bg-stone-600 rounded-full opacity-60" />
        <div className="absolute right-6 bottom-3 w-1.5 h-1 bg-stone-600 rounded-full opacity-60" />
      </div>

      {/* Dirt splashes on the sides */}
      <div className="absolute bottom-0.5 left-2 w-3 h-3 bg-yellow-900/40 rounded-full blur-xs z-25" />
      <div className="absolute bottom-0.5 right-2 w-3 h-3 bg-yellow-900/40 rounded-full blur-xs z-25" />
    </div>
  );
};

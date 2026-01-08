
import React from 'react';
import { SqlBlock, SqlBlockType } from '../types';

interface BlockProps {
  block: SqlBlock;
  onClick: () => void;
  onDragStart?: (e: React.DragEvent) => void;
  isUsed?: boolean;
  className?: string;
}

const getBlockColor = (type: SqlBlockType) => {
  switch (type) {
    case SqlBlockType.COMMAND: return 'bg-blue-500 text-white border-blue-600';
    case SqlBlockType.COLUMN: return 'bg-amber-100 text-amber-800 border-amber-200';
    case SqlBlockType.TABLE: return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    case SqlBlockType.OPERATOR: return 'bg-rose-100 text-rose-800 border-rose-200';
    case SqlBlockType.VALUE: return 'bg-purple-100 text-purple-800 border-purple-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const Block: React.FC<BlockProps> = ({ block, onClick, onDragStart, isUsed, className = '' }) => {
  return (
    <button
      onClick={onClick}
      draggable={!isUsed}
      onDragStart={onDragStart}
      className={`
        px-4 py-2 rounded-lg font-mono font-bold text-sm border-2 transition-all block-shadow
        ${getBlockColor(block.type)}
        ${isUsed ? 'opacity-40 cursor-not-allowed scale-95' : 'hover:scale-105 active:scale-95 cursor-grab active:cursor-grabbing'}
        ${className}
      `}
      disabled={isUsed}
    >
      {block.text}
    </button>
  );
};

export default Block;

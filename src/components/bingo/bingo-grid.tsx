'use client';

import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BingoCell } from './bingo-cell';
import { Goal, MilestoneType } from '@/types';
import { cn } from '@/lib/utils';

interface BingoGridProps {
  goals: Goal[];
  gridSize: number;
  onCellClick: (position: number) => void;
  onProgressUpdate?: (position: number, progress: number) => void;
  completedMilestones?: MilestoneType[];
  exportMode?: boolean;
}

// Generate BINGO-style header letters based on grid size
function getBingoHeaders(size: number): string[] {
  const letters = 'BINGO'.split('');
  if (size <= 5) {
    return letters.slice(0, size);
  }
  // For larger grids, repeat or extend
  const extended = 'GOALS!!'.split('');
  return extended.slice(0, size);
}

export function BingoGrid({
  goals,
  gridSize,
  onCellClick,
  onProgressUpdate,
  completedMilestones = [],
  exportMode = false,
}: BingoGridProps) {
  // Create a map of position to goal for quick lookup
  const goalMap = useMemo(() => {
    const map = new Map<number, Goal>();
    goals.forEach((goal) => map.set(goal.position, goal));
    return map;
  }, [goals]);

  // Get all highlighted positions from milestones
  const highlightedPositions = useMemo(() => {
    const positions = new Set<number>();
    completedMilestones.forEach((milestone) => {
      milestone.indices.forEach((index) => positions.add(index));
    });
    return positions;
  }, [completedMilestones]);

  // Generate grid positions
  const positions = Array.from({ length: gridSize * gridSize }, (_, i) => i);
  const headers = getBingoHeaders(gridSize);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03,
      },
    },
  };

  const cellVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring' as const,
        stiffness: 400,
        damping: 25,
      },
    },
  };

  return (
    <div className='w-full flex justify-center p-4 md:p-8'>
      {/* Bingo Card Container */}
      <div className='bingo-card rounded-lg overflow-hidden w-full max-w-xl'>
        {/* BINGO Header Row */}
        <div
          className='grid bingo-header'
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
          }}
        >
          {headers.map((letter, i) => (
            <div
              key={i}
              className='flex items-center justify-center py-3 md:py-4 text-xl md:text-3xl font-bold tracking-widest'
            >
              {letter}
            </div>
          ))}
        </div>

        {/* Bingo Grid */}
        <motion.div
          className='grid bg-neutral-200'
          style={{
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gap: '1px',
          }}
          variants={containerVariants}
          initial='hidden'
          animate='visible'
        >
          {positions.map((position) => (
            <motion.div
              key={position}
              variants={cellVariants}
              className='bg-white'
            >
              <BingoCell
                goal={goalMap.get(position)}
                position={position}
                isHighlighted={highlightedPositions.has(position)}
                onCellClick={onCellClick}
                onProgressUpdate={onProgressUpdate}
                gridSize={gridSize}
                exportMode={exportMode}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

// Utility function to check for milestone completions
export function checkMilestones(
  goals: Goal[],
  gridSize: number
): MilestoneType[] {
  const milestones: MilestoneType[] = [];
  const completedPositions = new Set(
    goals.filter((g) => g.isCompleted).map((g) => g.position)
  );

  // Check rows
  for (let row = 0; row < gridSize; row++) {
    const rowIndices = Array.from(
      { length: gridSize },
      (_, col) => row * gridSize + col
    );
    if (rowIndices.every((i) => completedPositions.has(i))) {
      milestones.push({
        type: 'row',
        indices: rowIndices,
        label: `Row ${row + 1} Complete!`,
      });
    }
  }

  // Check columns
  for (let col = 0; col < gridSize; col++) {
    const colIndices = Array.from(
      { length: gridSize },
      (_, row) => row * gridSize + col
    );
    if (colIndices.every((i) => completedPositions.has(i))) {
      milestones.push({
        type: 'column',
        indices: colIndices,
        label: `Column ${col + 1} Complete!`,
      });
    }
  }

  // Check main diagonal (top-left to bottom-right)
  const mainDiagonal = Array.from(
    { length: gridSize },
    (_, i) => i * gridSize + i
  );
  if (mainDiagonal.every((i) => completedPositions.has(i))) {
    milestones.push({
      type: 'diagonal',
      indices: mainDiagonal,
      label: 'Main Diagonal Complete!',
    });
  }

  // Check anti-diagonal (top-right to bottom-left)
  const antiDiagonal = Array.from(
    { length: gridSize },
    (_, i) => i * gridSize + (gridSize - 1 - i)
  );
  if (antiDiagonal.every((i) => completedPositions.has(i))) {
    milestones.push({
      type: 'diagonal',
      indices: antiDiagonal,
      label: 'Anti-Diagonal Complete!',
    });
  }

  // Check corners
  const corners = [
    0,
    gridSize - 1,
    gridSize * (gridSize - 1),
    gridSize * gridSize - 1,
  ];
  if (corners.every((i) => completedPositions.has(i))) {
    milestones.push({
      type: 'corners',
      indices: corners,
      label: 'Four Corners Complete!',
    });
  }

  // Check blackout (all completed)
  if (completedPositions.size === gridSize * gridSize) {
    milestones.push({
      type: 'blackout',
      indices: Array.from({ length: gridSize * gridSize }, (_, i) => i),
      label: 'BLACKOUT! All Goals Complete!',
    });
  }

  return milestones;
}

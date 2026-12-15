'use client';

interface DifficultyFilterProps {
  difficulties: string[];
  activeDifficulty: string;
  onDifficultyChange: (difficulty: string) => void;
}

export default function DifficultyFilter({
  difficulties,
  activeDifficulty,
  onDifficultyChange,
}: DifficultyFilterProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {difficulties.map((difficulty) => (
        <button
          key={difficulty}
          aria-pressed={activeDifficulty === difficulty}
          onClick={() => onDifficultyChange(difficulty)}
          className={`px-4 py-2 text-sm font-medium rounded-full border transition-colors ${
            activeDifficulty === difficulty
              ? 'border-[#18594a] bg-[#18594a] text-white'
              : 'border-[#193e36]/20 text-[#193e36] hover:border-[#18594a]'
          }`}
        >
          {difficulty}
        </button>
      ))}
    </div>
  );
}

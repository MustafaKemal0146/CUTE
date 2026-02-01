// C.U.T.E ConfidenceMeter Component - Mustafa Kemal Çıngıl
import { motion } from 'framer-motion';
import type { ConfidenceLevel } from '../../types';

interface ConfidenceMeterProps {
  score: number;
  level?: ConfidenceLevel;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const levelColors: Record<ConfidenceLevel, string> = {
  'Very Low': 'from-red-600 to-red-500',
  'Low': 'from-red-500 to-red-400',
  'Medium': 'from-yellow-500 to-yellow-400',
  'High': 'from-green-500 to-green-400',
  'Very High': 'from-emerald-500 to-emerald-400',
};

const levelLabels: Record<ConfidenceLevel, string> = {
  'Very Low': 'Very Low Confidence',
  'Low': 'Low Confidence',
  'Medium': 'Medium Confidence',
  'High': 'High Confidence',
  'Very High': 'Very High Confidence',
};

function getLevel(score: number): ConfidenceLevel {
  if (score < 30) return 'Very Low';
  if (score < 50) return 'Low';
  if (score < 70) return 'Medium';
  if (score < 90) return 'High';
  return 'Very High';
}

const sizeClasses = {
  sm: { bar: 'h-2', text: 'text-xs' },
  md: { bar: 'h-3', text: 'text-sm' },
  lg: { bar: 'h-4', text: 'text-base' },
};

export function ConfidenceMeter({ score, level, showLabel = true, size = 'md' }: ConfidenceMeterProps) {
  const actualLevel = level || getLevel(score);
  const { bar, text } = sizeClasses[size];

  return (
    <div className="w-full">
      {showLabel && (
        <div className={`flex justify-between mb-1 ${text}`}>
          <span className="text-white/70">{levelLabels[actualLevel]}</span>
          <span className="text-white font-medium">{score}%</span>
        </div>
      )}
      <div className={`w-full bg-white/10 rounded-full overflow-hidden ${bar}`}>
        <motion.div
          className={`h-full bg-gradient-to-r ${levelColors[actualLevel]} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

export function CircularConfidence({ score, size = 100 }: { score: number; size?: number }) {
  const level = getLevel(score);
  const strokeWidth = size / 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  const colorMap: Record<ConfidenceLevel, string> = {
    'Very Low': '#dc2626',
    'Low': '#ef4444',
    'Medium': '#eab308',
    'High': '#22c55e',
    'Very High': '#10b981',
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colorMap[level]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-2xl font-bold text-white">{score}%</span>
      </div>
    </div>
  );
}

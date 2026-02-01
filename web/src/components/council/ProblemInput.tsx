// C.U.T.E ProblemInput Component - Mustafa Kemal Çıngıl
import { useState } from 'react';
import { motion } from 'framer-motion';
import { GlassCard } from '../ui';

interface ProblemInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minLength?: number;
  maxLength?: number;
}

export function ProblemInput({
  value,
  onChange,
  placeholder = 'Describe the problem or decision you need help with...',
  minLength = 50,
  maxLength = 5000,
}: ProblemInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const charCount = value.length;
  const isValid = charCount >= minLength && charCount <= maxLength;
  const progress = Math.min((charCount / minLength) * 100, 100);

  return (
    <GlassCard padding="none" className={`transition-all duration-300 ${isFocused ? 'ring-2 ring-honey-400/50' : ''}`}>
      <div className="p-4">
        <label className="block text-sm font-medium text-white/70 mb-2">
          Problem Statement
        </label>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          rows={6}
          maxLength={maxLength}
          className="w-full bg-transparent text-white placeholder-white/30 resize-none focus:outline-none"
        />
      </div>
      
      <div className="px-4 pb-4">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            {charCount < minLength ? (
              <span className="text-yellow-400">
                {minLength - charCount} more characters needed
              </span>
            ) : (
              <span className="text-green-400">✓ Ready</span>
            )}
          </div>
          <span className={`${charCount > maxLength * 0.9 ? 'text-yellow-400' : 'text-white/50'}`}>
            {charCount}/{maxLength}
          </span>
        </div>
        
        <div className="mt-2 h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${isValid ? 'bg-green-400' : 'bg-honey-400'}`}
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>
    </GlassCard>
  );
}

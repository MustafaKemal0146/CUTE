// C.U.T.E GlassCard Component - Mustafa Kemal Çıngıl
import { motion, type HTMLMotionProps } from 'framer-motion';
import { forwardRef } from 'react';

interface GlassCardProps extends HTMLMotionProps<'div'> {
  variant?: 'default' | 'hover' | 'glow';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingClasses = {
  none: '',
  sm: 'p-3',
  md: 'p-6',
  lg: 'p-8',
};

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ children, className = '', variant = 'default', padding = 'md', ...props }, ref) => {
    const baseClasses = 'glass rounded-2xl';
    const variantClasses = {
      default: '',
      hover: 'transition-all duration-300 hover:bg-white/15 hover:border-white/30',
      glow: 'animate-pulse-glow',
    };

    return (
      <motion.div
        ref={ref}
        className={`${baseClasses} ${paddingClasses[padding]} ${variantClasses[variant]} ${className}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassCard.displayName = 'GlassCard';

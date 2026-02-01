// C.U.T.E StreamingText Component - Mustafa Kemal Çıngıl
import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';

interface StreamingTextProps {
  content: string;
  isComplete: boolean;
  className?: string;
}

export function StreamingText({ content, isComplete, className = '' }: StreamingTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [content]);

  // Format content with markdown-like styling
  const formatContent = (text: string) => {
    // Split by headers (### or ##)
    const lines = text.split('\n');
    return lines.map((line, i) => {
      if (line.startsWith('### ')) {
        return (
          <h4 key={i} className="text-honey-400 font-semibold mt-3 mb-1 text-sm">
            {line.replace('### ', '')}
          </h4>
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h3 key={i} className="text-honey-400 font-bold mt-4 mb-2">
            {line.replace('## ', '')}
          </h3>
        );
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return (
          <li key={i} className="text-white/80 ml-4 text-sm list-disc">
            {line.replace(/^[-*] /, '')}
          </li>
        );
      }
      if (line.match(/^\d+\. /)) {
        return (
          <li key={i} className="text-white/80 ml-4 text-sm list-decimal">
            {line.replace(/^\d+\. /, '')}
          </li>
        );
      }
      if (line.startsWith('**') && line.endsWith('**')) {
        return (
          <p key={i} className="text-white font-semibold mt-2 text-sm">
            {line.replace(/\*\*/g, '')}
          </p>
        );
      }
      if (line.trim() === '') {
        return <br key={i} />;
      }
      return (
        <p key={i} className="text-white/80 text-sm leading-relaxed">
          {line}
        </p>
      );
    });
  };

  return (
    <div
      ref={containerRef}
      className={`overflow-y-auto prose prose-invert prose-sm max-w-none ${className}`}
    >
      <div className="space-y-1">
        {formatContent(content)}
        {!isComplete && (
          <motion.span
            className="inline-block w-2 h-4 bg-honey-400 ml-1 align-middle"
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          />
        )}
      </div>
    </div>
  );
}

export function TypewriterText({ text, speed = 30 }: { text: string; speed?: number }) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    
    let index = 0;
    containerRef.current.textContent = '';
    
    const interval = setInterval(() => {
      if (containerRef.current && index < text.length) {
        containerRef.current.textContent += text[index];
        index++;
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [text, speed]);

  return <span ref={containerRef} className="text-white/90" />;
}

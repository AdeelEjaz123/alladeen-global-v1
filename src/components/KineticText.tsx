import { motion } from 'framer-motion';

interface KineticTextProps {
  text: string;
  tag?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  delay?: number;
  highlightWord?: string;
  highlightClass?: string;
}

export default function KineticText({
  text,
  tag = 'h2',
  className = '',
  delay = 0,
  highlightWord,
  highlightClass = 'text-[#108A00]'
}: KineticTextProps) {
  const words = text.split(' ');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.045,
        delayChildren: delay
      }
    }
  };

  const wordVariants = {
    hidden: {
      opacity: 0,
      y: '100%',
      rotateX: -20
    },
    visible: {
      opacity: 1,
      y: '0%',
      rotateX: 0,
      transition: {
        duration: 0.65,
        ease: [0.16, 1, 0.3, 1] as const
      }
    }
  };

  const Component = motion[tag] as any;

  return (
    <Component
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      className={`inline-flex flex-wrap gap-x-[0.28em] gap-y-1 ${className}`}
      style={{ perspective: '1000px' }}
    >
      {words.map((word, i) => {
        const isHighlight = highlightWord && word.toLowerCase().includes(highlightWord.toLowerCase());
        return (
          <span key={i} className="inline-block overflow-hidden py-0.5">
            <motion.span
              variants={wordVariants}
              className={`inline-block will-change-transform ${isHighlight ? highlightClass : ''}`}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </Component>
  );
}

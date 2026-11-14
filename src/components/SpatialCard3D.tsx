import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';

interface SpatialCard3DProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  depth?: number;
}

export default function SpatialCard3D({
  children,
  className = '',
  maxTilt = 7,
}: SpatialCard3DProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, opacity: 0 });

  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Normalized (-1 to 1)
    const normX = (x / rect.width - 0.5) * 2;
    const normY = (y / rect.height - 0.5) * 2;

    setRotateX(-normY * maxTilt);
    setRotateY(normX * maxTilt);
    setGlarePos({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 0.14
    });
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
    setGlarePos(prev => ({ ...prev, opacity: 0 }));
    setIsHovered(false);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="w-full"
    >
      <motion.div
        animate={{
          rotateX,
          rotateY,
        }}
        transition={{
          type: "spring",
          stiffness: 280,
          damping: 24,
          mass: 0.5
        }}
        className={`relative transition-shadow duration-300 ${className}`}
        style={{
          transformStyle: isHovered ? "preserve-3d" : "flat",
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          textRendering: 'optimizeLegibility',
        }}
      >
        {/* Specular Glare Layer */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl z-30 transition-opacity duration-300"
          style={{
            opacity: glarePos.opacity,
            background: `radial-gradient(circle 280px at ${glarePos.x}% ${glarePos.y}%, rgba(255, 255, 255, 0.6), transparent 70%)`
          }}
        />

        {/* Card Content - Crisp vector rendering without translateZ raster blur */}
        <div className="w-full h-full">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

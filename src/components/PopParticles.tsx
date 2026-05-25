import React, { useEffect, useState } from 'react';

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  angle: number;
  distance: number;
}

const PASTEL_COLORS = [
  '#FFB7B2', '#FFDAC1', '#FFF5BA', '#E2F0CB', '#B5EAD7', '#C7CEEA', 
  '#FFC6FF', '#BDB2FF', '#CAFFBF', '#FDFFB6', '#FFADAD', '#A0C4FF'
];

export default function PopParticles({ active }: { active: boolean }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (active) {
      // Generate a batch of particles shooting from the center
      const newParticles: Particle[] = Array.from({ length: 18 }).map((_, i) => {
        const angle = (i * 20 + Math.random() * 10) * (Math.PI / 180);
        const distance = 80 + Math.random() * 100;
        return {
          id: Date.now() + i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          color: PASTEL_COLORS[Math.floor(Math.random() * PASTEL_COLORS.length)],
          size: 8 + Math.random() * 14,
          angle: angle,
          distance: distance
        };
      });
      setParticles(newParticles);

      const timer = setTimeout(() => {
        setParticles([]);
      }, 950);
      return () => clearTimeout(timer);
    }
  }, [active]);

  if (particles.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-visible z-50">
      {particles.map((p) => {
        // We can define style using custom properties or inline CSS for dynamic coordinates
        return (
          <div
            key={p.id}
            className="absolute rounded-full opacity-0"
            style={{
              width: `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.06))',
              animation: `particle-fly-pop 0.9s cubic-bezier(0.1, 0.8, 0.25, 1) forwards`,
              transform: `translate(${p.x}px, ${p.y}px)`,
              '--tx': `${p.x}px`,
              '--ty': `${p.y}px`,
            } as any}
          />
        );
      })}

      <style>{`
        @keyframes particle-fly-pop {
          0% {
            transform: translate(0px, 0px) scale(0.3);
            opacity: 1;
          }
          70% {
            opacity: 0.9;
          }
          100% {
            transform: translate(var(--tx), var(--ty)) scale(0.1);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

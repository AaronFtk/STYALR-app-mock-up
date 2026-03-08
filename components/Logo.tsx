import React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "w-32" }) => (
  <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="stylar-gradient" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#E5439C" />
        <stop offset="100%" stopColor="#6B2C91" />
      </linearGradient>
    </defs>
    
    {/* Hanger */}
    <path 
      d="M 225 95 
         C 245 80, 235 45, 210 50 
         C 190 55, 195 90, 200 120 
         L 90 175 
         Q 200 160, 310 175 
         L 200 120" 
      stroke="url(#stylar-gradient)" 
      strokeWidth="16" 
      strokeLinecap="round" 
      strokeLinejoin="round"
      fill="none"
    />
    
    {/* Sparkle */}
    <path 
      d="M 280 55 
         Q 280 80, 305 80 
         Q 280 80, 280 105 
         Q 280 80, 255 80 
         Q 280 80, 280 55 Z" 
      fill="url(#stylar-gradient)" 
    />
    
    {/* Text */}
    <text 
      x="200" 
      y="260" 
      fontFamily="Georgia, serif" 
      fontSize="76" 
      fill="url(#stylar-gradient)" 
      textAnchor="middle"
    >
      Stylar
    </text>
  </svg>
);


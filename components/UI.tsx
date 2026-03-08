
import React from 'react';

export const Button: React.FC<{
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  className?: string;
  disabled?: boolean;
}> = ({ onClick, children, variant = 'primary', className = '', disabled }) => {
  const base = "px-6 py-3 rounded-full font-medium transition-all flex items-center justify-center gap-2 active:scale-95";
  const variants = {
    primary: "bg-black text-white hover:bg-gray-800 disabled:bg-gray-400",
    secondary: "bg-white text-black shadow-sm border border-gray-100 hover:bg-gray-50",
    outline: "border-2 border-black text-black bg-transparent hover:bg-black hover:text-white",
    ghost: "text-gray-600 hover:text-black hover:bg-gray-100"
  };

  return (
    <button 
      disabled={disabled}
      onClick={onClick} 
      className={`${base} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 ${className}`}>
    {children}
  </div>
);

export const SectionHeader: React.FC<{ title: string; subtitle?: string; action?: React.ReactNode }> = ({ title, subtitle, action }) => (
  <div className="flex justify-between items-end mb-4">
    <div>
      <h2 className="text-xl font-bold text-gray-900">{title}</h2>
      {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

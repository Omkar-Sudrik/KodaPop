import React from 'react';

interface KodapopWordmarkProps {
  className?: string;
}

export const KodapopWordmark: React.FC<KodapopWordmarkProps> = ({ className = '' }) => {
  return (
    <span className={`inline-flex items-baseline font-black tracking-tight select-none ${className}`}>
      <span className="text-[#DC2626]">K</span>
      <span className="text-[#1C1917]">oda</span>
      <span className="text-[#DB2777]">p</span>
      <span className="text-[#1C1917]">op</span>
    </span>
  );
};

export default KodapopWordmark;


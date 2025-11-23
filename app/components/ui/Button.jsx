import React from 'react';
import { cn } from '../../lib/utils';

const Button = ({ children, onClick, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "px-3 py-1.5 rounded-[4px] font-medium transition-colors duration-200 flex items-center gap-2 text-sm select-none cursor-pointer";
  
  const variants = {
    primary: "bg-[#2383E2] text-white hover:bg-[#1D70C2] shadow-sm",
    secondary: "bg-white text-[#37352F] border border-[#D3D1CB] hover:bg-[#F7F7F5]",
    ghost: "text-[#6B6B6B] hover:bg-[#EFEFED] hover:text-[#37352F]",
    danger: "text-[#EB5757] hover:bg-[#FFEEEE]",
    active: "bg-[#EFEFED] text-[#37352F] font-semibold" 
  };
  
  return (
    <button onClick={onClick} className={cn(baseStyle, variants[variant], className)} {...props}>
      {children}
    </button>
  );
};

export default Button;

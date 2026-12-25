// @ts-nocheck
import { forwardRef } from "react";

const Button = forwardRef(({ 
  children, 
  variant = "primary", 
  size = "md", 
  disabled = false,
  loading = false,
  icon: Icon,
  iconPosition = "left",
  className = "",
  ...props 
}, ref) => {
  const baseClasses = "inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-gradient-to-r from-[#9333EA] to-[#4F46E5] text-white hover:from-[#7C3AED] hover:to-[#3730A3] focus:ring-[#9333EA] transform hover:scale-105",
    secondary: "backdrop-blur-xl bg-white/10 border border-white/20 text-white hover:bg-white/20 focus:ring-white/20",
    ghost: "text-white/80 hover:text-white hover:bg-white/10",
    danger: "bg-red-500 text-white hover:bg-red-600 focus:ring-red-500"
  };
  
  const sizes = {
    sm: "px-3 py-2 text-sm",
    md: "px-4 py-3 text-base",
    lg: "px-8 py-4 text-lg"
  };

  const iconSizes = {
    sm: 14,
    md: 16,
    lg: 20
  };

  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
          Loading...
        </>
      ) : (
        <>
          {Icon && iconPosition === "left" && (
            <Icon size={iconSizes[size]} className="mr-2" />
          )}
          {children}
          {Icon && iconPosition === "right" && (
            <Icon size={iconSizes[size]} className="ml-2" />
          )}
        </>
      )}
    </button>
  );
});

Button.displayName = "Button";

export default Button;
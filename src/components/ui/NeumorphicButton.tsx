import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface NeumorphicButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
    children: React.ReactNode;
    onClick?: () => void;
    variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
    className?: string;
    icon?: React.ReactNode;
}

const NeumorphicButton: React.FC<NeumorphicButtonProps> = ({
    children,
    onClick,
    variant = 'primary',
    size = 'md',
    disabled = false,
    className = '',
    icon,
    ...props
}) => {
    const sizeClasses = {
        sm: "px-4 py-2 text-sm",
        md: "px-6 py-3",
        lg: "px-8 py-4 text-lg",
    };

    const baseClasses = "rounded-button font-semibold flex items-center gap-2 justify-center disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200";

    const variantClasses = {
        primary: "bg-gradient-primary text-white shadow-button hover:shadow-lg",
        secondary: "bg-surface-100 text-slate-700 border border-surface-200 hover:bg-surface-200",
        success: "bg-gradient-success text-white shadow-md",
        danger: "bg-gradient-to-br from-red-500 to-red-600 text-white shadow-md",
        outline: "bg-transparent border-2 border-primary-500 text-primary-600 hover:bg-primary-50",
    };

    return (
        <motion.button
            onClick={onClick}
            disabled={disabled}
            whileTap={{ scale: 0.97 }}
            whileHover={!disabled ? { scale: 1.02, y: -1 } : {}}
            className={cn(baseClasses, sizeClasses[size], variantClasses[variant], className)}
            {...props}
        >
            {icon && <span>{icon}</span>}
            {children}
        </motion.button>
    );
};

export default NeumorphicButton;

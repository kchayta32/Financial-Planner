import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface NeumorphicCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
    hover?: boolean;
    variant?: 'default' | 'glass' | 'outlined';
}

const NeumorphicCard: React.FC<NeumorphicCardProps> = ({
    children,
    className = '',
    onClick,
    hover = false,
    variant = 'default',
    ...props
}) => {
    const variants = {
        default: "bg-white shadow-card",
        glass: "bg-white/80 backdrop-blur-glass shadow-glass border border-white/50",
        outlined: "bg-white/50 border-2 border-primary-200",
    };

    return (
        <motion.div
            onClick={onClick}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "rounded-card p-6",
                variants[variant],
                hover && "cursor-pointer transition-all duration-300",
                className
            )}
            whileHover={hover ? {
                y: -4,
                boxShadow: "0 8px 24px rgba(59, 130, 246, 0.15), 0 12px 32px rgba(0, 0, 0, 0.1)",
                transition: { duration: 0.25 }
            } : {}}
            transition={{ duration: 0.4 }}
            {...props}
        >
            {children}
        </motion.div>
    );
};

export default NeumorphicCard;

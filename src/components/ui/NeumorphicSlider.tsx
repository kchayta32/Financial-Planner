import React from 'react';
import { motion } from 'framer-motion';

interface NeumorphicSliderProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    formatValue?: (value: number) => string;
}

const NeumorphicSlider: React.FC<NeumorphicSliderProps> = ({
    label,
    value,
    onChange,
    min,
    max,
    step = 1,
    unit = '',
    formatValue,
}) => {
    const displayValue = formatValue ? formatValue(value) : `${value}${unit}`;
    const percentage = ((value - min) / (max - min)) * 100;

    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-600">{label}</label>
                <motion.span
                    key={displayValue}
                    initial={{ scale: 1.2, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-primary-600 font-bold text-lg"
                >
                    {displayValue}
                </motion.span>
            </div>
            <div className="relative">
                {/* Track background with gradient fill */}
                <div className="absolute inset-0 h-2 rounded-full bg-surface-200 top-1/2 -translate-y-1/2"></div>
                <motion.div
                    className="absolute h-2 rounded-full bg-gradient-primary top-1/2 -translate-y-1/2"
                    initial={{ width: 0 }}
                    animate={{ width: `${percentage}%` }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                ></motion.div>
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    className="
                        relative w-full h-2 rounded-full appearance-none cursor-pointer
                        bg-transparent z-10
                        [&::-webkit-slider-thumb]:appearance-none
                        [&::-webkit-slider-thumb]:w-6
                        [&::-webkit-slider-thumb]:h-6
                        [&::-webkit-slider-thumb]:rounded-full
                        [&::-webkit-slider-thumb]:bg-white
                        [&::-webkit-slider-thumb]:border-[3px]
                        [&::-webkit-slider-thumb]:border-primary-500
                        [&::-webkit-slider-thumb]:shadow-button
                        [&::-webkit-slider-thumb]:cursor-pointer
                        [&::-webkit-slider-thumb]:transition-all
                        [&::-webkit-slider-thumb]:duration-200
                        [&::-webkit-slider-thumb]:hover:scale-110
                        [&::-webkit-slider-thumb]:hover:shadow-lg
                        [&::-moz-range-thumb]:w-6
                        [&::-moz-range-thumb]:h-6
                        [&::-moz-range-thumb]:rounded-full
                        [&::-moz-range-thumb]:bg-white
                        [&::-moz-range-thumb]:border-[3px]
                        [&::-moz-range-thumb]:border-primary-500
                        [&::-moz-range-thumb]:shadow-button
                        [&::-moz-range-thumb]:cursor-pointer
                        [&::-moz-range-thumb]:transition-all
                        [&::-moz-range-thumb]:duration-200
                        [&::-moz-range-thumb]:hover:scale-110
                    "
                />
            </div>
        </div>
    );
};

export default NeumorphicSlider;

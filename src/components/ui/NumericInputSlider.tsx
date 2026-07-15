import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface NumericInputSliderProps {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    formatValue?: (value: number) => string;
    isCurrency?: boolean;
}

const NumericInputSlider: React.FC<NumericInputSliderProps> = ({
    label,
    value,
    onChange,
    min,
    max,
    step = 1,
    unit = '',
    formatValue,
    isCurrency = false,
}) => {
    const [inputValue, setInputValue] = useState(value.toString());
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
        if (!isFocused) {
            setInputValue(value.toString());
        }
    }, [value, isFocused]);

    const displayValue = formatValue ? formatValue(value) : `${value}${unit}`;
    const percentage = ((value - min) / (max - min)) * 100;

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        // Allow empty string, numbers, and decimal points
        if (newValue === '' || /^-?\d*\.?\d*$/.test(newValue)) {
            setInputValue(newValue);
        }
    };

    const handleInputBlur = () => {
        setIsFocused(false);
        let numValue = parseFloat(inputValue);

        if (isNaN(numValue) || inputValue === '') {
            numValue = value; // Revert to previous value
        } else {
            // Clamp value between min and max
            numValue = Math.max(min, Math.min(max, numValue));

            // Round to step precision
            const stepDecimals = step.toString().split('.')[1]?.length || 0;
            numValue = Math.round(numValue / step) * step;
            numValue = parseFloat(numValue.toFixed(stepDecimals));
        }

        setInputValue(numValue.toString());
        onChange(numValue);
    };

    const handleInputFocus = () => {
        setIsFocused(true);
        setInputValue(value.toString());
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.currentTarget.blur();
        }
    };

    const formatInputDisplay = () => {
        if (isFocused) {
            return inputValue;
        }
        return value.toString();
    };

    return (
        <div className="space-y-3">
            <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</label>
                <div className="flex items-center gap-2">
                    {!isFocused && (
                        <motion.span
                            key={displayValue}
                            initial={{ scale: 1.2, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="text-primary-600 dark:text-primary-400 font-bold text-lg"
                        >
                            {displayValue}
                        </motion.span>
                    )}
                    <div className="relative">
                        <input
                            type="text"
                            inputMode="decimal"
                            value={formatInputDisplay()}
                            onChange={handleInputChange}
                            onFocus={handleInputFocus}
                            onBlur={handleInputBlur}
                            onKeyDown={handleKeyDown}
                            className={`
                                w-24 px-3 py-1.5 text-sm font-semibold text-right
                                bg-white dark:bg-slate-700 
                                border-2 border-primary-200 dark:border-slate-600
                                rounded-lg
                                focus:border-primary-500 dark:focus:border-primary-400
                                focus:outline-none focus:ring-2 focus:ring-primary-200 dark:focus:ring-primary-500/30
                                transition-all duration-200
                                ${isFocused ? 'text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-300'}
                            `}
                        />
                        {unit && !isCurrency && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                                {unit}
                            </span>
                        )}
                    </div>
                </div>
            </div>
            <div className="relative">
                {/* Track background with gradient fill */}
                <div className="absolute inset-0 h-2 rounded-full bg-surface-200 dark:bg-slate-700 top-1/2 -translate-y-1/2"></div>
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

export default NumericInputSlider;

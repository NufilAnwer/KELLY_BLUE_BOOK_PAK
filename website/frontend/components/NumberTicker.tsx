'use client';

import React, { useEffect } from 'react';
import { useMotionValue, useSpring, useTransform, motion } from 'framer-motion';

interface NumberTickerProps {
  value: number;
  prefix?: string;
  className?: string;
}

export const NumberTicker: React.FC<NumberTickerProps> = ({
  value,
  prefix = 'PKR ',
  className = '',
}) => {
  const motionVal = useMotionValue(0);
  const springVal = useSpring(motionVal, {
    stiffness: 75,
    damping: 18,
    mass: 0.8,
  });

  const display = useTransform(springVal, (current) => {
    const rounded = Math.round(current);
    return `${prefix}${rounded.toLocaleString()}`;
  });

  useEffect(() => {
    motionVal.set(value);
  }, [value, motionVal]);

  return <motion.span className={className}>{display}</motion.span>;
};


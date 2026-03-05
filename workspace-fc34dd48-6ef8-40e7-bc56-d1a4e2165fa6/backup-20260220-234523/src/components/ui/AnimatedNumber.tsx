'use client';

import { useState, useEffect, useRef, ReactNode } from 'react';

// 格式化数字 - 取整
export function formatNumber(num: number): string {
  const rounded = Math.round(num);
  if (rounded >= 1000000) {
    return (rounded / 1000000).toFixed(1) + 'M';
  }
  if (rounded >= 1000) {
    return (rounded / 1000).toFixed(1) + 'K';
  }
  return rounded.toLocaleString();
}

// 格式化货币（泰铢）- 取整
export function formatCurrency(num: number): string {
  const rounded = Math.round(num);
  return '฿' + rounded.toLocaleString();
}

interface AnimatedNumberProps {
  value: number;
  format?: 'number' | 'currency' | 'decimal' | 'percent';
  duration?: number;
  className?: string;
}

// 数字动画组件 - 平滑过渡数字变化
export function AnimatedNumber({ 
  value, 
  format = 'number', 
  duration = 400,
  className = ''
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);
  const animationRef = useRef<number | null>(null);

  useEffect(() => {
    if (prevValueRef.current !== value) {
      const startValue = prevValueRef.current;
      prevValueRef.current = value;
      
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      
      const startTime = Date.now();
      
      const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // 使用 easeOutCubic 缓动函数
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentValue = startValue + (value - startValue) * eased;
        
        setDisplayValue(currentValue);
        
        if (progress < 1) {
          animationRef.current = requestAnimationFrame(animate);
        }
      };
      
      animationRef.current = requestAnimationFrame(animate);
    }
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [value, duration]);

  const formatValue = (v: number): string => {
    switch (format) {
      case 'currency':
        return formatCurrency(v);
      case 'decimal':
        return v.toFixed(2);
      case 'percent':
        return v.toFixed(1) + '%';
      default:
        return formatNumber(v);
    }
  };

  return <span className={`tabular-nums ${className}`}>{formatValue(displayValue)}</span>;
}

// 高度动画容器组件 - 用于内容高度变化时的平滑过渡
interface AnimatedHeightProps {
  children: ReactNode;
  deps: unknown[];
  className?: string;
}

export function AnimatedHeight({ children, deps, className = '' }: AnimatedHeightProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<string>('auto');
  const isFirstRender = useRef(true);
  const prevDepsRef = useRef<unknown[]>([]);
  const depsKey = useRef<string>('');

  const currentDepsKey = JSON.stringify(deps);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      prevDepsRef.current = deps;
      depsKey.current = currentDepsKey;
      return;
    }

    if (currentDepsKey === depsKey.current || !containerRef.current) {
      prevDepsRef.current = deps;
      return;
    }

    const currentHeight = containerRef.current.scrollHeight;
    setHeight(`${currentHeight}px`);
    
    const frame = requestAnimationFrame(() => {
      setHeight('auto');
    });

    depsKey.current = currentDepsKey;
    prevDepsRef.current = deps;
    
    return () => cancelAnimationFrame(frame);
  }, [currentDepsKey]);

  return (
    <div
      ref={containerRef}
      className={`transition-[height] duration-500 ease-in-out ${className}`}
      style={{ height, overflow: 'hidden' }}
    >
      {children}
    </div>
  );
}

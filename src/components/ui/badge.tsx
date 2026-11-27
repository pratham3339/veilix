import * as React from 'react';
import { cn } from '@/utils/cn';
import type { PIICategory } from '@/types';

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  className?: string;
}

export function Badge({
  className,
  variant = 'default',
  ...props
}: BadgeProps) {
  const variants = {
    default: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
    destructive: 'bg-destructive text-destructive-foreground',
    outline: 'border border-input bg-background',
  };

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

const CATEGORY_STYLE: Record<PIICategory, { bg: string; text: string }> = {
  email: { bg: 'bg-blue-50', text: 'text-blue-700' },
  phone: { bg: 'bg-green-50', text: 'text-green-700' },
  ipv4: { bg: 'bg-amber-50', text: 'text-amber-700' },
  pan: { bg: 'bg-purple-50', text: 'text-purple-700' },
  aadhaar: { bg: 'bg-red-50', text: 'text-red-700' },
  credit_card: { bg: 'bg-pink-50', text: 'text-pink-700' },
};

interface CategoryBadgeProps {
  category: PIICategory;
  size?: 'sm' | 'default';
  className?: string;
}

export function CategoryBadge({
  category,
  size = 'sm',
  className,
}: CategoryBadgeProps) {
  const style = CATEGORY_STYLE[category];
  const sizing = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={cn(
        'rounded-full border px-2 py-0.5 text-xs font-semibold border-transparent',
        style.bg,
        style.text,
        sizing,
        className
      )}
    >
      {category}
    </span>
  );
}

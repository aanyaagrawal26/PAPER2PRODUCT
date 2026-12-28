type Variant = 'default' | 'success' | 'warning' | 'error' | 'info';

interface BadgeProps {
  variant?: Variant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<
  Variant,
  { container: string; dot: string }
> = {
  default: {
    container: 'bg-[#EEE9DF] text-[#5C5750] border border-[#DDD5C8]',
    dot: 'bg-[#B8B2A8]',
  },
  success: {
    container: 'bg-[#C8D9CE] text-[#3D6B4F] border border-[#8FA896]',
    dot: 'bg-[#3D6B4F]',
  },
  warning: {
    container: 'bg-[#f5e9c8] text-[#8a6200] border border-[#d4b96b]',
    dot: 'bg-[#c89400]',
  },
  error: {
    container: 'bg-[#f5d5cd] text-[#C0472A] border border-[#e09080]',
    dot: 'bg-[#C0472A]',
  },
  info: {
    container: 'bg-[#dde8f0] text-[#2a5478] border border-[#90b8d0]',
    dot: 'bg-[#2a7ab5]',
  },
};

export function Badge({ variant = 'default', children, className = '' }: BadgeProps) {
  const styles = variantStyles[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-mono font-medium ${styles.container} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${styles.dot}`} aria-hidden="true" />
      {children}
    </span>
  );
}

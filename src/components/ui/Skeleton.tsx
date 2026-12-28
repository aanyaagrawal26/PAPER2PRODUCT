interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
  rounded?: boolean;
}

export function Skeleton({ className = '', width, height, rounded = false }: SkeletonProps) {
  const style: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    height: typeof height === 'number' ? `${height}px` : height,
  };

  return (
    <div
      aria-hidden="true"
      className={[
        'animate-pulse bg-[#DDD5C8]',
        rounded ? 'rounded-full' : 'rounded-sm',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
    />
  );
}

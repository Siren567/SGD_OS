import logoUrl from '@/assets/logo.png';

type Variant = 'mark' | 'full' | 'hero';
type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZES: Record<Size, number> = {
  xs: 24,
  sm: 32,
  md: 44,
  lg: 64,
  xl: 128,
};

interface LogoProps {
  variant?: Variant;
  size?: Size;
  glow?: boolean;
  showText?: boolean;
  className?: string;
}

export default function Logo({
  variant = 'full',
  size,
  glow = false,
  showText,
  className = '',
}: LogoProps) {
  const px = SIZES[size ?? (variant === 'hero' ? 'xl' : variant === 'mark' ? 'sm' : 'md')];
  const withText = showText ?? variant === 'full';

  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div
        className={`relative shrink-0 rounded-2xl overflow-hidden ${
          glow ? 'shadow-[0_0_60px_-10px_rgba(80,140,255,0.55)]' : ''
        }`}
        style={{ width: px, height: px }}
      >
        <img
          src={logoUrl}
          alt="SGD OS"
          width={px}
          height={px}
          draggable={false}
          className="w-full h-full object-contain select-none"
          style={{ imageRendering: 'auto' }}
        />
      </div>
      {withText && (
        <span className="font-display font-bold tracking-tight text-white leading-none">
          <span>SGD</span> <span className="text-[#5AA0FF]">OS</span>
        </span>
      )}
    </div>
  );
}

interface SiteLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export default function SiteLogo({ className = '', size = 'md' }: SiteLogoProps) {
  // The logo image already includes the icon, the site name and the tagline.
  const logoHeight = size === 'sm' ? 'h-9 sm:h-10' : size === 'lg' ? 'h-20 sm:h-24' : 'h-11 sm:h-14';
  const logoWidth =
    size === 'sm'
      ? 'max-w-[120px] sm:max-w-[150px]'
      : size === 'lg'
        ? 'max-w-[260px]'
        : 'max-w-[135px] sm:max-w-[210px]';

  return (
    <div className={`flex min-w-0 items-center select-none ${className}`}>
      <img
        src="/logo.png"
        alt="ایران اکانت - خرید و فروش و واسطه‌گری اکانت‌های بازی"
        className={`${logoHeight} ${logoWidth} w-auto object-contain transform hover:scale-105 transition duration-300`}
        draggable={false}
      />
    </div>
  );
}

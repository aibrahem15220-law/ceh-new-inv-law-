import { useState } from 'react';

interface CehLogoProps {
  className?: string;
  size?: number;
}

export function CehLogo({ className = '', size = 48 }: CehLogoProps) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div
        style={{ width: size, height: size }}
        aria-label="شعار بيت الخبرة الاستشاري CEH"
        className={`inline-flex items-center justify-center rounded-full border-2 border-[#8FC3E8] bg-[#2B4F6C] font-display text-xs font-extrabold tracking-wider text-white ${className}`}
      >
        CEH
      </div>
    );
  }

  return (
    <img
      src="./ceh-logo.png"
      alt="شعار بيت الخبرة الاستشاري — د. صلاح الشرقاوي ومشاركوه CEH"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      style={{ width: size, height: size }}
      className={`rounded-full object-cover ${className}`}
    />
  );
}

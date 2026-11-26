interface CehLogoProps {
  className?: string;
  size?: number;
}

export function CehLogo({ className = '', size = 40 }: CehLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="شعار بيت الخبرة الاستشاري CEH"
      className={className}
    >
      <defs>
        <path id="cehTopArc" d="M 16,60 A 44,44 0 1,1 104,60" />
        <path id="cehBotArc" d="M 104,60 A 44,44 0 1,1 16,60" />
      </defs>
      <circle cx="60" cy="60" r="57" fill="#ffffff" stroke="#102742" strokeWidth="3.5" />
      <circle cx="60" cy="60" r="51" fill="none" stroke="#2c5d8a" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="34" fill="#102742" />
      <circle cx="60" cy="60" r="30.5" fill="none" stroke="#8ebce2" strokeWidth="0.9" opacity="0.7" />
      <text
        fill="#102742"
        fontSize="7.4"
        fontWeight="700"
        letterSpacing="0.8"
        fontFamily="Arial, sans-serif"
      >
        <textPath href="#cehTopArc" startOffset="50%" textAnchor="middle">
          CONSULTATIVE EXPERIENCE HOUSE
        </textPath>
      </text>
      <text
        fill="#2c5d8a"
        fontSize="6.7"
        fontWeight="700"
        letterSpacing="0.4"
        fontFamily="Arial, sans-serif"
      >
        <textPath href="#cehBotArc" startOffset="50%" textAnchor="middle">
          DR. SALAH AL-SHARKAWY &amp; CO
        </textPath>
      </text>
      <text
        x="60"
        y="67"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="21"
        fontWeight="800"
        letterSpacing="1.8"
        fontFamily="Arial, sans-serif"
      >
        CEH
      </text>
    </svg>
  );
}

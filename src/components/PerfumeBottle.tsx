interface PerfumeBottleProps {
  id: string;
  accent: string;
  className?: string;
}

export function PerfumeBottle({ id, accent, className = "" }: PerfumeBottleProps) {
  const glassId = `glass-${id}`;
  const liquidId = `liquid-${id}`;

  return (
    <svg
      aria-label="Illustrated luxury perfume bottle"
      className={`bottle-glass ${className}`}
      fill="none"
      role="img"
      viewBox="0 0 220 310"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={glassId} x1="31" x2="190" y1="168" y2="168">
          <stop stopColor="#F5F3EE" stopOpacity=".1" />
          <stop offset=".18" stopColor={accent} stopOpacity=".72" />
          <stop offset=".52" stopColor={accent} stopOpacity=".96" />
          <stop offset=".83" stopColor="#201912" stopOpacity=".92" />
          <stop offset="1" stopColor="#F5F3EE" stopOpacity=".16" />
        </linearGradient>
        <linearGradient id={liquidId} x1="55" x2="165" y1="191" y2="191">
          <stop stopColor={accent} stopOpacity=".68" />
          <stop offset=".5" stopColor="#D7A74A" stopOpacity=".92" />
          <stop offset="1" stopColor="#6F4626" stopOpacity=".9" />
        </linearGradient>
      </defs>
      <ellipse cx="110" cy="285" fill="#000" opacity=".28" rx="72" ry="12" />
      <path d="M88 50h44v42H88z" fill="#9A7137" />
      <path d="M91 46h38v10H91z" fill="#D6B66C" />
      <path d="M95 37h30v10H95z" fill="#32291B" />
      <path
        d="M79 91c0-7 6-13 13-13h36c7 0 13 6 13 13v13c0 6 4 12 10 16 15 10 24 27 24 46v84c0 17-14 31-31 31H76c-17 0-31-14-31-31v-84c0-19 9-36 24-46 6-4 10-10 10-16V91Z"
        fill={`url(#${glassId})`}
        stroke="#E9DAB0"
        strokeOpacity=".42"
        strokeWidth="2"
      />
      <path
        d="M56 185c0-8 6-14 14-14h80c8 0 14 6 14 14v64c0 8-6 14-14 14H70c-8 0-14-6-14-14v-64Z"
        fill={`url(#${liquidId})`}
        opacity=".76"
      />
      <path d="M58 185h104" stroke="#E7C976" strokeOpacity=".75" />
      <path d="M63 139c-9 12-13 24-13 42v74c0 13 8 22 17 26" stroke="#FFF" strokeOpacity=".22" strokeWidth="3" />
      <rect x="69" y="188" width="82" height="48" rx="2" fill="#11100F" fillOpacity=".76" stroke="#D4AF37" strokeOpacity=".86" />
      <path d="M81 202h58" stroke="#D4AF37" strokeOpacity=".7" />
      <text fill="#F5F3EE" fontFamily="Georgia,serif" fontSize="10" letterSpacing="2" textAnchor="middle" x="110" y="218">ABU DUJANA</text>
      <text fill="#D4AF37" fontFamily="Arial,sans-serif" fontSize="5" letterSpacing="2" textAnchor="middle" x="110" y="228">PARFUM</text>
    </svg>
  );
}

// The code tab of Miniature.tsx: keep the two equal.
export const MINIATURE_SOURCE = `import { useMantineTheme } from '@mantine/core';

const layouts = {
  dashboard: (fill: string) => (
    <>
      <rect x="16" y="20" width="52" height="44" rx="6" fill={fill} />
      <rect x="74" y="20" width="52" height="44" rx="6" fill={fill} opacity="0.55" />
      <rect x="132" y="20" width="52" height="44" rx="6" fill={fill} opacity="0.3" />
      <path d="M16 168V140L50 118 84 132 118 92 152 104 184 76V168Z" fill={fill} opacity="0.7" />
    </>
  ),
  mail: (fill: string) => (
    <>
      <rect width="56" height="200" fill={fill} />
      {[0, 1, 2, 3].map((row) => (
        <g key={row} opacity={row ? 0.35 : 1}>
          <circle cx="80" cy={36 + row * 42} r="11" fill={fill} />
          <rect x="100" y={26 + row * 42} width="80" height="7" rx="3.5" fill={fill} />
          <rect
            x="100"
            y={39 + row * 42}
            width="56"
            height="7"
            rx="3.5"
            fill={fill}
            opacity="0.5"
          />
        </g>
      ))}
    </>
  ),
  chat: (fill: string) => (
    <>
      <rect x="16" y="24" width="112" height="34" rx="17" fill="#8883" />
      <rect x="64" y="70" width="120" height="50" rx="17" fill={fill} />
      <rect x="16" y="132" width="84" height="34" rx="17" fill="#8883" />
    </>
  ),
  shop: (fill: string) => (
    <>
      {[0, 1, 2, 3].map((n) => (
        <rect
          key={n}
          x={16 + (n % 2) * 88}
          y={18 + Math.floor(n / 2) * 74}
          width="80"
          height="66"
          rx="8"
          fill={fill}
          opacity={1 - n * 0.22}
        />
      ))}
      <rect x="16" y="168" width="168" height="18" rx="9" fill={fill} />
    </>
  ),
  calendar: (fill: string) => (
    <>
      <rect width="200" height="40" fill={fill} />
      {Array.from({ length: 20 }, (_, day) => (
        <rect
          key={day}
          x={18 + (day % 5) * 34}
          y={54 + Math.floor(day / 5) * 34}
          width="28"
          height="28"
          rx="7"
          fill={fill}
          opacity={day === 12 ? 1 : 0.18}
        />
      ))}
    </>
  ),
};

export interface MiniatureProps {
  color: string;
  layout: keyof typeof layouts;
}

/** An app drawn in one color of the theme. */
export function Miniature({ color, layout }: MiniatureProps) {
  const theme = useMantineTheme();
  return (
    <svg viewBox="0 0 200 200">
      <rect width="200" height="200" fill="var(--mantine-color-body)" />
      {layouts[layout](theme.colors[color][6])}
    </svg>
  );
}
`;


'use client';

import { hexToHsl } from '@/lib/utils';

interface ClientLayoutClientProps {
    children: React.ReactNode;
    accentColor?: string;
}

export function ClientLayoutClient({ children, accentColor = "#ffcc00" }: ClientLayoutClientProps) {
    const hsl = hexToHsl(accentColor);
    const ringColor = hsl ? `${hsl[0]} ${hsl[1]}% ${hsl[2]}%` : `51 100% 50%`;

    const gradientColor = `hsl(${hsl ? `${hsl[0]} ${hsl[1]}% ${hsl[2]}%` : '51 100% 50%'} / 0.10)`;
    const topGradientColor = `hsl(${hsl ? `${hsl[0]} ${hsl[1]}% ${hsl[2]}%` : '51 100% 50%'} / 0.15)`;


    const dynamicStyle = {
      '--accent-color': accentColor,
      '--ring': ringColor,
      background: `
        radial-gradient(ellipse 80% 30% at 50% -10%, ${topGradientColor} 0%, transparent 100%),
        radial-gradient(circle at center, ${gradientColor} 0%, transparent 60%)
      `,
    } as React.CSSProperties;

    return (
        <div 
            className="relative w-full min-h-screen text-slate-200 bg-zinc-950"
            style={dynamicStyle}
        >
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-soft-light pointer-events-none"></div>
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none"></div>
            
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}

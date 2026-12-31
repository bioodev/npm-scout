import React from 'react';

interface SparklineProps {
    data: { date: string; count: number }[];
    color?: string;
    height?: number;
    width?: number;
    className?: string;
}

export function Sparkline({
    data,
    color = 'var(--c-primary)',
    height = 40,
    width = 120,
    className = ''
}: SparklineProps) {
    if (!data || data.length < 2) return null;

    const counts = data.map(d => d.count);
    const min = Math.min(...counts);
    const max = Math.max(...counts);
    const range = max - min;

    // Calculate points
    const points = counts.map((count, index) => {
        const x = (index / (counts.length - 1)) * width;
        const normalizedCount = range === 0 ? 0.5 : (count - min) / range;
        const y = height - (normalizedCount * height);
        return `${x},${y}`;
    }).join(' ');

    // Determine trend (up or down) based on first and last point
    const first = counts[0];
    const last = counts[counts.length - 1];
    const isUp = last >= first;
    const trendColor = isUp ? 'var(--c-ok)' : 'var(--c-bad)';

    return (
        <div className={`flex flex-col ${className}`}>
            <svg width={width} height={height} className="overflow-visible" role="img" aria-label={`${first.toLocaleString()} → ${last.toLocaleString()}`}>
                {/* Line */}
                <polyline
                    points={points}
                    fill="none"
                    stroke={color === 'auto' ? trendColor : color}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                {/* Start dot */}
                <circle
                    cx="0"
                    cy={height - ((counts[0] - min) / (range || 1)) * height}
                    r="2"
                    fill={color === 'auto' ? trendColor : color}
                />
                {/* End dot */}
                <circle
                    cx={width}
                    cy={height - ((counts[counts.length - 1] - min) / (range || 1)) * height}
                    r="2"
                    fill={color === 'auto' ? trendColor : color}
                />
            </svg>
        </div>
    );
}

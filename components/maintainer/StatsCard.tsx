import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
    title: string;
    value: string | number;
    icon: LucideIcon;
    trend?: {
        value: string;
        isPositive: boolean;
    };
    color: 'blue' | 'green' | 'yellow' | 'purple' | 'red' | 'orange';
    onClick?: () => void;
}

const colorClasses = {
    blue: {
        gradient: 'from-blue-500/10 to-blue-600/5',
        border: 'border-blue-500/20',
        iconBg: 'bg-blue-500/20',
        iconColor: 'text-blue-400',
        trendBg: 'bg-blue-500/10',
    },
    green: {
        gradient: 'from-green-500/10 to-green-600/5',
        border: 'border-green-500/20',
        iconBg: 'bg-green-500/20',
        iconColor: 'text-green-400',
        trendBg: 'bg-green-500/10',
    },
    yellow: {
        gradient: 'from-yellow-500/10 to-yellow-600/5',
        border: 'border-yellow-500/20',
        iconBg: 'bg-yellow-500/20',
        iconColor: 'text-yellow-400',
        trendBg: 'bg-yellow-500/10',
    },
    purple: {
        gradient: 'from-purple-500/10 to-purple-600/5',
        border: 'border-purple-500/20',
        iconBg: 'bg-purple-500/20',
        iconColor: 'text-purple-400',
        trendBg: 'bg-purple-500/10',
    },
    red: {
        gradient: 'from-red-500/10 to-red-600/5',
        border: 'border-red-500/20',
        iconBg: 'bg-red-500/20',
        iconColor: 'text-red-400',
        trendBg: 'bg-red-500/10',
    },
    orange: {
        gradient: 'from-orange-500/10 to-orange-600/5',
        border: 'border-orange-500/20',
        iconBg: 'bg-orange-500/20',
        iconColor: 'text-orange-400',
        trendBg: 'bg-orange-500/10',
    },
};

export default function StatsCard({
    title,
    value,
    icon: Icon,
    trend,
    color,
    onClick,
}: StatsCardProps) {
    const colors = colorClasses[color];

    return (
        <div
            className={`bg-gradient-to-br ${colors.gradient} border ${colors.border} rounded-xl p-6 backdrop-blur-sm transition-all hover:scale-105 ${onClick ? 'cursor-pointer hover:border-opacity-40' : ''
                }`}
            onClick={onClick}
        >
            <div className="flex items-center justify-between mb-4">
                <div className={`p-3 ${colors.iconBg} rounded-lg`}>
                    <Icon className={`w-6 h-6 ${colors.iconColor}`} />
                </div>
                <div className="text-right">
                    <span className="text-3xl font-bold text-white">{value}</span>
                    {trend && (
                        <div
                            className={`inline-flex items-center ml-2 px-2 py-1 ${colors.trendBg} rounded text-xs font-medium ${colors.iconColor}`}
                        >
                            {trend.isPositive ? '↗' : '↘'} {trend.value}
                        </div>
                    )}
                </div>
            </div>
            <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
        </div>
    );
}

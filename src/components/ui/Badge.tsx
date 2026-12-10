// src/components/ui/TierBadgeBanner.tsx
import React from 'react';
import { Sparkles, Star, ShieldCheck, Award } from 'lucide-react';

interface TierBadgeBannerProps {
  badgeName: string;
  size?: 'sm' | 'md' | 'lg';
}

export default function TierBadgeBanner({ badgeName = 'Just Member', size = 'md' }: TierBadgeBannerProps) {
  // Mapping tema warna & gaya berdasarkan nama badge/tier
  const getBadgeTheme = (name: string) => {
    const lower = name.toLowerCase();

    if (lower.includes('legendary') || lower.includes('diamond')) {
      return {
        bg: 'bg-gradient-to-r from-slate-900 via-teal-950 to-cyan-900',
        border: 'border-cyan-500/40',
        text: 'text-cyan-200',
        accent: 'text-cyan-400',
        glow: 'shadow-[0_0_15px_rgba(6,182,212,0.3)]',
        emblemBg: 'bg-gradient-to-br from-teal-400 to-cyan-600 text-white',
        label: 'TIER LEGENDARY'
      };
    }
    if (lower.includes('vip') || lower.includes('patron')) {
      return {
        bg: 'bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900',
        border: 'border-amber-500/40',
        text: 'text-amber-200',
        accent: 'text-amber-400',
        glow: 'shadow-[0_0_15px_rgba(245,158,11,0.3)]',
        emblemBg: 'bg-gradient-to-br from-amber-400 to-orange-600 text-white',
        label: 'VIP TIER'
      };
    }
    if (lower.includes('elite')) {
      return {
        bg: 'bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900',
        border: 'border-purple-500/40',
        text: 'text-purple-200',
        accent: 'text-purple-400',
        glow: 'shadow-[0_0_15px_rgba(168,85,247,0.3)]',
        emblemBg: 'bg-gradient-to-br from-purple-400 to-indigo-600 text-white',
        label: 'ELITE TIER'
      };
    }
    if (lower.includes('vendor') || lower.includes('merchant')) {
      return {
        bg: 'bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900',
        border: 'border-rose-500/40',
        text: 'text-rose-200',
        accent: 'text-rose-400',
        glow: 'shadow-[0_0_15px_rgba(244,63,94,0.3)]',
        emblemBg: 'bg-gradient-to-br from-rose-400 to-pink-600 text-white',
        label: 'OFFICIAL VENDOR'
      };
    }
    // Default / Member Standar
    return {
      bg: 'bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900',
      border: 'border-slate-700/60',
      text: 'text-slate-200',
      accent: 'text-teal-400',
      glow: 'shadow-sm',
      emblemBg: 'bg-gradient-to-br from-slate-600 to-slate-800 text-slate-200',
      label: 'MEMBER TIER'
    };
  };

  const theme = getBadgeTheme(badgeName);

  // Ukuran dimensi banner
  const sizeClasses = {
    sm: 'py-1 px-3 text-[10px]',
    md: 'py-1.5 px-4 text-xs',
    lg: 'py-2.5 px-6 text-sm',
  };

  return (
    <div className={`relative inline-flex items-center rounded-full border ${theme.bg} ${theme.border} ${theme.glow} ${sizeClasses[size]} backdrop-blur-md transition-all`}>
      
      {/* Sisi Kiri: Emblem Ikon Bintang/Permata */}
      <div className={`absolute -left-1 w-7 h-7 rounded-full ${theme.emblemBg} flex items-center justify-center shadow-md border border-white/20`}>
        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
      </div>

      {/* Konten Teks (Digeser sedikit ke kanan agar tidak tertutup emblem) */}
      <div className="pl-6 pr-2 flex items-center justify-between gap-4 w-full">
        <div className="flex flex-col">
          <span className="text-[9px] uppercase tracking-widest text-slate-400 font-semibold">{theme.label}</span>
          <span className={`font-black tracking-wider ${theme.text}`}>{badgeName}</span>
        </div>

        {/* Garis Pemisah & Aksen Bintang Kanan */}
        <div className="hidden sm:flex items-center gap-2 opacity-70">
          <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-slate-500 to-transparent"></div>
          <Star className={`w-3.5 h-3.5 fill-current ${theme.accent}`} />
        </div>
      </div>

    </div>
  );
}
export const sentimentColors = {
  positive: {
    text: 'text-sentimentPositive',
    bg: 'bg-sentimentPositive/10',
    border: 'border-sentimentPositive/30',
    accent: '#10B981',
    pulseClass: 'pulse-positive',
    badge: 'bg-sentimentPositive/15 text-sentimentPositive border-sentimentPositive/30',
    gradient: 'from-emerald-500/10 to-teal-500/10'
  },
  negative: {
    text: 'text-sentimentNegative',
    bg: 'bg-sentimentNegative/10',
    border: 'border-sentimentNegative/30',
    accent: '#F87171',
    pulseClass: 'pulse-negative',
    badge: 'bg-sentimentNegative/15 text-sentimentNegative border-sentimentNegative/30',
    gradient: 'from-rose-500/10 to-pink-500/10'
  },
  neutral: {
    text: 'text-sentimentNeutral',
    bg: 'bg-sentimentNeutral/10',
    border: 'border-sentimentNeutral/30',
    accent: '#94A3B8',
    pulseClass: 'pulse-neutral',
    badge: 'bg-sentimentNeutral/15 text-sentimentNeutral border-sentimentNeutral/30',
    gradient: 'from-slate-500/10 to-zinc-500/10'
  }
};

export const emotionIcons = {
  joy: { emoji: '😊', label: 'Joy', color: 'text-amber-500' },
  sadness: { emoji: '😢', label: 'Sadness', color: 'text-blue-500' },
  anger: { emoji: '😡', label: 'Anger', color: 'text-red-500' },
  fear: { emoji: '😨', label: 'Fear', color: 'text-purple-500' },
  trust: { emoji: '🤝', label: 'Trust', color: 'text-emerald-500' },
  surprise: { emoji: '😲', label: 'Surprise', color: 'text-pink-500' },
  neutral: { emoji: '😐', label: 'Neutral', color: 'text-slate-400' }
};

export default sentimentColors;

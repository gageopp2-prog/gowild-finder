import { ConfidenceLabel } from '@/lib/types';

const CONFIG: Record<ConfidenceLabel, { bg: string; text: string; border: string }> = {
  'Official Frontier Route':      { bg: 'bg-[#E8F3EE]', text: 'text-[#0F6744]', border: 'border-[#0F6744]/20' },
  'Scheduled Frontier Flight':    { bg: 'bg-blue-50',   text: 'text-blue-700',  border: 'border-blue-200' },
  'Possible Frontier Connection': { bg: 'bg-amber-50',  text: 'text-amber-700', border: 'border-amber-200' },
  'GoWild Availability Unknown':  { bg: 'bg-gray-100',  text: 'text-gray-600',  border: 'border-gray-200' },
  'Needs Frontier Confirmation':  { bg: 'bg-orange-50', text: 'text-[#B54708]', border: 'border-orange-200' },
};

export default function ConfidenceBadge({ label }: { label: ConfidenceLabel }) {
  const c = CONFIG[label];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-xs font-medium ${c.bg} ${c.text} ${c.border}`}>
      {label}
    </span>
  );
}

import type { LucideIcon } from 'lucide-react';

type KpiCardProps = {
  label: string;
  value: string;
  icon: LucideIcon;
  iconBg: string;
  bar: string;
};

export function KpiCard(props: KpiCardProps) {
  const Icon = props.icon;
  return (
    <div className="flex min-w-0 flex-col gap-[15px] overflow-hidden rounded-[8px] bg-white p-[20px] shadow-[0px_0px_4px_0px_rgba(0,0,0,0.15)]">
      <div className="flex items-center gap-[15px]">
        <div
          className="flex size-[30px] shrink-0 items-center justify-center overflow-hidden rounded-[8px]"
          style={{ background: props.iconBg }}
        >
          <Icon size={18} className="text-[#3a3541]" />
        </div>
        <p className="truncate text-[16px] font-medium text-[#3a3541]">{props.label}</p>
      </div>
      <p className="text-[32px] leading-none font-bold text-[#3a3541] xl:text-[48px]">{props.value}</p>
      <div className="h-[4px] w-full overflow-hidden rounded-[5px] bg-black/5">
        <div className="h-full w-3/4 rounded-[5px]" style={{ background: props.bar }} />
      </div>
    </div>
  );
}

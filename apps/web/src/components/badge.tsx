const tones: Record<string, string> = {
  completed: 'bg-[#d7ffc3] text-[#3a3541]',
  running: 'bg-[#deccfe] text-[#6e39cb]',
  pending: 'bg-[#e0f8ff] text-[#3a3541]',
  paused: 'bg-[#f4f5f9] text-[#89868d]',
  failed: 'bg-[#ffdfdf] text-[#f93131]',
  enabled: 'bg-[#d7ffc3] text-[#3a3541]',
  disabled: 'bg-[#f4f5f9] text-[#89868d]',
};

export function Badge(props: { label: string; tone?: string }) {
  const tone = tones[props.tone ?? props.label] ?? 'bg-[#f4f5f9] text-[#89868d]';
  return (
    <span className={`inline-flex h-[25px] items-center rounded-[8px] px-[10px] text-[12.64px] ${tone}`}>
      {props.label}
    </span>
  );
}

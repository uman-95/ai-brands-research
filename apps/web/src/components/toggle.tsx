type ToggleProps = {
  checked: boolean;
  label: string;
  onChange: (next: boolean) => void;
};

export function Toggle(props: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={props.checked}
      onClick={() => props.onChange(!props.checked)}
      className="flex cursor-pointer items-center gap-[10px]"
    >
      <span
        className={`relative h-[22px] w-[40px] rounded-full ${props.checked ? 'bg-[#6e39cb]' : 'bg-[#dbdcde]'}`}
      >
        <span
          className={`absolute top-[2px] size-[18px] rounded-full bg-white shadow-[0px_0px_4px_0px_rgba(0,0,0,0.15)] ${
            props.checked ? 'left-[20px]' : 'left-[2px]'
          }`}
        />
      </span>
      <span className="text-[14.22px] text-[#89868d]">{props.label}</span>
    </button>
  );
}

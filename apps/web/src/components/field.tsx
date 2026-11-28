import type { InputHTMLAttributes, SelectHTMLAttributes } from 'react';

const fieldClass =
  'h-[46px] w-full rounded-[8px] border border-[#dbdcde] bg-white px-[14px] text-[14.22px] text-[#3a3541] outline-none placeholder:text-[#89868d] sm:w-auto';

export function TextField(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className = '', ...rest } = props;
  return <input className={`${fieldClass} ${className}`} {...rest} />;
}

export function SelectField(props: SelectHTMLAttributes<HTMLSelectElement>) {
  const { className = '', ...rest } = props;
  return <select className={`${fieldClass} ${className}`} {...rest} />;
}

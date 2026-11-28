'use client';

import { Search } from 'lucide-react';

type ListingSearchProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder?: string;
};

export function ListingSearch(props: ListingSearchProps) {
  return (
    <div className="relative h-[46px] w-full overflow-hidden rounded-[30px] border border-[#dbdcde] bg-white sm:ml-auto sm:max-w-[330px]">
      <input
        className="h-full w-full bg-transparent pr-[44px] pl-[14px] text-[14.22px] text-[#3a3541] outline-none placeholder:text-[#89868d]"
        placeholder={props.placeholder ?? 'Search questions or brands...'}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            props.onSubmit();
          }
        }}
      />
      <button
        type="button"
        aria-label="Search"
        className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#89868d] hover:text-[#6e39cb]"
        onClick={() => props.onSubmit()}
      >
        <Search size={18} />
      </button>
    </div>
  );
}

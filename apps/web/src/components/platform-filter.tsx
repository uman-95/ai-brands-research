'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LayoutGrid } from 'lucide-react';
import { isProviderSlug, providerDisplayName, providerSlugs } from '@ai-brands/shared';
import { ProviderLogo } from '@/components/provider-logo';

type PlatformFilterProps = {
  value: string;
  onChange: (value: string) => void;
};

export function PlatformFilter(props: PlatformFilterProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = isProviderSlug(props.value) ? props.value : '';

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="flex h-[46px] w-full cursor-pointer items-center gap-2 rounded-[8px] border border-[#dbdcde] bg-white px-[14px] text-[14.22px] text-[#3a3541] sm:w-[220px]"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        {selected ? (
          <ProviderLogo slug={selected} size={16} />
        ) : (
          <LayoutGrid size={16} className="text-[#89868d]" />
        )}
        <span className="min-w-0 flex-1 truncate text-left">
          {selected ? providerDisplayName(selected) : 'All Platforms'}
        </span>
        <ChevronDown size={16} className="text-[#89868d]" />
      </button>
      {open ? (
        <ul
          role="listbox"
          className="absolute z-20 mt-1 w-full overflow-hidden rounded-[8px] border border-[#dbdcde] bg-white py-1 shadow-[0px_0px_4px_0px_rgba(0,0,0,0.15)]"
        >
          <li>
            <button
              type="button"
              className="flex w-full cursor-pointer items-center gap-2 px-[14px] py-2 text-left text-[14.22px] text-[#3a3541] hover:bg-[#f4f5f9]"
              onClick={() => {
                props.onChange('');
                setOpen(false);
              }}
            >
              <LayoutGrid size={16} className="text-[#89868d]" />
              All Platforms
            </button>
          </li>
          {providerSlugs.map((slug) => (
            <li key={slug}>
              <button
                type="button"
                className="flex w-full cursor-pointer items-center gap-2 px-[14px] py-2 text-left text-[14.22px] text-[#3a3541] hover:bg-[#f4f5f9]"
                onClick={() => {
                  props.onChange(slug);
                  setOpen(false);
                }}
              >
                <ProviderLogo slug={slug} size={16} />
                {providerDisplayName(slug)}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

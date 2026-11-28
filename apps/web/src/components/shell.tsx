'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import {
  Bot,
  ChartColumn,
  CircleUser,
  EllipsisVertical,
  ListTodo,
  Menu,
  MessageSquareText,
  ScanSearch,
  type LucideIcon,
} from 'lucide-react';

const nav: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/analytics', label: 'Analytics', icon: ChartColumn },
  { href: '/questions', label: 'Questions', icon: MessageSquareText },
  { href: '/jobs', label: 'Jobs', icon: ListTodo },
  { href: '/providers', label: 'Providers', icon: Bot },
];

export function Shell(props: { title: string; children: ReactNode; actions?: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  return (
    <div className="flex min-h-screen bg-[#f4f5f9]">
      {menuOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-y-0 left-[218px] right-0 z-30 bg-[#06152b]/30 md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[218px] shrink-0 flex-col overflow-hidden bg-white transition-transform md:sticky md:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mx-auto mt-[32px] flex h-[54px] w-[78px] shrink-0 items-center justify-center md:mt-[50px]">
          <ScanSearch size={40} className="text-[#6e39cb]" aria-label="AIV" />
        </div>

        <nav className="mt-[36px] flex flex-col gap-[10px] md:mt-[51px]">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex h-[40px] w-full cursor-pointer items-center"
              >
                {active ? <span className="absolute inset-y-0 left-0 w-[6px] rounded-r-[20px] bg-[#6e39cb]" /> : null}
                <span
                  className={`ml-[21px] flex h-[40px] w-[185px] items-center gap-[8px] rounded-[8px] px-[5px] ${
                    active ? 'bg-[#deccfe]' : ''
                  }`}
                >
                  <Icon size={18} className={active ? 'text-[#6e39cb]' : 'text-[#3a3541]'} />
                  <span className={`text-[14.22px] ${active ? 'text-[#6e39cb]' : 'text-[#3a3541]'}`}>
                    {item.label}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="relative mx-auto mt-auto mb-[20px] h-[55px] w-[178px] overflow-hidden rounded-[8px] bg-[#6e39cb]">
          <div className="absolute top-[13px] left-[10px] flex items-center gap-[10px]">
            <span className="flex size-[28px] items-center justify-center overflow-hidden rounded-[21px] bg-white/20">
              <CircleUser size={18} className="text-white" />
            </span>
            <span className="flex flex-col leading-normal text-white">
              <span className="text-[12.64px]">AIV Tracker</span>
              <span className="text-[10px]">Local operator</span>
            </span>
          </div>
          <span className="absolute top-[8px] right-[8px]">
            <EllipsisVertical size={14} className="text-white" />
          </span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-3 px-4 pt-4 pb-5 md:gap-[24px] md:px-[30px] md:pt-[30px] md:pb-[35px]">
          <button
            type="button"
            className="flex size-11 cursor-pointer items-center justify-center rounded-[8px] bg-white shadow-[0px_0px_4px_0px_rgba(0,0,0,0.15)] md:hidden"
            aria-label="Open menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu size={18} className="text-[#6e39cb]" />
          </button>
          <h1 className="min-w-0 text-[22px] font-bold text-[#6e39cb] md:text-[25.63px]">{props.title}</h1>
          <div className="ml-auto flex items-center gap-3">{props.actions}</div>
        </header>
        <main className="flex-1 px-4 pb-6 md:px-[30px] md:pb-[30px]">{props.children}</main>
      </div>
    </div>
  );
}

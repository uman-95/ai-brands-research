import Link from 'next/link';
import type { ReactNode } from 'react';

const nav = [
  { href: '/analytics', label: 'Analytics' },
  { href: '/questions', label: 'Questions' },
  { href: '/jobs', label: 'Jobs' },
  { href: '/providers', label: 'Providers' },
];

export function Shell(props: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-[218px] flex-col bg-[#5b5ce6] px-5 py-10 text-white">
        <div className="mb-12 flex items-center gap-3 text-2xl font-semibold">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/20">A</span>
          AIV
        </div>
        <nav className="flex flex-col gap-4 text-[15px]">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-l-full px-3 py-3 hover:bg-white/15">
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-semibold">{props.title}</h1>
          {props.actions}
        </div>
        {props.children}
      </main>
    </div>
  );
}

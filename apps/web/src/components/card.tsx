import type { ReactNode } from 'react';

export function Card(props: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`overflow-hidden rounded-[8px] bg-white shadow-[0px_0px_4px_0px_rgba(0,0,0,0.15)] ${props.className ?? ''}`}
    >
      {props.children}
    </div>
  );
}

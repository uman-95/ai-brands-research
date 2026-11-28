import type { ReactNode } from 'react';

export const tableRowClass = 'min-h-[70px] border-y border-[#f4f5f9] bg-white align-top';
export const tableCellClass = 'px-4 py-4 text-[14.22px] text-[#89868d] md:px-[30px] md:py-5';
export const tableCellCompactClass = 'px-3 py-4 text-[14.22px] text-[#89868d] whitespace-nowrap';

export type DataTableHeader = {
  key: string;
  label: ReactNode;
  title?: string;
  className?: string;
};

export function DataTable(props: {
  headers: Array<string | DataTableHeader>;
  children: ReactNode;
  stickyLast?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-[8px] bg-white shadow-[0px_0px_4px_0px_rgba(0,0,0,0.15)]">
      <table className="w-full min-w-[640px] text-left">
        <thead>
          <tr className="h-[56px] text-[16px] font-medium text-[#3a3541] md:h-[70px] md:text-[18px]">
            {props.headers.map((header, index) => {
              const resolved = resolveHeader(header, index);
              const className = resolved.className ?? '';
              return (
                <th
                  key={resolved.key}
                  title={resolved.title}
                  className={`font-medium ${
                    className.includes('px-') ? className : `px-4 md:px-[30px] ${className}`
                  } ${
                    props.stickyLast && index === props.headers.length - 1 ? 'sticky right-0 bg-white' : ''
                  }`}
                >
                  {resolved.label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>{props.children}</tbody>
      </table>
    </div>
  );
}

function resolveHeader(header: string | DataTableHeader, index: number): DataTableHeader {
  if (typeof header === 'string') {
    return { key: header || `col-${index}`, label: header, className: '' };
  }
  return { ...header, className: header.className ?? '' };
}

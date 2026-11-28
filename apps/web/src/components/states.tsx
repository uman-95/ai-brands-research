export function EmptyState(props: { message: string }) {
  return <p className="rounded-2xl bg-white p-8 text-sm text-slate-500">{props.message}</p>;
}

export function ErrorState(props: { message: string }) {
  return <p className="rounded-2xl bg-rose-50 p-8 text-sm text-rose-700">{props.message}</p>;
}

export function LoadingState() {
  return <p className="rounded-2xl bg-white p-8 text-sm text-slate-500">Loading…</p>;
}

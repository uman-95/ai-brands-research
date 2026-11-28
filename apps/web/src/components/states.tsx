import { Card } from '@/components/card';

export function EmptyState(props: { message: string }) {
  return (
    <Card className="px-[30px] py-[32px]">
      <p className="text-[14.22px] text-[#89868d]">{props.message}</p>
    </Card>
  );
}

export function ErrorState(props: { message: string }) {
  return (
    <Card className="px-[30px] py-[32px]">
      <p className="text-[14.22px] text-[#f93131]">{props.message}</p>
    </Card>
  );
}

export function LoadingState() {
  return (
    <Card className="px-[30px] py-[32px]">
      <p className="text-[14.22px] text-[#89868d]">Loading…</p>
    </Card>
  );
}

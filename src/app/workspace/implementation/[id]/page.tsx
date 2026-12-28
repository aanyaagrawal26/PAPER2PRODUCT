import ImplementationLabPageClient from './ImplementationLabPageClient';

export const instant = false;

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <ImplementationLabPageClient params={params} />;
}

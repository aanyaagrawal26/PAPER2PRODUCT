import PaperDetailPageClient from './PaperDetailPageClient';

export const instant = false;

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <PaperDetailPageClient params={params} />;
}

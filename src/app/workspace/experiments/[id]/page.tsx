import ExperimentStudioPage from './ExperimentPageClient';

export const instant = false;

export default function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return <ExperimentStudioPage params={params} />;
}

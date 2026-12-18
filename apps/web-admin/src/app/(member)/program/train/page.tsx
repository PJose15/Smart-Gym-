import { TrainingWorkspace } from '@/components/TrainingWorkspace';
export default async function Train({ searchParams: query }: { searchParams: Promise<{ view?: string }> }) {
  const searchParams = await query;
  return (
    <TrainingWorkspace
      view={typeof searchParams.view === 'string' ? searchParams.view : undefined}
    />
  );
}

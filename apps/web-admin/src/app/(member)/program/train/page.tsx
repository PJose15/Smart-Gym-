import { TrainingWorkspace } from '@/components/TrainingWorkspace';
export default function Train({ searchParams }: { searchParams: { view?: string } }) {
  return (
    <TrainingWorkspace
      view={typeof searchParams.view === 'string' ? searchParams.view : undefined}
    />
  );
}

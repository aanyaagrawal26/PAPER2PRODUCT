import WorkspaceNav from '@/components/features/WorkspaceNav';

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden" style={{ backgroundColor: 'var(--color-bg)' }}>
      <WorkspaceNav />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

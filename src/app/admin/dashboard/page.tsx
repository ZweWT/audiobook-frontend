export const dynamic = 'force-dynamic';

export default function AdminDashboard() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>
      <p className="text-muted-foreground">
        Upload and manage audiobooks. This page will contain the upload interface and basic statistics.
      </p>
    </div>
  );
}

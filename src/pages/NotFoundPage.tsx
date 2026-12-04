import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20">
      <EmptyState
        title="Page not found"
        description="The requested route does not exist on Competitive Coders."
        action={
          <Link
            to="/"
            className="inline-flex h-10 items-center rounded-md bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800"
          >
            Return home
          </Link>
        }
      />
    </div>
  );
}

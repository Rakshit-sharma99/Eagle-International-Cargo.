import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-20">
      <h1 className="condensed text-6xl font-extrabold leading-none tracking-tight">Page not found</h1>
      <p className="mt-4 text-muted">This page doesn’t exist. To track a shipment, start from the tracking page.</p>
      <Link to="/track" className="mt-8 inline-block rounded-md bg-eagle px-6 py-3 font-bold text-white hover:bg-ink">
        Track a shipment
      </Link>
    </div>
  );
}

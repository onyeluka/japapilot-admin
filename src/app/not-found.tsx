import Link from 'next/link';
import { buttonStyles } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-mist px-5">
      <div className="max-w-md text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-deep">
          404
        </p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.03em] text-ink">
          That page does not exist
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          The catalogue or record you asked for may have been renamed or
          removed.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Link href="/" className={buttonStyles.primary}>
            Back to overview
          </Link>
          <Link href="/approvals" className={buttonStyles.secondary}>
            Review queue
          </Link>
        </div>
      </div>
    </div>
  );
}

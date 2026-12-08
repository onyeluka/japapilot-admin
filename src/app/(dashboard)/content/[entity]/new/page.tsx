import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeftIcon } from '@/components/icons';
import { RecordForm } from '@/components/RecordForm';
import { ButtonLink, PageHeader } from '@/components/ui';
import { requireAdmin } from '@/lib/auth';
import { emptyRow, getEntity } from '@/lib/entities';

type PageProps = { params: Promise<{ entity: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { entity } = await params;
  const config = getEntity(entity);
  return { title: config ? `New ${config.singular}` : 'New record' };
}

export default async function NewEntityPage({ params }: PageProps) {
  const { entity } = await params;
  const config = getEntity(entity);

  if (!config) {
    notFound();
  }

  await requireAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${config.label} · New`}
        title={`New ${config.singular}`}
        description={`Fill in the record and submit it for review. Nothing is written to ${config.table} until a reviewer approves it.`}
        actions={
          <ButtonLink href={`/content/${config.slug}`}>
            <ArrowLeftIcon className="size-4" />
            Back to {config.label}
          </ButtonLink>
        }
      />

      <RecordForm config={config} row={emptyRow(config)} mode="create" />
    </div>
  );
}

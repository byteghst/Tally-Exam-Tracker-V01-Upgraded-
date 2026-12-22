import { type ReactNode } from 'react';
import { Rise } from '@/components/motion/Reveal';

/** The title at the top of a page: a highlighted headline and a handwritten note under it. */
export function PageHeader({ title, note, action }: { title: string; note?: ReactNode; action?: ReactNode }) {
  return (
    <Rise as="header" className="flex items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="font-serif text-[1.9rem] leading-none text-ink">
          <span className="marker">{title}</span>
        </h1>
        {note && <p className="mt-1 font-hand text-xl leading-tight text-ink-muted">{note}</p>}
      </div>
      {action}
    </Rise>
  );
}

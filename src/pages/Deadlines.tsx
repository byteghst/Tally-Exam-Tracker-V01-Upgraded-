import { useState } from 'react';
import { ChevronDown, Download, Pencil, Plus, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { LiveCountdown } from '@/components/ui/LiveCountdown';
import { PageHeader } from '@/components/ui/PageHeader';
import { PageLoader } from '@/components/ui/PageLoader';
import { Rise, Section, Stagger } from '@/components/motion/Reveal';
import { CheckButton, StrikeText } from '@/components/motion/Check';
import { DeadlineForm } from '@/components/features/deadlines/DeadlineForm';
import { DeadlineCardSheet } from '@/components/features/deadlines/DeadlineCardSheet';
import { useDeadlineStore, type Deadline } from '@/store/deadlineStore';
import { formatDate, todayISO } from '@/lib/dates';
import { targetTime } from '@/lib/countdown';
import { formatTime12 } from '@/lib/deadlineFormat';
import { compareNumber, compareText } from '@/lib/sort';

// Priority shows as a small coloured dot.
const PRIORITY_DOT: Record<string, string> = {
  high: 'bg-danger',
  medium: 'bg-saffron',
  low: 'bg-forest'
};

function byDue(a: Deadline, b: Deadline): number {
  return compareText(a.dueDate, b.dueDate) || compareText(a.dueTime ?? '99:99', b.dueTime ?? '99:99');
}

/** A deadline with no time is due by the end of its day. */
function dueMoment(d: Deadline): number {
  return targetTime(d.dueDate, d.dueTime, 'end');
}

export function Deadlines() {
  const deadlines = useDeadlineStore((s) => s.deadlines);
  const loaded = useDeadlineStore((s) => s.loaded);
  const toggleDone = useDeadlineStore((s) => s.toggleDone);
  const deleteDeadline = useDeadlineStore((s) => s.deleteDeadline);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Deadline | undefined>(undefined);
  const [cardFor, setCardFor] = useState<Deadline | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Deadline | null>(null);

  const today = todayISO();
  const open = deadlines.filter((d) => d.status === 'open');
  const overdue = open.filter((d) => d.dueDate < today).sort(byDue);
  const upcoming = open.filter((d) => d.dueDate >= today).sort(byDue);
  const finished = deadlines
    .filter((d) => d.status === 'done')
    .sort((a, b) => compareNumber(b.updatedAt, a.updatedAt))
    .slice(0, 10);
  const next = upcoming[0] ?? overdue[0];

  function openAdd() {
    setEditing(undefined);
    setFormOpen(true);
  }

  function openEdit(deadline: Deadline) {
    setEditing(deadline);
    setFormOpen(true);
  }

  function renderRows(list: Deadline[]) {
    return (
      <ul className="sheet-paper ruled overflow-hidden">
        {list.map((d) => (
          <DeadlineRow
            key={d.id}
            deadline={d}
            onToggle={() => toggleDone(d.id)}
            onCard={() => setCardFor(d)}
            onEdit={() => openEdit(d)}
            onDelete={() => setDeleteTarget(d)}
          />
        ))}
      </ul>
    );
  }

  return (
    <Stagger className="space-y-10 py-8">
      <PageHeader
        title="Deadlines"
        note={open.length === 0 ? 'all clear' : `${open.length} to finish`}
        action={
          <Button size="sm" onClick={openAdd}>
            <Plus className="h-4 w-4" /> Add
          </Button>
        }
      />

      {next && (
        <Rise className="sheet-paper p-5">
          <p className={clsx('text-sm font-semibold', next.dueDate < today ? 'text-danger' : 'text-ink-muted')}>
            {next.dueDate < today ? 'Most overdue' : 'Next deadline'}
          </p>
          <p className="mt-2 font-serif text-[1.75rem] leading-[1.2] text-ink">{next.title}</p>
          <p className="mt-1 text-sm text-ink-muted">
            {[formatDate(next.dueDate), formatTime12(next.dueTime)].filter(Boolean).join(', ')}
          </p>
          <LiveCountdown target={dueMoment(next)} variant="block" pastLabel="Overdue" pastSuffix=" ago" className="mt-4" />
        </Rise>
      )}

      {overdue.length > 0 && <Section label="Overdue">{renderRows(overdue)}</Section>}

      <Section
        label="Upcoming"
        aside={
          upcoming.length > 0 ? (
            <span className="font-numeric text-sm tabular-nums text-ink-muted">{upcoming.length} open</span>
          ) : undefined
        }
      >
        {upcoming.length === 0 ? (
          loaded ? (
            <div>
              <p className="font-serif text-4xl leading-none tracking-tight text-ink">Nothing due.</p>
              <p className="mt-3 max-w-xs text-sm text-ink-muted">
                Add a deadline and you can download a card for it, ready to share.
              </p>
              <Button size="sm" variant="secondary" className="mt-4" onClick={openAdd}>
                Add a deadline
              </Button>
            </div>
          ) : (
            <PageLoader label="Loading deadlines" />
          )
        ) : (
          renderRows(upcoming)
        )}
      </Section>

      {finished.length > 0 && <Section label="Done">{renderRows(finished)}</Section>}

      {formOpen && (
        <DeadlineForm key={editing?.id ?? 'new'} deadline={editing} onClose={() => setFormOpen(false)} />
      )}
      {cardFor && <DeadlineCardSheet key={cardFor.id} deadline={cardFor} onClose={() => setCardFor(null)} />}

      <ConfirmDialog
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) void deleteDeadline(deleteTarget.id);
          setDeleteTarget(null);
        }}
        title={`Delete ${deleteTarget?.title ?? 'deadline'}?`}
        description="It is removed from your account for good and can't be brought back."
        confirmLabel="Delete"
      />
    </Stagger>
  );
}

function DeadlineRow({
  deadline,
  onToggle,
  onCard,
  onEdit,
  onDelete
}: {
  deadline: Deadline;
  onToggle: () => void;
  onCard: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const done = deadline.status === 'done';
  const isOverdue = !done && deadline.dueDate < todayISO();
  const dot = PRIORITY_DOT[deadline.priority] ?? 'bg-ink-faint';
  const when = [formatDate(deadline.dueDate), formatTime12(deadline.dueTime)].filter(Boolean).join(', ');

  return (
    <li className="px-3 py-3">
      <div className="flex items-center gap-3">
        <CheckButton checked={done} onToggle={onToggle} label={`Mark "${deadline.title}" ${done ? 'not done' : 'done'}`} />
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="min-w-0 flex-1">
            <StrikeText done={done} className="block text-base">
              {deadline.title}
            </StrikeText>
            <span className={clsx('mt-0.5 block text-xs', isOverdue ? 'text-danger' : 'text-ink-muted')}>
              {done ? 'Done' : <LiveCountdown target={dueMoment(deadline)} />}
            </span>
          </span>
          <span className={clsx('h-2.5 w-2.5 shrink-0 rounded-full', dot)} title={`${deadline.priority} priority`} />
          <ChevronDown size={18} className={clsx('shrink-0 text-ink-faint transition-transform', expanded && 'rotate-180')} />
        </button>
      </div>
      {expanded && (
        <div className="mt-2 pl-11">
          <p className="text-xs text-ink-muted">
            Due {when}, {deadline.priority} priority.
          </p>
          {deadline.notes && <p className="mt-2 whitespace-pre-line font-hand text-xl leading-snug text-ink">{deadline.notes}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={onCard} aria-label={`Download card for ${deadline.title}`}>
              <Download size={16} /> Card
            </Button>
            <Button size="sm" variant="secondary" onClick={onEdit} aria-label={`Edit ${deadline.title}`}>
              <Pencil size={16} /> Edit
            </Button>
            <Button size="sm" variant="ghost" className="!text-danger" onClick={onDelete} aria-label={`Delete ${deadline.title}`}>
              <Trash2 size={16} /> Delete
            </Button>
          </div>
        </div>
      )}
    </li>
  );
}

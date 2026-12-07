import { clsx } from 'clsx';
import { parseISODate, todayISO, formatDate } from '@/lib/dates';

export interface DayMarkers {
  examCount: number;
}

interface CalendarGridProps {
  days: string[];
  currentMonth: number;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  markersByDate: Record<string, DayMarkers>;
  firstDayOfWeek: 0 | 1;
}

const WEEKDAY_LABELS_SUN_FIRST = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export function CalendarGrid({
  days,
  currentMonth,
  selectedDate,
  onSelectDate,
  markersByDate,
  firstDayOfWeek
}: CalendarGridProps) {
  const labels =
    firstDayOfWeek === 1
      ? [...WEEKDAY_LABELS_SUN_FIRST.slice(1), WEEKDAY_LABELS_SUN_FIRST[0]]
      : WEEKDAY_LABELS_SUN_FIRST;

  const today = todayISO();

  return (
    <div>
      <div className="grid grid-cols-7 pb-2">
        {labels.map((label, i) => (
          <div key={`${label}-${i}`} className="eyebrow text-center !text-label-md">
            {label}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((date) => {
          const inMonth = parseISODate(date).getMonth() === currentMonth;
          const isToday = date === today;
          const isSelected = date === selectedDate;
          const markers = markersByDate[date];
          const dayNum = parseISODate(date).getDate();

          return (
            <button
              key={date}
              onClick={() => onSelectDate(date)}
              className={clsx(
                'state-layer relative flex aspect-square flex-col items-center justify-center gap-1 rounded-full text-title-sm transition-[background-color,color,transform] duration-300 ease-spatial active:scale-90',
                !inMonth && !isSelected && 'text-ink-faint/40',
                inMonth && !isSelected && !isToday && 'text-ink',
                isToday && !isSelected && 'border-2 border-accent font-bold text-accent',
                isSelected && 'bg-accent text-accent-on'
              )}
              aria-current={isToday ? 'date' : undefined}
              aria-label={formatDate(date)}
            >
              <span className="font-numeric tabular-nums">{dayNum}</span>
              {/* exam marker: tertiary, turns white on the selected day */}
              <span className="flex h-1.5 gap-1">
                {markers && markers.examCount > 0 && <Dot color={isSelected ? 'bg-accent-on' : 'bg-tertiary'} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Dot({ color }: { color: string }) {
  return <span className={clsx('h-1.5 w-1.5 rounded-full', color)} />;
}

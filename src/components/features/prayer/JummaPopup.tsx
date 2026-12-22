import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoonStar } from 'lucide-react';
import { Popup } from '@/components/ui/Popup';
import { todayISO } from '@/lib/dates';
import { findCity } from '@/lib/prayer/cities';
import { computeDay, formatClock, isFriday } from '@/lib/prayer/times';
import { usePrayerStore } from '@/store/prayerStore';
import { useQuoteStore } from '@/store/quoteStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useUpdateStore } from '@/store/updateStore';

/** Remembers the Friday the popup was last dismissed, so it shows once per Friday. */
const SEEN_KEY = 'tally.jummaPopupSeen';

function seenToday(): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY) === todayISO();
  } catch {
    return false;
  }
}

/**
 * The Friday reminder for Jumma, mounted once in the app shell. It shows on the
 * first visit of a Friday until Jumma's time is over, and waits for the other
 * popups to close so they never stack.
 */
export function JummaPopup() {
  const navigate = useNavigate();
  const enabled = usePrayerStore((s) => s.enabled);
  const cityName = usePrayerStore((s) => s.cityName);
  const quoteOpen = useQuoteStore((s) => s.open);
  const updateOpen = useUpdateStore((s) => s.promptOpen);
  const introDone = useSettingsStore((s) => s.loaded && s.settings.onboardingCompleted);
  const [dismissed, setDismissed] = useState(seenToday);
  const [now, setNow] = useState(() => new Date());

  // Notice a new day (or the end of Jumma) while the app stays open.
  useEffect(() => {
    const tick = () => {
      setNow(new Date());
      setDismissed(seenToday());
    };
    const id = window.setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);

  const city = findCity(cityName);
  const jumma = computeDay(now, city.lat, city.lng).windows[1];
  const open = enabled && introDone && !quoteOpen && !updateOpen && !dismissed && isFriday(now) && now < jumma.end;
  const started = now >= jumma.start;

  function close(): void {
    try {
      window.localStorage.setItem(SEEN_KEY, todayISO());
    } catch {
      /* storage unavailable: it just shows again next launch */
    }
    setDismissed(true);
  }

  return (
    <Popup
      open={open}
      onClose={close}
      icon={MoonStar}
      tone="forest"
      eyebrow="Friday reminder"
      title="Jumma Mubarak"
      primary={{
        label: 'Open prayer times',
        onClick: () => {
          close();
          navigate('/dashboard?prayer=1');
        }
      }}
      secondary={{ label: 'Got it', onClick: close }}
      footnote="Jamaat time differs between mosques."
    >
      <p>
        {started ? 'It is time for Jumma now. ' : `Jumma time begins at ${formatClock(jumma.start)} in ${city.name}. `}
        {started && `It ends at ${formatClock(jumma.end)}.`}
      </p>
      <p className="mt-2">Take a bath, wear clean clothes and reach the mosque early.</p>
    </Popup>
  );
}

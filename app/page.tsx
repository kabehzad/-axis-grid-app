'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import GridCanvas from '@/components/GridCanvas';
import { Axis } from '@/types/axis';
import { SiteMargins } from '@/types/site';

type AxisDirection = 'vertical' | 'horizontal';

const roundToTwoDecimals = (value: number) => Math.round(value * 100) / 100;

const getAxisDirection = (axis: Axis): AxisDirection => {
  return ((axis as any).direction ?? (axis as any).type) === 'horizontal'
    ? 'horizontal'
    : 'vertical';
};

const getAxisPosition = (axis: Axis): number =>
  Number((axis as any).position ?? 0);

const numberToLetters = (index: number) => {
  let value = index;
  let label = '';
  do {
    label = String.fromCharCode(65 + (value % 26)) + label;
    value = Math.floor(value / 26) - 1;
  } while (value >= 0);
  return label;
};

const normalizeAxes = (input: Axis[]): Axis[] => {
  const vertical = input
    .filter((a) => getAxisDirection(a) === 'vertical')
    .map(
      (a) =>
        ({
          ...a,
          direction: 'vertical',
          position: roundToTwoDecimals(getAxisPosition(a)),
        }) as Axis
    )
    .sort((a, b) => getAxisPosition(a) - getAxisPosition(b))
    .map(
      (a, i) =>
        ({
          ...a,
          id: numberToLetters(i),
          label: numberToLetters(i),
          direction: 'vertical',
        }) as Axis
    );

  const horizontal = input
    .filter((a) => getAxisDirection(a) === 'horizontal')
    .map(
      (a) =>
        ({
          ...a,
          direction: 'horizontal',
          position: roundToTwoDecimals(getAxisPosition(a)),
        }) as Axis
    )
    .sort((a, b) => getAxisPosition(a) - getAxisPosition(b))
    .map(
      (a, i) =>
        ({
          ...a,
          id: String(i + 1),
          label: String(i + 1),
          direction: 'horizontal',
        }) as Axis
    );

  return [...vertical, ...horizontal];
};

export default function HomePage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canvasWidth, setCanvasWidth] = useState(1000);

  const [newAxisDirection, setNewAxisDirection] =
    useState<AxisDirection>('vertical');
  const [newAxisPosition, setNewAxisPosition] = useState('');

  const [axes, setAxes] = useState<Axis[]>(
    normalizeAxes([
      { id: 'A', direction: 'vertical', position: 2 } as Axis,
      { id: 'B', direction: 'vertical', position: 6 } as Axis,
      { id: '1', direction: 'horizontal', position: 2 } as Axis,
      { id: '2', direction: 'horizontal', position: 5 } as Axis,
    ])
  );

  const [siteMargins, setSiteMargins] = useState<SiteMargins>({
    verticalStartMargin: 1,
    verticalEndMargin: 1,
    horizontalStartMargin: 1,
    horizontalEndMargin: 1,
  });

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;

    const update = () => setCanvasWidth(el.clientWidth);
    update();

    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener('resize', update);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, []);

  const canvasHeight = useMemo(() => {
    if (canvasWidth < 480) return 460;
    if (canvasWidth < 768) return 540;
    return 700;
  }, [canvasWidth]);

  const handleAxesChange = (nextAxes: Axis[]) => {
    setAxes(normalizeAxes(nextAxes));
  };

  const handleAddAxis = () => {
    const isEmpty = newAxisPosition.trim() === '';

    let position: number;

    if (isEmpty) {
      const sameDirectionPositions = axes
        .filter((axis) => getAxisDirection(axis) === newAxisDirection)
        .map((axis) => getAxisPosition(axis))
        .filter((value) => Number.isFinite(value));

      const lastPosition = sameDirectionPositions.length
        ? Math.max(...sameDirectionPositions)
        : 0;

      position = roundToTwoDecimals(lastPosition + 1);
    } else {
      const parsedPosition = Number(newAxisPosition);

      if (!Number.isFinite(parsedPosition)) {
        alert('موقعیت محور باید عدد باشد');
        return;
      }

      position = roundToTwoDecimals(parsedPosition);
    }

    const next: Axis = {
      id: crypto.randomUUID(),
      direction: newAxisDirection,
      position,
    } as Axis;

    setAxes((prev) => normalizeAxes([...prev, next]));
    setNewAxisPosition('');
  };

  const handleMarginChange = (key: keyof SiteMargins, value: string) => {
    if (value === '') {
      setSiteMargins((prev) => ({ ...prev, [key]: 0 }));
      return;
    }

    const num = Number(value);
    if (!Number.isFinite(num)) return;

    setSiteMargins((prev) => ({
      ...prev,
      [key]: roundToTwoDecimals(num),
    }));
  };

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-7xl px-3 py-3 sm:px-4 sm:py-6">
        <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm">
          <h1 className="text-lg font-bold text-slate-800 sm:text-2xl">
            Grid Editor
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            ترتیب نام‌گذاری خودکار است: عمودی‌ها A,B,C از چپ به راست و
            افقی‌ها 1,2,3 از بالا به پایین.
          </p>
        </div>

        <div className="mb-4 grid gap-4 lg:grid-cols-2">
          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-base font-bold text-slate-800">
              اضافه کردن محور
            </h2>

            <div className="grid gap-3 sm:grid-cols-3">
              <select
                value={newAxisDirection}
                onChange={(e) =>
                  setNewAxisDirection(e.target.value as AxisDirection)
                }
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="vertical">عمودی</option>
                <option value="horizontal">افقی</option>
              </select>

              <input
                type="number"
                step="0.01"
                value={newAxisPosition}
                onChange={(e) => setNewAxisPosition(e.target.value)}
                placeholder="موقعیت مثل 8.25"
                inputMode="decimal"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />

              <button
                type="button"
                onClick={handleAddAxis}
                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white active:scale-[0.98]"
              >
                افزودن
              </button>
            </div>
          </section>

          <section className="rounded-2xl bg-white p-4 shadow-sm">
            <h2 className="mb-3 text-base font-bold text-slate-800">
              اندازه لبه‌ها
            </h2>

            <div className="grid gap-3 sm:grid-cols-4">
              <input
                type="number"
                step="0.01"
                value={siteMargins.verticalStartMargin}
                onChange={(e) =>
                  handleMarginChange('verticalStartMargin', e.target.value)
                }
                placeholder="چپ"
                inputMode="decimal"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.01"
                value={siteMargins.verticalEndMargin}
                onChange={(e) =>
                  handleMarginChange('verticalEndMargin', e.target.value)
                }
                placeholder="راست"
                inputMode="decimal"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.01"
                value={siteMargins.horizontalStartMargin}
                onChange={(e) =>
                  handleMarginChange('horizontalStartMargin', e.target.value)
                }
                placeholder="بالا"
                inputMode="decimal"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.01"
                value={siteMargins.horizontalEndMargin}
                onChange={(e) =>
                  handleMarginChange('horizontalEndMargin', e.target.value)
                }
                placeholder="پایین"
                inputMode="decimal"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </section>
        </div>

        <div
          ref={containerRef}
          className="w-full overflow-hidden rounded-2xl bg-white shadow-sm"
        >
          <GridCanvas
            axes={axes}
            siteMargins={siteMargins}
            onChange={handleAxesChange}
            width={canvasWidth}
            height={canvasHeight}
          />
        </div>
      </div>
    </main>
  );
}

'use client';

import { Axis, AxisDirection } from '@/types/axis';
import { SiteMargins } from '@/types/site';
import {
  addAxis,
  getAxesByDirection,
  removeAxis,
  updateAxisDistance,
} from '@/lib/axis';

type Props = {
  axes: Axis[];
  siteMargins: SiteMargins;
  onAxesChange: (axes: Axis[]) => void;
  onSiteMarginsChange: (siteMargins: SiteMargins) => void;
};

export default function AxisPanel({
  axes,
  siteMargins,
  onAxesChange,
  onSiteMarginsChange,
}: Props) {
  return (
    <aside className="rounded-xl bg-white p-4 shadow">
      <h2 className="mb-4 text-lg font-bold text-slate-800">پنل اکس‌بندی</h2>

      <SiteMarginEditor
        siteMargins={siteMargins}
        onChange={onSiteMarginsChange}
      />

      <div className="my-6 border-t border-slate-200" />

      <div className="space-y-6">
        <AxisSection
          title="اکس‌های عمودی"
          direction="vertical"
          allAxes={axes}
          onChange={onAxesChange}
        />

        <AxisSection
          title="اکس‌های افقی"
          direction="horizontal"
          allAxes={axes}
          onChange={onAxesChange}
        />
      </div>
    </aside>
  );
}

type AxisSectionProps = {
  title: string;
  direction: AxisDirection;
  allAxes: Axis[];
  onChange: (axes: Axis[]) => void;
};

function AxisSection({
  title,
  direction,
  allAxes,
  onChange,
}: AxisSectionProps) {
  const axes = getAxesByDirection(allAxes, direction);

  function handleAddAxis() {
    onChange(addAxis(allAxes, direction));
  }

  function handleRemoveAxis(axisId: string) {
    onChange(removeAxis(allAxes, axisId));
  }

  function handleDistanceChange(axisId: string, value: string) {
    const numberValue = Number(value);

    if (Number.isNaN(numberValue)) return;

    onChange(updateAxisDistance(allAxes, axisId, numberValue));
  }

  return (
    <section>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-bold text-slate-800">{title}</h3>

        <button
          type="button"
          onClick={handleAddAxis}
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white transition hover:bg-blue-700"
        >
          افزودن اکس
        </button>
      </div>

      <div className="space-y-3">
        {axes.map((axis, index) => {
          const previousAxis = index > 0 ? axes[index - 1] : null;
          const distanceFromPrevious = previousAxis
            ? axis.position - previousAxis.position
            : 0;

          return (
            <div
              key={axis.id}
              className="rounded-lg border border-slate-200 p-3"
            >
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold text-slate-800">
                    اکس {axis.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    موقعیت: {axis.position.toFixed(2)} m
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveAxis(axis.id)}
                  disabled={axes.length <= 2}
                  className="rounded-lg bg-rose-100 px-2 py-1 text-xs text-rose-700 transition hover:bg-rose-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  حذف
                </button>
              </div>

              {previousAxis ? (
                <label className="block">
                  <span className="mb-1 block text-xs text-slate-500">
                    فاصله از اکس {previousAxis.name}
                  </span>
                  <input
                    type="number"
                    min="0.5"
                    step="0.01"
                    value={distanceFromPrevious}
                    onChange={(event) =>
                      handleDistanceChange(axis.id, event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </label>
              ) : (
                <div className="text-xs text-slate-400">
                  این اکس، اولین اکس این جهت است.
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

type SiteMarginEditorProps = {
  siteMargins: SiteMargins;
  onChange: (siteMargins: SiteMargins) => void;
};

function SiteMarginEditor({
  siteMargins,
  onChange,
}: SiteMarginEditorProps) {
  function updateMargin(key: keyof SiteMargins, value: string) {
    const numberValue = Number(value);
    if (Number.isNaN(numberValue)) return;

    onChange({
      ...siteMargins,
      [key]: Math.max(0, numberValue),
    });
  }

  return (
    <section>
      <h3 className="mb-1 font-bold text-slate-800">ابعاد لبه زمین</h3>
      <p className="mb-3 text-xs text-slate-500">
        این اندازه‌ها فاصله لبه زمین تا اولین و آخرین اکس هستند.
      </p>

      <div className="space-y-3">
        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">
            لبه چپ زمین تا اکس اول عمودی
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={siteMargins.verticalStartMargin}
            onChange={(event) =>
              updateMargin('verticalStartMargin', event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">
            اکس آخر عمودی تا لبه راست زمین
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={siteMargins.verticalEndMargin}
            onChange={(event) =>
              updateMargin('verticalEndMargin', event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">
            لبه بالای زمین تا اکس اول افقی
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={siteMargins.horizontalStartMargin}
            onChange={(event) =>
              updateMargin('horizontalStartMargin', event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs text-slate-500">
            اکس آخر افقی تا لبه پایین زمین
          </span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={siteMargins.horizontalEndMargin}
            onChange={(event) =>
              updateMargin('horizontalEndMargin', event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
          />
        </label>
      </div>
    </section>
  );
}

import React from "react";
import type { ForecastDayPoint } from "@/lib/types";

export function ForecastChart({ series }: { series: ForecastDayPoint[] }) {
  if (!series || series.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
        No 7-day forecast time series was returned for this assessment.
      </div>
    );
  }

  const maxPrecip = Math.max(20, ...series.map((d) => d.precipitation_mm ?? 0));
  const temps = series.map((d) => d.temp_max_c ?? 25);
  const maxTemp = Math.max(...temps, 35);
  const minTemp = Math.min(...temps, 10);
  const tempSpan = Math.max(5, maxTemp - minTemp);

  const width = 620;
  const height = 190;
  const padLeft = 36;
  const padRight = 36;
  const padTop = 20;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;
  const colW = innerW / series.length;

  const tempPoints = series
    .map((point, idx) => {
      const x = padLeft + idx * colW + colW / 2;
      const t = point.temp_max_c ?? minTemp;
      const y = padTop + innerH - ((t - minTemp) / tempSpan) * innerH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">7-Day Precipitation & Peak Temperature Forecast</h3>
          <p className="text-xs text-slate-500">Source: Open-Meteo Daily Forecast (UTC)</p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" /> Precip (mm)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-amber-600" /> Max Temp (&deg;C)
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full overflow-visible">
        <line x1={padLeft} y1={padTop + innerH} x2={width - padRight} y2={padTop + innerH} stroke="#e2e8f0" />
        {series.map((day, idx) => {
          const precip = day.precipitation_mm ?? 0;
          const barH = (precip / maxPrecip) * innerH;
          const barW = Math.max(14, colW * 0.45);
          const x = padLeft + idx * colW + (colW - barW) / 2;
          const y = padTop + innerH - barH;
          const label = day.date.slice(5);
          return (
            <g key={day.date}>
              <rect x={x} y={y} width={barW} height={barH} rx={4} fill="#0ea5e9" fillOpacity={0.78} />
              <text
                x={x + barW / 2}
                y={padTop + innerH + 16}
                textAnchor="middle"
                className="fill-slate-500 text-[10px]"
              >
                {label}
              </text>
              {precip > 0 ? (
                <text
                  x={x + barW / 2}
                  y={Math.max(padTop + 10, y - 4)}
                  textAnchor="middle"
                  className="fill-sky-700 text-[9px] font-medium"
                >
                  {precip.toFixed(0)}mm
                </text>
              ) : null}
            </g>
          );
        })}

        <polyline fill="none" stroke="#d97706" strokeWidth={2.5} points={tempPoints} />
        {series.map((day, idx) => {
          const x = padLeft + idx * colW + colW / 2;
          const t = day.temp_max_c ?? minTemp;
          const y = padTop + innerH - ((t - minTemp) / tempSpan) * innerH;
          return (
            <g key={`pt-${day.date}`}>
              <circle cx={x} cy={y} r={3.5} fill="#d97706" stroke="#ffffff" strokeWidth={1.5} />
              <text x={x} y={y - 7} textAnchor="middle" className="fill-amber-800 text-[9px] font-semibold">
                {day.temp_max_c !== null ? `${day.temp_max_c.toFixed(0)}°` : ""}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

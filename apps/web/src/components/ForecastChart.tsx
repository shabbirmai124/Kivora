"use client";

import React, { useState } from "react";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";
import type { ForecastDayPoint } from "@/lib/types";

export function ForecastChart({ series }: { series: ForecastDayPoint[] }) {
  const [mode, setMode] = useState<"rain_temp" | "wind_spread">("rain_temp");

  if (!series || series.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#DFE7E0] bg-[#F2F6F1] p-6 text-center text-sm text-[#64736B]">
        No 7-day forecast time series was returned for this assessment.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-end gap-1.5 text-[11px]">
        <button
          type="button"
          onClick={() => setMode("rain_temp")}
          className={`rounded-md border px-2.5 py-1 font-semibold transition ${
            mode === "rain_temp"
              ? "border-[#0B302A] bg-[#0B302A] text-white"
              : "border-[#DFE7E0] bg-white text-[#16231E] hover:border-[#245D4D]"
          }`}
        >
          Rain &amp; Peak Temp
        </button>
        <button
          type="button"
          onClick={() => setMode("wind_spread")}
          className={`rounded-md border px-2.5 py-1 font-semibold transition ${
            mode === "wind_spread"
              ? "border-[#0B302A] bg-[#0B302A] text-white"
              : "border-[#DFE7E0] bg-white text-[#16231E] hover:border-[#245D4D]"
          }`}
        >
          Wind Gusts &amp; Temp Range
        </button>
      </div>

      {mode === "rain_temp" ? (
        <ResilienceEChart
          title="7-Day Precipitation & Peak Temperature Forecast"
          subtitle="Live Open-Meteo Daily Forecast (UTC) rendered via Apache ECharts"
          xLabels={series.map((d) => d.date.slice(5))}
          yAxisLeftLabel="Precip (mm)"
          yAxisRightLabel="Temp (°C)"
          heightClass="h-[260px]"
          series={[
            {
              name: "Precipitation (mm)",
              type: "bar",
              color: "#3679A8",
              data: series.map((d) => Number((d.precipitation_mm ?? 0).toFixed(1))),
              yAxisIndex: 0,
              showValueLabel: true,
              valueUnit: "mm",
            },
            {
              name: "Max Temp (°C)",
              type: "line",
              color: "#DDA94F",
              data: series.map((d) => Number((d.temp_max_c ?? 0).toFixed(1))),
              yAxisIndex: 1,
              showValueLabel: true,
              valueUnit: "°",
            },
          ]}
        />
      ) : (
        <ResilienceEChart
          title="7-Day Wind Gusts & Diurnal Temperature Spread"
          subtitle="Live Open-Meteo 10m Gusts & Min/Max Thermal Envelope (UTC)"
          xLabels={series.map((d) => d.date.slice(5))}
          yAxisLeftLabel="Wind (km/h)"
          yAxisRightLabel="Temp (°C)"
          heightClass="h-[260px]"
          series={[
            {
              name: "Peak Wind Gust (km/h)",
              type: "bar",
              color: "#245D4D",
              data: series.map((d) => Number((d.wind_gusts_kmh ?? 0).toFixed(1))),
              yAxisIndex: 0,
              showValueLabel: true,
              valueUnit: "",
            },
            {
              name: "Max Temp (°C)",
              type: "line",
              color: "#DDA94F",
              data: series.map((d) => Number((d.temp_max_c ?? 0).toFixed(1))),
              yAxisIndex: 1,
            },
            {
              name: "Min Temp (°C)",
              type: "line",
              color: "#3679A8",
              data: series.map((d) => Number((d.temp_min_c ?? 0).toFixed(1))),
              yAxisIndex: 1,
            },
          ]}
        />
      )}
    </div>
  );
}

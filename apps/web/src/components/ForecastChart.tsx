"use client";

import React from "react";
import { ResilienceEChart } from "@/components/charts/resilience-echarts";
import type { ForecastDayPoint } from "@/lib/types";

export function ForecastChart({ series }: { series: ForecastDayPoint[] }) {
  if (!series || series.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#DFE7E0] bg-[#F2F6F1] p-6 text-center text-sm text-[#64736B]">
        No 7-day forecast time series was returned for this assessment.
      </div>
    );
  }

  return (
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
        },
        {
          name: "Max Temp (°C)",
          type: "line",
          color: "#DDA94F",
          data: series.map((d) => Number((d.temp_max_c ?? 0).toFixed(1))),
          yAxisIndex: 1,
        },
      ]}
    />
  );
}

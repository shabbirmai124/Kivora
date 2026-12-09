"use client";

import React, { useEffect, useRef } from "react";

export interface ChartSeriesItem {
  name: string;
  type: "bar" | "line";
  data: number[];
  color: string;
  yAxisIndex?: number;
  showValueLabel?: boolean;
  valueUnit?: string;
}

interface ResilienceEChartProps {
  title: string;
  subtitle?: string;
  xLabels: string[];
  series: ChartSeriesItem[];
  yAxisLeftLabel?: string;
  yAxisRightLabel?: string;
  heightClass?: string;
}

export function ResilienceEChart({
  title,
  subtitle,
  xLabels,
  series,
  yAxisLeftLabel = "Value",
  yAxisRightLabel,
  heightClass = "h-[260px]",
}: ResilienceEChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let disposed = false;
    let instance: { dispose: () => void; resize: () => void } | null = null;

    async function mountChart() {
      if (!containerRef.current) return;
      const echarts = await import("echarts");
      if (disposed || !containerRef.current) return;

      const chart = echarts.init(containerRef.current);
      instance = chart;

      const hasRightAxis = Boolean(yAxisRightLabel);
      chart.setOption({
        tooltip: {
          trigger: "axis",
          backgroundColor: "#0B302A",
          borderColor: "#245D4D",
          textStyle: { color: "#FFFFFF", fontSize: 12 },
        },
        legend: {
          bottom: 2,
          itemGap: 16,
          textStyle: { color: "#64736B", fontSize: 11 },
        },
        grid: {
          top: 32,
          left: 16,
          right: hasRightAxis ? 16 : 16,
          bottom: 50,
          containLabel: true,
        },
        xAxis: {
          type: "category",
          data: xLabels,
          axisLine: { lineStyle: { color: "#DFE7E0" } },
          axisLabel: {
            color: "#64736B",
            fontSize: 11,
            margin: 10,
            interval: 0,
            width: 112,
            overflow: "truncate",
          },
        },
        yAxis: hasRightAxis
          ? [
              {
                type: "value",
                name: yAxisLeftLabel,
                nameTextStyle: { color: "#64736B", fontSize: 10 },
                splitLine: { lineStyle: { color: "#EEF2EE" } },
                axisLabel: { color: "#64736B", fontSize: 11 },
              },
              {
                type: "value",
                name: yAxisRightLabel,
                nameTextStyle: { color: "#64736B", fontSize: 10 },
                splitLine: { show: false },
                axisLabel: { color: "#64736B", fontSize: 11 },
              },
            ]
          : {
              type: "value",
              name: yAxisLeftLabel,
              nameTextStyle: { color: "#64736B", fontSize: 10 },
              splitLine: { lineStyle: { color: "#EEF2EE" } },
              axisLabel: { color: "#64736B", fontSize: 11 },
            },
        series: series.map((s) => ({
          name: s.name,
          type: s.type,
          yAxisIndex: hasRightAxis ? s.yAxisIndex || 0 : 0,
          smooth: s.type === "line",
          barMaxWidth: 28,
          itemStyle: { color: s.color, borderRadius: s.type === "bar" ? [4, 4, 0, 0] : 0 },
          lineStyle: s.type === "line" ? { width: 2.5, color: s.color } : undefined,
          label: s.showValueLabel
            ? {
                show: true,
                position: "top",
                color: s.type === "line" ? "#8A5A00" : "#1E5C8B",
                fontSize: 10,
                fontWeight: 600,
                formatter: (params: { value?: number }) => {
                  const val = typeof params.value === "number" ? params.value : 0;
                  if (s.type === "bar" && val <= 0) return "";
                  return `${Math.round(val)}${s.valueUnit || ""}`;
                },
              }
            : undefined,
          data: s.data,
        })),
      });

      const handleResize = () => chart.resize();
      window.addEventListener("resize", handleResize);
      const observer =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(() => chart.resize())
          : null;
      if (observer && containerRef.current) {
        observer.observe(containerRef.current);
      }
      return () => {
        window.removeEventListener("resize", handleResize);
        observer?.disconnect();
      };
    }

    const cleanupResizePromise = mountChart();
    return () => {
      disposed = true;
      cleanupResizePromise.then((fn) => {
        if (typeof fn === "function") fn();
      });
      instance?.dispose();
    };
  }, [xLabels, series, yAxisLeftLabel, yAxisRightLabel]);

  return (
    <div className="rounded-xl border border-[#DFE7E0] bg-white p-4 sm:p-5">
      <div className="mb-2">
        <h3 className="font-display text-sm font-semibold text-[#0B302A]">{title}</h3>
        {subtitle ? <p className="mt-0.5 text-xs text-[#64736B]">{subtitle}</p> : null}
      </div>
      <div ref={containerRef} className={`w-full ${heightClass}`} />
    </div>
  );
}

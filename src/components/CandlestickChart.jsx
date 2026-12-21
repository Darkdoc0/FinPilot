import { useEffect, useRef } from 'react';
import { createChart, ColorType, CandlestickSeries } from 'lightweight-charts';

const cssVar = (name, fallback) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

export const CandlestickChart = ({ data, height = 260 }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !data || data.length === 0) return undefined;

    const textColor = cssVar('--color-text-muted', '#9ca3af');
    const gridColor = cssVar('--color-border', 'rgba(255,255,255,0.06)');
    const upColor = cssVar('--color-success', '#10b981');
    const downColor = cssVar('--color-danger', '#ef4444');

    const chart = createChart(el, {
      layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor, fontFamily: 'Inter, system-ui, sans-serif' },
      grid: { vertLines: { color: gridColor }, horzLines: { color: gridColor } },
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false },
      width: el.clientWidth,
      height,
    });

    const series = chart.addSeries(CandlestickSeries, {
      upColor,
      downColor,
      borderVisible: false,
      wickUpColor: upColor,
      wickDownColor: downColor,
    });
    series.setData(data);
    chart.timeScale().fitContent();

    const ro = new ResizeObserver(([entry]) => chart.applyOptions({ width: entry.contentRect.width }));
    ro.observe(el);

    return () => {
      ro.disconnect();
      chart.remove();
    };
  }, [data, height]);

  return <div ref={containerRef} className="animate-fade-in" style={{ width: '100%', height }} />;
};

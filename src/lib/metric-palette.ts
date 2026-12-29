export const metricPalette = {
  blue: 'bg-linear-to-br from-[#edf6ff] to-[#d7e9ff] dark:from-[#253c56] dark:to-[#1b2e45]',
  peach: 'bg-linear-to-br from-[#fff3ed] to-[#ffdccc] dark:from-[#4d302b] dark:to-[#3d2725]',
  green: 'bg-linear-to-br from-[#f1faef] to-[#d9eed5] dark:from-[#2d473b] dark:to-[#24372f]',
  lavender: 'bg-linear-to-br from-[#f5f0ff] to-[#e5d9fb] dark:from-[#3d3454] dark:to-[#30283f]',
} as const;

export type MetricTone = keyof typeof metricPalette;

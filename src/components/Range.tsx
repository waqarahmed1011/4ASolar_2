import type { CSSProperties, InputHTMLAttributes } from "react";

interface RangeProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "min" | "max"> {
  value: number;
  min: number;
  max: number;
}

/** Slider whose orange fill always ends under the thumb. */
export function Range({ value, min, max, className = "", ...rest }: RangeProps) {
  const p = ((value - min) / (max - min)) * 100;
  return <input type="range" className={`range ${className}`.trim()} min={min} max={max} value={value} style={{ "--p": `${p}%` } as CSSProperties} {...rest} />;
}

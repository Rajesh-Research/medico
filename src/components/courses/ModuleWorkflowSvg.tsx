import * as React from "react";

interface ModuleWorkflowSvgProps {
  steps: readonly [string, string, string, string];
  accentHex: string;
  moduleNumber: number;
}

export function ModuleWorkflowSvg({
  steps,
  accentHex,
  moduleNumber,
}: ModuleWorkflowSvgProps) {
  const xs = [6, 134, 262, 390];
  return (
    <svg
      viewBox="0 0 512 68"
      className="h-auto w-full"
      fill="none"
      role="img"
      aria-label={`Module ${moduleNumber} workflow: ${steps.join(" to ")}`}
    >
      {steps.map((label, idx) => {
        const x = xs[idx];
        return (
          <React.Fragment key={`${moduleNumber}-${label}`}>
            <rect
              x={x}
              y={8}
              width={116}
              height={52}
              rx={8}
              fill="#14171A"
              stroke={accentHex}
              strokeWidth={1.6}
            />
            <rect
              x={x + 1}
              y={9}
              width={114}
              height={16}
              rx={7}
              fill={accentHex}
              fillOpacity={0.22}
            />
            <text
              x={x + 58}
              y={20}
              textAnchor="middle"
              fill="#E6E9EB"
              fontSize="8.5"
              fontWeight="700"
              letterSpacing="0.8"
            >
              {`STEP ${idx + 1}`}
            </text>
            <text
              x={x + 58}
              y={44}
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="11.5"
              fontWeight="700"
            >
              {label}
            </text>
            {idx < 3 ? (
              <path
                d={`M ${x + 118} 34 H ${x + 126} M ${x + 123} 30 L ${x + 127} 34 L ${x + 123} 38`}
                stroke="#86C232"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : null}
          </React.Fragment>
        );
      })}
    </svg>
  );
}

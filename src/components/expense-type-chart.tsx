import { useEffect, useRef } from "react";

interface ExpenseTypeChartProps {
  data?: Record<string, number>;
}

export function ExpenseTypeChart({ data }: ExpenseTypeChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas dimensions
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    // Chart data
    const colors = [
      "#16a34a",
      "#3b82f6",
      "#f59e0b",
      "#8b5cf6",
      "#64748b",
      "#ef4444",
      "#10b981",
    ];

    const chartData = data
      ? Object.entries(data).map(([label, value], index) => ({
          label,
          value,
          color: colors[index % colors.length],
        }))
      : [
          { label: "Ração", value: 45, color: "#16a34a" },
          { label: "Vacinas", value: 20, color: "#3b82f6" },
          { label: "Manutenção", value: 15, color: "#f59e0b" },
          { label: "Salários", value: 12, color: "#8b5cf6" },
          { label: "Outros", value: 8, color: "#64748b" },
        ];

    // Chart dimensions
    const centerX = rect.width / 2;
    const centerY = rect.height / 2 - 10;
    const radius = Math.min(centerX, centerY) - 40;

    // Clear canvas
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Calculate total
    const total = chartData.reduce((sum, item) => sum + item.value, 0);

    // Draw pie chart
    let startAngle = -Math.PI / 2;

    chartData.forEach((item) => {
      const sliceAngle = (2 * Math.PI * item.value) / total;

      // Draw slice
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();

      // Draw slice border
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
      ctx.closePath();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();

      startAngle += sliceAngle;
    });

    // Draw legend
    const legendX = 10;
    let legendY = rect.height - 20 - chartData.length * 20;
    const textColor = "#000000";

    chartData.forEach((item) => {
      // Draw color box
      ctx.fillStyle = item.color;
      ctx.fillRect(legendX, legendY, 15, 15);

      // Draw label
      ctx.fillStyle = textColor;
      ctx.font = "12px sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      const percentage = total > 0 ? Math.round((item.value / total) * 100) : 0;
      ctx.fillText(
        `${item.label} (${percentage}%)`,
        legendX + 25,
        legendY + 7.5
      );

      legendY += 20;
    });
  }, [data]);

  return (
    <div className="w-full h-[300px]">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}

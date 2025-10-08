import { useEffect, useRef } from "react";

interface ExpenseChartProps {
  data?: Array<{
    month: string;
    value: number;
  }>;
}

export function ExpenseChart({ data }: ExpenseChartProps) {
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
    const months = data?.map((item) => item.month) || [
      "Nov",
      "Dez",
      "Jan",
      "Fev",
      "Mar",
      "Abr",
    ];
    const expenses = data?.map((item) => item.value) || [
      9800, 11200, 10500, 12100, 11800, 12450,
    ];

    // Chart dimensions
    const chartWidth = rect.width - 40;
    const chartHeight = rect.height - 60;
    const padding = { top: 20, right: 20, bottom: 40, left: 20 };

    // Clear canvas
    ctx.clearRect(0, 0, rect.width, rect.height);

    // Find max value for scaling
    const maxExpense = Math.max(...expenses) * 1.1;

    // Colors
    const gridColor = "rgba(0, 0, 0, 0.1)";
    const textColor = "rgba(0, 0, 0, 0.7)";
    const lineColor = "#16a34a";
    const areaColor = "rgba(22, 163, 74, 0.1)";

    // Draw axes
    ctx.beginPath();
    ctx.strokeStyle = gridColor;
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, chartHeight + padding.top);
    ctx.lineTo(chartWidth + padding.left, chartHeight + padding.top);
    ctx.stroke();

    // Draw grid lines
    const gridLines = 5;
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = "10px sans-serif";
    ctx.fillStyle = textColor;

    for (let i = 0; i <= gridLines; i++) {
      const y = padding.top + (chartHeight / gridLines) * i;
      ctx.beginPath();
      ctx.strokeStyle = gridColor;
      ctx.moveTo(padding.left, y);
      ctx.lineTo(chartWidth + padding.left, y);
      ctx.stroke();

      // Draw y-axis labels
      const value = Math.round(
        (maxExpense - (maxExpense / gridLines) * i) / 1000
      );
      ctx.fillText(`${value}k`, padding.left - 5, y);
    }

    // Draw x-axis labels
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const barWidth = chartWidth / months.length;

    months.forEach((month, i) => {
      const x = padding.left + barWidth * i + barWidth / 2;
      ctx.fillText(month, x, chartHeight + padding.top + 10);
    });

    // Draw area under the line
    ctx.beginPath();
    expenses.forEach((expense, i) => {
      const x = padding.left + barWidth * i + barWidth / 2;
      const y =
        padding.top + chartHeight - (expense / maxExpense) * chartHeight;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.lineTo(padding.left + chartWidth, chartHeight + padding.top);
    ctx.lineTo(padding.left, chartHeight + padding.top);
    ctx.closePath();
    ctx.fillStyle = areaColor;
    ctx.fill();

    // Draw line
    ctx.beginPath();
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;

    expenses.forEach((expense, i) => {
      const x = padding.left + barWidth * i + barWidth / 2;
      const y =
        padding.top + chartHeight - (expense / maxExpense) * chartHeight;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Draw points
    expenses.forEach((expense, i) => {
      const x = padding.left + barWidth * i + barWidth / 2;
      const y =
        padding.top + chartHeight - (expense / maxExpense) * chartHeight;

      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = lineColor;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }, [data]);

  return (
    <div className="w-full h-[300px]">
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
}

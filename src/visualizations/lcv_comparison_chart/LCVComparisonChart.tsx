/**
 * LCV Comparison Chart - Main Visualization Component
 *
 * Description:
 *   期間比較チャートの描画とカスタムツールチップ機能を担うコンポーネント。
 *
 *   - LookerのqueryResponseから日付ディメンション、現在・過去メジャーを動的に取得
 *   - データの日付範囲から期間のオフセットを自動計算
 *   - nivo/lineで折れ線グラフを描画
 *   - カスタムツールチップで現在と過去の対応する日付・値を表示
 *   - Vis設定オプションでダークモード切り替え対応
 *
 * @version 1.2.0
 * @author shota_niimi
 */
import React, { useMemo } from "react";
import { ResponsiveLine } from "@nivo/line";
import { format } from "date-fns";

interface LookerField {
  name: string;
}

interface LookerRow {
  [key: string]: {
    value: any;
  };
}

interface LCVComparisonChartProps {
  data: LookerRow[];
  queryResponse: {
    fields: {
      dimensions: LookerField[];
      measures: LookerField[];
    };
  };
  darkMode: boolean;
}

type ChartDatum = {
  x: string;
  y: number | null;
};

type ChartSerie = {
  id: string;
  data: ChartDatum[];
};

// カラーテーマ定義
const THEME = {
  light: {
    background: "#ffffff",
    colorCurrent: "#2563EB",
    colorPrevious: "#94A3B8",
    gridLine: "#F1F5F9",
    tickText: "#94A3B8",
    tooltipBg: "#ffffff",
    tooltipBorder: "#F1F5F9",
    tooltipLabel: "#475569",
    tooltipValue: "#1E293B",
    tooltipHeader: "#475569",
    legendText: "#475569",
  },
  dark: {
    background: "#1E293B",
    colorCurrent: "#60A5FA",
    colorPrevious: "#94A3B8",
    gridLine: "#334155",
    tickText: "#64748B",
    tooltipBg: "#0F172A",
    tooltipBorder: "#334155",
    tooltipLabel: "#94A3B8",
    tooltipValue: "#F1F5F9",
    tooltipHeader: "#CBD5E1",
    legendText: "#94A3B8",
  },
};

export const LCVComparisonChart: React.FC<LCVComparisonChartProps> = ({
  data,
  queryResponse,
  darkMode,
}) => {
  const theme = darkMode ? THEME.dark : THEME.light;

  const periodOffsetDays = useMemo(() => {
    if (!data || data.length < 2 || !queryResponse?.fields?.dimensions?.[0]) {
      return 0;
    }
    const dateDimension = queryResponse.fields.dimensions[0].name;
    const firstDateStr = data[0][dateDimension]?.value;
    const lastDateStr = data[data.length - 1][dateDimension]?.value;

    if (!firstDateStr || !lastDateStr) return 0;

    const firstDate = new Date(firstDateStr);
    const lastDate = new Date(lastDateStr);
    const diffTime = Math.abs(lastDate.getTime() - firstDate.getTime());
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  }, [data, queryResponse]);

  const chartData = useMemo<ChartSerie[]>(() => {
    if (!queryResponse?.fields || data.length === 0) return [];

    const dims = queryResponse.fields.dimensions;
    const meas = queryResponse.fields.measures;

    if (dims.length < 1 || meas.length < 2) return [];

    const dateDim = dims[0].name;
    const currentMeasure = meas[0].name;
    const previousMeasure = meas[1].name;

    const currentData: ChartDatum[] = data.map((row) => ({
      x: row[dateDim].value,
      y: row[currentMeasure].value,
    }));

    const previousData: ChartDatum[] = data.map((row) => ({
      x: row[dateDim].value,
      y: row[previousMeasure].value,
    }));

    return [
      { id: "Current Period", data: currentData },
      { id: "Previous Period", data: previousData },
    ];
  }, [data, queryResponse]);

  const tickValues = useMemo(() => {
    if (chartData.length === 0) return [];
    const allDates = chartData[0].data.map((d) => d.x);
    const maxTicks = 10;
    if (allDates.length <= maxTicks) return allDates;
    const step = Math.ceil(allDates.length / maxTicks);
    return allDates.filter((_, i) => i % step === 0);
  }, [chartData]);

  const CustomTooltip = ({ point }: { point: any }) => {
    const currentDate = new Date(point.data.x);
    const previousDate = new Date(currentDate);
    previousDate.setDate(previousDate.getDate() - periodOffsetDays);

    const currentPointData = chartData
      .find((s) => s.id === "Current Period")
      ?.data.find((d: ChartDatum) => d.x === point.data.x);
    const previousPointData = chartData
      .find((s) => s.id === "Previous Period")
      ?.data.find((d: ChartDatum) => d.x === point.data.x);

    return (
      <div
        style={{
          background: theme.tooltipBg,
          padding: "10px 14px",
          borderRadius: "6px",
          boxShadow: "0 2px 12px rgba(0,0,0,0.2)",
          fontSize: "12px",
          minWidth: "200px",
          border: `1px solid ${theme.tooltipBorder}`,
        }}
      >
        <div
          style={{
            borderBottom: `1px solid ${theme.tooltipBorder}`,
            paddingBottom: "6px",
            marginBottom: "8px",
            fontWeight: "600",
            color: theme.tooltipHeader,
            fontSize: "11px",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          {format(currentDate, "yy/MM/dd")}
        </div>
        <div
          style={{ display: "flex", alignItems: "center", marginBottom: "6px" }}
        >
          <span
            style={{
              display: "inline-block",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              backgroundColor: theme.colorCurrent,
              marginRight: "8px",
            }}
          />
          <span style={{ color: theme.tooltipLabel, flex: 1 }}>Current</span>
          <span style={{ fontWeight: "700", color: theme.tooltipValue }}>
            {currentPointData?.y?.toLocaleString() ?? "N/A"}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <span
            style={{
              display: "inline-block",
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              backgroundColor: theme.colorPrevious,
              marginRight: "8px",
            }}
          />
          <span style={{ color: theme.tooltipLabel, flex: 1 }}>
            Previous{" "}
            <span style={{ fontSize: "10px" }}>
              ({format(previousDate, "yy/MM/dd")})
            </span>
          </span>
          <span style={{ fontWeight: "700", color: theme.tooltipValue }}>
            {previousPointData?.y?.toLocaleString() ?? "N/A"}
          </span>
        </div>
      </div>
    );
  };

  if (chartData.length === 0) {
    return (
      <div
        style={{
          padding: "20px",
          color: theme.tickText,
          background: theme.background,
        }}
      >
        Please select one date dimension and two measures (current and previous
        period).
      </div>
    );
  }

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        backgroundColor: theme.background,
      }}
    >
      <ResponsiveLine
        data={chartData}
        margin={{ top: 30, right: 140, bottom: 60, left: 70 }}
        xScale={{ type: "point" }}
        yScale={{
          type: "linear",
          min: "auto",
          max: "auto",
          stacked: false,
          reverse: false,
        }}
        axisTop={null}
        axisRight={null}
        axisBottom={{
          tickSize: 0,
          tickPadding: 10,
          tickRotation: -30,
          tickValues: tickValues,
          format: (value: string) => format(new Date(value), "yy/MM/dd"),
        }}
        axisLeft={{
          tickSize: 0,
          tickPadding: 10,
          tickRotation: 0,
          format: (value: number) => value.toLocaleString(),
        }}
        lineWidth={2}
        enableGridX={false}
        gridYValues={5}
        theme={{
          background: theme.background,
          grid: {
            line: {
              stroke: theme.gridLine,
              strokeWidth: 1,
            },
          },
          axis: {
            ticks: {
              text: {
                fontSize: 11,
                fill: theme.tickText,
              },
            },
          },
          legends: {
            text: {
              fill: theme.legendText,
            },
          },
        }}
        colors={[theme.colorCurrent, theme.colorPrevious]}
        pointSize={4}
        pointColor={{ theme: "background" }}
        pointBorderWidth={2}
        pointBorderColor={{ from: "serieColor" }}
        useMesh={true}
        tooltip={CustomTooltip}
        legends={[
          {
            anchor: "bottom-right",
            direction: "column",
            justify: false,
            translateX: 130,
            translateY: 0,
            itemsSpacing: 8,
            itemDirection: "left-to-right",
            itemWidth: 120,
            itemHeight: 16,
            itemOpacity: 1,
            symbolSize: 10,
            symbolShape: "circle",
            itemTextColor: theme.legendText,
            effects: [
              {
                on: "hover",
                style: { itemOpacity: 1 },
              },
            ],
          },
        ]}
      />
    </div>
  );
};

/**
 * LCV Comparison Chart
 *
 * Description:
 *   Looker カスタムビジュアライゼーション。
 *   現在と過去の期間を比較する時系列グラフを提供します。
 *   ツールチップに過去の対応する日付を表示することで、Looker標準機能の課題を解決します。
 *
 * @version 1.2.0
 * @author shota_niimi
 */
import React from "react";
import { createRoot, Root } from "react-dom/client";
import { LCVComparisonChart } from "./LCVComparisonChart";

declare var looker: any;
let root: Root | null = null;

looker.plugins.visualizations.add({
  id: "lcv_comparison_chart",
  label: "Comparison Chart",

  options: {
    dark_mode: {
      type: "boolean",
      label: "ダークモード",
      display: "radio",
      values: [{ ON: true }, { OFF: false }],
      default: false,
      section: "Style",
      order: 1,
    },
  },

  create: function (element: HTMLElement, config: any) {
    const container = document.createElement("div");
    container.id = "react-comparison-chart-root";
    container.style.width = "100%";
    container.style.height = "100%";
    element.appendChild(container);
    root = createRoot(container);
  },

  updateAsync: function (
    data: any[],
    element: HTMLElement,
    config: any,
    queryResponse: any,
    details: any,
    done: () => void,
  ) {
    if (root) {
      root.render(
        <LCVComparisonChart
          data={data}
          queryResponse={queryResponse}
          darkMode={config.dark_mode ?? false}
        />,
      );
    }
    done();
  },
});

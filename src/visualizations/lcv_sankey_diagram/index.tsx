/**
 * LCV Sankey Diagram
 *
 * Description:
 *   Looker カスタムビジュアライゼーション。
 *   サンキーチャートによるページ遷移フローの可視化と、
 *   チャート上のリンククリックによるExploreドリルダウン集計を提供します。
 *
 *   - サンキーチャート: N個のディメンションに対応した動的なフロー表示
 *   - ドリルダウン: クリックしたリンクのsource/targetでフィルタリングされた
 *                  LookerExploreをテーブル形式で別タブ表示
 *
 * @version 1.0.0
 * @author shota_niimi
 */
import React from "react";
import { createRoot, Root } from "react-dom/client";
import { LCVSankeyDiagram } from "./LCVSankeyDiagram";

declare var looker: any;
let root: Root | null = null;

looker.plugins.visualizations.add({
  id: "lcv_sankey_diagram",
  label: "Sankey Diagram",

  create: function (element: HTMLElement, config: any) {
    const container = document.createElement("div");
    container.id = "react-vis-root";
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
        <LCVSankeyDiagram data={data} queryResponse={queryResponse} />,
      );
    }
    done();
  },
});

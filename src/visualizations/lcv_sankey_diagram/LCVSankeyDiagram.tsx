/**
 * LCV Sankey Diagram - Main Visualization Component
 *
 * Description:
 *   サンキーチャートの描画とドリルダウン機能を担うメインコンポーネント。
 *
 *   - LookerのqueryResponseから動的にディメンション・メジャーを取得
 *   - 2〜N個のディメンションに対応した汎用サンキーチャートを描画
 *   - リンククリック時にsource/targetの値でフィルタリングしたExploreURLを生成し別タブで表示
 *   - BASE_URLはwindow.location.hostとqueryResponseから動的に構築（他プロジェクト対応）
 *
 * @version 1.0.0
 * @author shota_niimi
 */
import React, { useMemo, useCallback } from "react";
import { ResponsiveSankey } from "@nivo/sankey";

interface LCVSankeyDiagramProps {
  data: any[];
  queryResponse: any;
}
console.log("dev mode aaaa");
export const LCVSankeyDiagram: React.FC<LCVSankeyDiagramProps> = ({
  data,
  queryResponse,
}) => {
  const BASE_URL = useMemo(() => {
    const host = window.location.host;
    const dims = queryResponse?.fields?.dimensions;
    if (!dims || dims.length === 0) return null;
    const project = dims[0].project_name;
    const explore = dims[0].suggest_explore;
    return `https://${host}/explore/${project}/${explore}`;
  }, [queryResponse]);

  const chartData = useMemo(() => {
    if (!queryResponse?.fields) return null;
    const dimensions = queryResponse.fields.dimensions;
    const measures = queryResponse.fields.measures;

    if (dimensions.length < 2 || measures.length < 1) return null;

    const measureField = measures[0].name;
    const nodesMap = new Map();
    const linksMap = new Map();

    data.forEach((row) => {
      const values = dimensions.map((dim: any, i: number) => {
        const val = row[dim.name]?.value || "Unknown";
        return `[${i + 1}] ${val}`;
      });

      const value = Number(row[measureField]?.value) || 0;

      values.forEach((nodeId: string) => {
        nodesMap.set(nodeId, { id: nodeId });
      });

      for (let i = 0; i < values.length - 1; i++) {
        const linkKey = `${values[i]}->${values[i + 1]}`;
        if (linksMap.has(linkKey)) {
          linksMap.get(linkKey).value += value;
        } else {
          linksMap.set(linkKey, {
            source: values[i],
            target: values[i + 1],
            value,
          });
        }
      }
    });

    return {
      nodes: Array.from(nodesMap.values()),
      links: Array.from(linksMap.values()),
    };
  }, [data, queryResponse]);

  const extractValue = (nodeId: string): string => {
    return nodeId.replace(/^\[\d+\] /, "");
  };

  const getFieldByNodeId = useCallback(
    (nodeId: string): string | null => {
      const match = nodeId.match(/^\[(\d+)\]/);
      if (!match) return null;
      const index = parseInt(match[1], 10) - 1;
      const dims = queryResponse?.fields?.dimensions;
      if (!dims || index >= dims.length) return null;
      return dims[index].name;
    },
    [queryResponse],
  );

  const handleClick = useCallback(
    (nodeOrLink: any, event: any) => {
      event.stopPropagation();
      if (!BASE_URL || !queryResponse?.fields) return;

      const filters: Record<string, string> = {};

      if ("source" in nodeOrLink) {
        const sourceField = getFieldByNodeId(nodeOrLink.source.id);
        const targetField = getFieldByNodeId(nodeOrLink.target.id);
        if (sourceField)
          filters[sourceField] = extractValue(nodeOrLink.source.id);
        if (targetField)
          filters[targetField] = extractValue(nodeOrLink.target.id);
      } else {
        const field = getFieldByNodeId(nodeOrLink.id);
        if (field) filters[field] = extractValue(nodeOrLink.id);
      }

      const dimensionFields = queryResponse.fields.dimensions.map(
        (d: any) => d.name,
      );
      const measureFields = queryResponse.fields.measures.map(
        (m: any) => m.name,
      );
      const allFields = [...dimensionFields, ...measureFields].join(",");

      const params = new URLSearchParams();
      params.append("fields", allFields);
      params.append("vis", JSON.stringify({ type: "looker_grid" }));
      Object.entries(filters).forEach(([field, value]) => {
        params.append(`f[${field}]`, value);
      });

      const url = `${BASE_URL}?${params.toString()}`;
      window.open(url, "_blank");
    },
    [BASE_URL, queryResponse, getFieldByNodeId],
  );

  if (!chartData) return <div style={{ padding: "20px" }}>初期設定中...</div>;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        minHeight: "600px",
        backgroundColor: "#fff",
      }}
    >
      <ResponsiveSankey
        data={chartData}
        margin={{ top: 40, right: 180, bottom: 40, left: 180 }}
        align="justify"
        colors={{ scheme: "category10" }}
        nodeThickness={18}
        nodeSpacing={24}
        enableLinkGradient={true}
        labelPosition="outside"
        labelPadding={16}
        onClick={handleClick}
      />
    </div>
  );
};

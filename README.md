# Looker Custom Visualizations

Looker向けカスタムビジュアライゼーション開発リポジトリです。

Author: shota_niimi

---

## Visualizations

## Visualizations

| ID                   | Label            | Description                                                                                  | Doc                                  |
| -------------------- | ---------------- | -------------------------------------------------------------------------------------------- | ------------------------------------ |
| lcv_sankey_diagram   | Sankey Diagram   | Lookerにネイティブ存在しないSankeyチャートを実現。フロー可視化とExploreドリルダウン対応      | [docs](docs/lcv_sankey_diagram.md)   |
| lcv_comparison_chart | Comparison Chart | Looker標準の期間比較では表示できない「過去の対応日付」をツールチップに表示。ダークモード対応 | [docs](docs/lcv_comparison_chart.md) |

---

## ディレクトリ構成

```
looker-custom-vis/
├── src/
│   ├── dev.tsx                          # 開発環境用エントリーポイント（全Visをまとめてロード）
│   ├── visualizations/
│   │   └── lcv_sankey_diagram/
│   │       ├── index.tsx                # Looker Visualization API登録
│   │       └── LCVSankeyDiagram.tsx     # メインコンポーネント
│   └── common/                          # 共通ユーティリティ（将来的に）
├── dist/                                # ビルド成果物（.gitignore対象）
├── .gitignore
├── manifest.lkml                        # LookMLプロジェクト設定
├── package.json
├── tsconfig.json
└── webpack.config.js
```

---

## 開発環境のセットアップ

### 前提条件

- Node.js
- ngrok（アカウント登録済み）

### インストール

```bash
npm install
```

### ngrokの初回設定

```bash
# ngrokアカウントのauthtokenを設定（初回のみ）
ngrok config add-authtoken <YOUR_TOKEN>
```

---

## 開発環境の立ち上げ

### ステップ1: webpack-dev-serverを起動

```bash
cd /path/to/looker-custom-vis
npm start
```

### ステップ2: ngrokを起動（別ターミナル）

```bash
ngrok http https://localhost:8080 --host-header=localhost
```

ngrok起動後に表示される `Forwarding` のURLを確認します：

```
Forwarding  https://xxxx.ngrok-free.dev -> https://localhost:8080
```

### ステップ3: Looker Admin設定（初回のみ）

Looker管理画面 → `管理者` → `ビジュアライゼーション` → `Add Visualization` で以下を登録します：

| 項目  | 値                                   |
| ----- | ------------------------------------ |
| ID    | lcv_sankey_diagram_dev               |
| Label | lcv_sankey_diagram (dev)             |
| Main  | `https://xxxx.ngrok-free.dev/dev.js` |

※ `dev.js` を登録することで、新しいビジュアライゼーションを追加してもLooker Admin設定の変更は不要です。

### ステップ4: ngrok URLが変わった場合

ngrokを再起動するとURLが変わります（無料プラン）。その場合は以下を更新してください：

1. `webpack.config.js` の `NGROK_HOST` を新しいホスト名に変更
2. Looker AdminのMainURLを新しい `https://xxxx.ngrok-free.dev/dev.js` に変更
3. `npm start` を再起動

---

## 本番ビルド・デプロイ

### ビルド

```bash
npm run build
```

`dist/` 以下に各ビジュアライゼーションのjsファイルが生成されます：

```
dist/
└── lcv_sankey_diagram.js
```

### Lookerへのデプロイ

生成された `lcv_sankey_diagram.js` をLookMLプロジェクトに配置します。`manifest.lkml` は以下の設定になっています：

```lookml
project_name: "hr_consolidated_analytics"

visualization: {
  id: "lcv_sankey_diagram"
  label: "Sankey Diagram"
  file: "lcv_sankey_diagram.js"
}
```

---

## 新しいビジュアライゼーションの追加手順

1. `src/visualizations/` 以下に新しいディレクトリを作成

```bash
mkdir src/visualizations/lcv_bar_chart
```

2. `src/dev.tsx` にimportを追加

```typescript
import "./visualizations/lcv_sankey_diagram/index";
import "./visualizations/lcv_bar_chart/index"; // 追加
```

3. `webpack.config.js` の本番entryに追加

```javascript
entry: {
  lcv_sankey_diagram: "./src/visualizations/lcv_sankey_diagram/index.tsx",
  lcv_bar_chart: "./src/visualizations/lcv_bar_chart/index.tsx", // 追加
},
```

4. `manifest.lkml` にvisualizationブロックを追加

```lookml
visualization: {
  id: "lcv_bar_chart"
  label: "Bar Chart"
  file: "lcv_bar_chart.js"
}
```

5. Looker Adminに本番用URLを登録（デプロイ後）

---

## 技術スタック

| 技術               | バージョン | 用途                       |
| ------------------ | ---------- | -------------------------- |
| React              | 19         | UIコンポーネント           |
| TypeScript         | 5          | 型安全な開発               |
| @nivo/sankey       | 0.99       | サンキーチャート描画       |
| webpack            | 5          | バンドル                   |
| webpack-dev-server | 5          | 開発サーバー               |
| ngrok              | 3          | ローカル開発環境の外部公開 |

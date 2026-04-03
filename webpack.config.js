const path = require("path");

const NGROK_HOST = "nonimpacted-anson-hesitatively.ngrok-free.dev";
const isDev = process.env.NODE_ENV !== "production";

module.exports = {
  mode: "development",
  entry: isDev
    ? "./src/dev.tsx" // 開発時: 全ビジュアライゼーションをまとめてロード
    : {
        // 本番時: 個別ファイルに分割
        lcv_sankey_diagram: "./src/visualizations/lcv_sankey_diagram/index.tsx",
        // lcv_bar_chart: "./src/visualizations/lcv_bar_chart/index.tsx",
      },
  output: {
    filename: isDev ? "dev.js" : "[name].js",
    path: path.resolve(__dirname, "dist"),
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
    ],
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js"],
  },
  devServer: {
    static: {
      directory: path.join(__dirname, "dist"),
    },
    port: 8080,
    server: {
      type: "https",
    },
    allowedHosts: "all",
    headers: {
      "Access-Control-Allow-Origin": "*",
      "ngrok-skip-browser-warning": "true",
    },
    hot: false,
    liveReload: false,
    client: false,
  },
};

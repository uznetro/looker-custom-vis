# LCV Sankey Diagram

サンキーチャートによるフロー可視化とExploreドリルダウン機能を持つカスタムビジュアライゼーションです。

## 概要

N個のディメンションを用いたフロー（遷移）をサンキーチャートで可視化します。
チャート上のリンクをクリックすると、そのsource・targetの値でフィルタリングされた
LookerのExploreをテーブル形式で別タブ表示します。

## Exploreの設定要件

| 項目           | 要件                                                |
| -------------- | --------------------------------------------------- |
| ディメンション | 2つ以上。左から順にフローの各ステップとして扱われる |
| メジャー       | 1つ目をフローの値（太さ）として使用                 |

## LookML設定例

```lookml
explore: ga4_events {
  ...
}

# ステップ1（フロー起点）
dimension: page_classification_previous {
  type: string
  label: "前ページ"
  ...
}

# ステップ2
dimension: page_classification {
  type: string
  label: "現在ページ"
  ...
}

# ステップ3（フロー終点）
dimension: page_classification_next {
  type: string
  label: "次ページ"
  ...
}

# フローの値
measure: count_page_view {
  type: count
  label: "表示回数"
  ...
}
```

## ドリルダウン機能

リンククリック時に以下のパラメータを含むExplore URLを自動生成し別タブで開きます。

| パラメータ      | 内容                                        |
| --------------- | ------------------------------------------- |
| `fields`        | Exploreで選択中の全ディメンション・メジャー |
| `f[field_name]` | クリックしたリンクのsource・targetの値      |
| `vis`           | テーブル表示（`looker_grid`）固定           |

### URL生成の仕組み

```
https://{window.location.host}/explore/{project_name}/{explore_name}
  ?fields=dim1,dim2,dim3,measure1
  &f[dim2]=予約変更ページ
  &f[dim3]=日程・人数変更ページ
  &vis={"type":"looker_grid"}
```

- ホスト名：`window.location.host` から動的取得
- プロジェクト名・Explore名：`queryResponse.fields.dimensions[0]` から動的取得
- フィールド名：`queryResponse.fields` から動的取得

これにより**LookMLプロジェクト名・Explore名のハードコードは不要**です。

## 注意事項

- ディメンションは2つ以上必要です。1つの場合は「初期設定中」が表示されます。
- ノード（四角）クリックは現在未対応です。リンク（帯）クリックのみドリルダウンが発動します。
- ドリルダウン先のExploreはテーブル表示固定です。

## バージョン履歴

| バージョン | 変更内容 |
| ---------- | -------- |
| 1.0.0      | リリース |

# PixelDungeon 単体HTMLビルド仕様

開発時はHTML・CSS・JavaScriptと素材を個別に管理し、スマートフォンでの配布とテストには `pixel_morpg.html` だけを使います。既存のCanvas描画、ゲームループ、タッチ入力を引き継ぎます。

| パス | 用途 |
| --- | --- |
| `src/index.html` | HTMLテンプレート。CSS・JavaScriptの挿入位置を指定 |
| `src/game.css` | レイアウトとUIのスタイル |
| `src/game.js` | ゲームロジックと描画。既存のヒーロー画像データも保持 |
| `src/assets.json` | ゲームに埋め込むPNGのID、パス、幅、高さ |
| `assets/pixel-art/{source,png,preview}/` | 編集用データ、ゲーム用実寸PNG、確認用プレビュー |
| `scripts/build_standalone.py` | 埋め込み、検査、出力 |
| `pixel_morpg.html` | 生成済みのスマートフォン向けテスト版 |

## ビルド

リポジトリ直下で実行します。Python 3.9以上の標準ライブラリだけで動作し、ネットワーク接続やパッケージ導入は不要です。

```sh
python3 scripts/build_standalone.py
python3 scripts/build_standalone.py --check
```

ビルドはテンプレートの `{{GAME_CSS}}` と `{{GAME_JS}}` にソースを挿入し、PNGをデータURLに置換します。生成物はUTF-8で、時刻や絶対パスを含みません。欠損、重複登録、寸法不一致、未登録の参照、未使用の登録をエラーとして報告します。検査後に同じディレクトリの一時ファイルへ書き出し、書き込みが完了してから生成物を置き換えます。`--check` は同じ入力から生成したバイト列を既存のHTMLと比較します。

ビルド時にHTMLの外部リソース属性、CSSのURLと `@import`、代表的なJavaScriptの通信・モジュール参照を検査します。HTMLのContent Security Policyは、実行時の外部リソースと通信をブロックします。JavaScriptで動的に構築された参照は静的検査だけで網羅できないため、ブラウザのネットワークログとCSP違反も確認します。

## PNG素材の追加

1. Pixel Art Studioなどの編集用データを `assets/pixel-art/source/`、実寸PNGを `assets/pixel-art/png/`、プレビューを `assets/pixel-art/preview/` に保存します。
2. `src/assets.json` に小文字英数字とハイフンからなる一意のIDを追加し、`path` をリポジトリ相対パス、`width` と `height` を実寸の整数で指定します。既存例は `stone-floor` です。
3. HTMLの `src`、CSSの `url("{{PNG:素材ID}}")`、またはJavaScriptの文字列 `'{{PNG:素材ID}}'` で参照します。マップチップの既存例は `src/game.js` の `MAP_CHIP_DATA_URIS` にあります。
4. 再ビルドし、登録したPNGが表示されることを確認します。床タイルはロード成功時かつ指定寸法に一致した場合だけ差し替える既存処理を使っています。Canvas描画ではスムージングを無効にしたままにします。

## 検証

- `--check` が成功し、連続ビルドで同じファイルが得られることを確認します。
- 空の検証用フォルダへHTMLだけをコピーし、ネットワークを切ったブラウザで開きます。環境が `file://` を制限する場合は、ブラウザ自動化でHTMLへの応答だけをローカルで差し替え、他のリクエストが発生しないことを確認します。
- ブラウザの実行エラー・CSP違反、石床表示、マウスとタッチ入力、画面レイアウト、移動・戦闘・カード操作を確認します。スマートフォン実機を使える場合は、端末でも確認します。
- 失敗時の生成物保護は検証用コピーで確認します。PNGを取り除くか登録寸法を変えてビルドし、非ゼロ終了し、既存HTMLの内容が変わらないことを確認します。

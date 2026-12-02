# PixelDungeon 共通開発規約

- 開発用のHTML・CSS・JavaScriptは `src/`、画像の編集用データ・PNG・プレビューは `assets/pixel-art/` で個別に管理する。
- スマートフォン用テスト版は、リポジトリ直下の単体HTML `pixel_morpg.html` として提供する。
- ゲームの機能修正や画像素材の追加・変更後は、原則として `python3 scripts/build_standalone.py` でテスト版を再生成し、ソースと生成物を同じ変更に含める。
- 単体HTMLには実行に必要なJavaScript、CSS、PNGなどを埋め込む。実行時に外部ファイル、CDN、ネットワーク接続を必要とする依存は追加しない。
- タッチ操作、画面レイアウト、セーブ機能など、既存のスマートフォン向け仕様を維持する。
- 明示的に依頼された場合に限り、ゲームロジックを変更する。
- 生成済みの `pixel_morpg.html` は直接編集せず、開発用ソースまたは素材を修正して再生成する。
- ソース・素材の変更やスマートフォン用HTMLの出力には [standalone-mobile-build](.agents/skills/standalone-mobile-build/SKILL.md) を使用する。構成と検証手順は [単体HTMLビルド仕様](docs/mobile-build-spec.md) を参照する。

# PixelDungeon 共通開発規約

- 開発用のHTML・CSS・JavaScriptは `src/`、画像の編集用データ・PNG・プレビューは `assets/pixel-art/` で個別に管理する。
- スマートフォン用テスト版は、リポジトリ直下の単体HTML `pixel_morpg.html` として提供する。
- ゲーム機能・UIの修正や素材の追加・変更後は、`python3 scripts/build_standalone.py` でテスト版を再生成し、ビルドの一致と対象箇所の動作を検証する。関連するソース・素材・生成物を同じ変更に含める。
- 単体HTMLには実行に必要なJavaScript、CSS、PNGなどを埋め込む。実行時に外部ファイル、CDN、ネットワーク接続を必要とする依存は追加しない。
- タッチ操作、画面レイアウト、セーブ機能など、既存のスマートフォン向け仕様を維持する。
- 明示的に依頼された場合に限り、ゲームロジックを変更する。
- 生成済みの `pixel_morpg.html` は直接編集せず、開発用ソースまたは素材を修正して再生成する。
- ソース・素材の変更やスマートフォン用HTMLの出力には [standalone-mobile-build](.agents/skills/standalone-mobile-build/SKILL.md) を使用する。構成と検証手順は [単体HTMLビルド仕様](docs/mobile-build-spec.md) を参照する。

## アイコン制作

- 新規・改修アイコンには [アイコン制作規約](docs/icon-style-guide.md) と [pixeldungeon-icon-production](.agents/skills/pixeldungeon-icon-production/SKILL.md) を適用する。
- 承認済み4種を基準に世界観・光源・輪郭を確認し、整合しない制作物は規約に沿って修正する。

## GitHubへの提出

- 素材制作・UI改修・単体HTML再生成は、ビルドと検証を終えたら原則としてコミット、作業ブランチのプッシュ、`main` 向けPRの作成または更新まで行う。ユーザーが明示した禁止事項や提出範囲に従う。
- 小規模な変更も再現可能な単位にまとめ、作業に関係するファイルだけをコミットする。`main` へ直接プッシュせず、自動マージも行わない。
- 提出手順は [単体HTMLビルド仕様](docs/mobile-build-spec.md#githubへの提出) に従う。GitHubの権限不足などで完了できない場合は、失敗した操作と理由を報告する。

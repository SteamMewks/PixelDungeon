---
name: standalone-mobile-build
description: PixelDungeonのゲームソースやドット絵・画像素材を変更したとき、スマートフォン用テスト版が必要なとき、または単体HTMLの更新・出力を依頼されたときに使う。Pixel Art Studioで生成したPNGを含め、実行に必要なファイルをpixel_morpg.htmlへ埋め込み、検証後はコミット・プッシュ・PR作成まで進める。
---

# PixelDungeon 単体HTMLビルド

1. リポジトリの `AGENTS.md` と `docs/mobile-build-spec.md` を読む。編集対象は `src/` と素材で、`pixel_morpg.html` は生成物として扱う。
2. Pixel Art Studioなどから出力したゲーム用PNGを `assets/pixel-art/png/` に置き、元データとプレビューを対応するフォルダに保存する。PNGのID・パス・実寸を `src/assets.json` に登録し、ソースには `{{PNG:登録ID}}` を記述する。
3. リポジトリ直下で `python3 scripts/build_standalone.py` を実行する。エラーが出たら対象ソースや登録内容を修正して再実行する。
4. `python3 scripts/build_standalone.py --check` で生成物が最新か確認する。HTMLだけを隔離し、ブラウザをオフラインにして起動・表示・入力を確認する。変更箇所に応じて既存機能も確認する。
5. ユーザーが明示した提出範囲に従う。ビルドと検証が成功したら、`git status` と差分を確認し、関連ファイルのみを内容が分かるメッセージでコミットする。ビルドや `--check` の失敗は修正して再検証する。
6. ユーザーが明示的に止めない限り、作業ブランチをGitHubへプッシュし、`main` 向けPRを作成または更新する。PR本文は日本語で、変更点、追加・更新素材、ビルド結果、検証結果、未検証項目を記載する。`main` への直接プッシュと自動マージは禁止。
7. PRのURL、変更点、検証結果、未検証項目を報告する。失敗が残る場合はその操作と理由を報告し、提出完了として扱わない。

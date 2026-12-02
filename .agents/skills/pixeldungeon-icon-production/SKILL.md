---
name: pixeldungeon-icon-production
description: PixelDungeonの24×24アイコンを新規制作・改修し、承認済みのデザインに合わせてPixel Art StudioからゲームUIへ組み込むときに使う。
---

# PixelDungeon アイコン制作

1. リポジトリ直下の `AGENTS.md` と `docs/icon-style-guide.md` を読み、承認済み4種のPNGとプレビューを確認する。
2. `.agents/skills/pixel-art-studio/SKILL.md` を参照し、Pixel Art Studioで24×24のアイコンを制作する。原寸と最近傍拡大で輪郭・左上光源・透過・暗い背景での視認性を確認する。
3. 編集用JSON、原寸PNG、プレビューを同じ素材IDで、それぞれ `assets/pixel-art/source/`、`assets/pixel-art/png/`、`assets/pixel-art/preview/` に保存する。
4. `src/assets.json` でPNGのパスと寸法を登録または確認し、対象のUIを `src/` で差し替える。既存素材の更新では素材IDとUIの役割を維持する。
5. `.agents/skills/standalone-mobile-build/SKILL.md` に従い、単体HTMLの再生成、検証、コミット、プッシュ、PR作成または更新まで行う。

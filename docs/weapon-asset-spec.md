# 武器素材と描画

`src/game.js` の `WEAPONS` は武器IDごとの性能表です。射程は `range`、威力倍率は `atkMult`（省略時1）、攻撃範囲は `halfAngle` と `singleTargetOnly`、攻撃周期は構え・振り・硬直・クールダウンの各時間で決まります。`appearanceId` が見た目を、`element` が着色を選びます。

## 素材と座標

5種とも32×32の透過PNGが原本です。UIでは `weaponIcon` が24×24に表示し、戦闘では同じ画像を握りの位置で回転させます。`WEAPON_ART` の `pivot` はマスター左上からのピクセル座標で、持ち手と回転中心を兼ねます。`angle` は絵の向きから照準方向への補正（ラジアン）、`battleScale` は戦闘時の倍率、`uiSize` はUIの一辺（CSS px）です。カメラズームは既存のCanvas変換を使います。

| マスター | プレビュー |
| --- | --- |
| 短剣 | ![短剣](../assets/pixel-art/preview/weapon-dagger-master.png) |
| 剣 | ![剣](../assets/pixel-art/preview/weapon-sword-master.png) |
| 斧 | ![斧](../assets/pixel-art/preview/weapon-axe-master.png) |
| 弓 | ![弓](../assets/pixel-art/preview/weapon-bow-master.png) |
| 杖 | ![杖](../assets/pixel-art/preview/weapon-staff-master.png) |

## 属性と派生武器

通常装備は `neutral`。炎の試験パレット `ELEMENT_PALETTES.fire` は刀身・刃・弦・杖の結晶に使う3色（#64738a、#a4bbc6、#def1e9）だけを赤褐色、橙、淡い黄に置換します。木柄・金具・輪郭には専用3色を使わず、透明度はそのまま保ちます。属性画像は見た目IDと属性の組み合わせごとに一度生成し、UIと戦闘で共有します。

たとえば `{ ...WEAPONS.sword, id: 'longFireSword', appearanceId: 'sword', element: 'fire', range: 145 }` は長射程の炎の剣です。射程違いだけなら `neutral` のまま `range` を変えます。炎は描画の試験属性で、追加ダメージや販売品の追加はありません。

## 追加手順

1. 新しい造形にはPixel Art Studioで編集用JSON、実寸PNG、プレビューを作り、既存の `assets/pixel-art/{source,png,preview}/` に同じIDで保存します。既存の造形を流用する場合はこの工程を省けます。
2. 新規PNGのIDと実寸を `src/assets.json` に登録し、`WEAPON_ART` に参照、握り、角度、倍率、UIサイズを設定します。既存の見た目を使う派生武器は性能表に新しいIDを追加します。
3. 氷や雷は `ELEMENT_PALETTES` に3段階のRGB置換を追加します。新武器を配布・販売する場合は、対象のカードや販売処理から性能表の武器IDを参照します。
4. 単体HTMLをビルドして一致検査を行い、装備カード・使用画面・店舗・戦闘で同じ握りと配色が使われることを確認します。

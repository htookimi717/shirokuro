# モノクロバトル / Mono Battle

2人で対戦できるモノクロのミニゲーム30種。リンクを開くだけで遊べます。
Thirty two-player monochrome mini games. Just open the link to play.

https://htookimi717.github.io/shirokuro/

- `index.html` 画面の枠と見た目
- `js/core.js` 描画や乱数など、どのゲームも使う道具
- `js/g-classic.js` `js/g-board.js` `js/g-sport.js` `js/g-action.js` ゲーム本体
- `js/app.js` 対戦の進行、画面、入力
- `js/net.js` オンライン対戦の通信
- `js/icons.js` タイルのアイコン
- `mqtt.min.js` 通信ライブラリ MQTT.js 5.10.4（MIT License）

オンライン対戦は、無料の公開MQTT中継（EMQX・HiveMQ・Mosquitto）を通します。自前のサーバーはありません。

アイコンは Tabler Icons（MIT License, Copyright (c) 2020-2024 Paweł Kuna）の線画です。早撃ちとミニ将棋のアイコンだけ自作です。

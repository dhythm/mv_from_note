# 生成動画の記録（Google Flow）

2026-11-30。ユーザー指示「必要であれば動画素材を作ってもいい」「動画素材の作り方のガイドをベースに」による。AGENTS.md「外部サービスによる動画生成」に従い、カメラ固定・一人の手元だけの単純な映像なので Google Flow を先に使った（Seedance に回す理由なし）。Colab は CLI `colab` がこの Mac に無く使っていない。

- 手段: Google Flow（ブラウザ。Claude in Chrome から操作）。プロジェクト「11月 30 - 14:25」
- モデル: Omni 1.2 Flash、動画、素材（テキストから）、16:9、720p、8 秒、各 2 本
- 消費: 1 プロンプト×2 本＝48 クレジット（画面の表示）×4＝**192 クレジット**。採用 4 本の 1080p アップスケールのダウンロードは、画面にクレジットの表示なし。残高は確認していない
- 映像の中に文字は生成させていない（No text, no letters, no logos）。語は Remotion で後から重ねる
- 原本: `raw/`（720p と 1080p アップスケール。24fps・8 秒・音なし）。採用版: `../adopted/`（1080p 原本から音なし・30fps・H.264 に整えたもの）

## プロンプトと採否

| プロンプトの狙い | 原本 | 採否 |
|---|---|---|
| 天秤が水平 → 右の皿に手が積み木を載せて傾く（01 用に書いた） | `Hand_balancing_scale_with_blocks_b1e812de` | 一度 08 に採用 → **不採用**（形や動作の破綻：手の中の積み木が明るい木の色で、皿の上で濃い色に変わる。ユーザーの指摘） |
| 同上 | `Hand_balancing_scale_with_blocks_c1e1756b` | 不採用（使用可能だが今回は不要。袖の色が他の素材と違う） |
| カード 4 枚（紺 2・琥珀 2）を真上から一列に並べ直す（04） | `Hand_organizing_cards_on_desk_978a561b` | 一度 04 に採用 → **不採用**（形や動作の破綻：途中でカードが 5 枚になり、消える。ユーザーの指摘） |
| 同上 | `Hand_organizing_cards_on_desk_729dde33` | 不採用（企画との不一致：両手、カードが 6 枚になり列が乱れる） |
| 書類の山に手を伸ばし、触れる前に止まって引く（07） | `Hand_hesitating_near_document_stack_3011b514` | **採用：07** |
| 同上 | `Hand_hesitating_near_document_stack_54910b7f` | 不採用（使用可能だが今回は不要。袖の色が他の素材と違う） |
| 傾いた天秤 → 左の皿に載せて水平に戻る（08 用に書いた） | `Hand_placing_block_on_scale_7439558d` | 一度 01 に採用 → **不採用**（形や動作の破綻：左の皿に置いたのに右が下がり、右の皿に積み木が突然現れる。ユーザーの指摘） |
| 同上 | `Hand_placing_block_on_scale_a79a89dc` | 不採用（形や動作の破綻：載せたあと傾きがはっきりしない） |

最終的な採用は 07 の 1 本。01・04・08 は three.js の天秤と札に置き換えた（`video/src/scale.tsx`、`video/src/cuts/c04.tsx`）。

## プロンプト（入力した文のまま）

01 用（天秤が傾く）:
> Static side-view shot, fixed camera, on a light warm off-white paper-colored tabletop with soft daylight. A simple brass balance scale with two small round pans stands level, placed in the right half of the frame. One hand enters from the top right and gently places a single small dark walnut wooden block on the right pan; the scale slowly tips down to the right and settles, clearly tilted. Only the hand and forearm are visible, no face, no person. The left third of the frame is empty clean tabletop and plain light wall. Minimal, calm, shallow depth of field, photorealistic. No text, no letters, no logos.

04 用（カードを並べる）:
> Top-down overhead shot, fixed camera, of a light warm off-white paper-colored desk with soft daylight. Four plain blank rectangular cards with no writing (two deep navy blue, two amber orange) lie scattered at random angles and positions in the right half of the frame. One hand calmly picks up and slides the cards one by one into a neat straight horizontal row with equal spacing, then withdraws. Only the hand and forearm are visible, no face. The left half of the frame stays empty clean desk. Minimal, calm, photorealistic. No text, no letters, no logos, no numbers.

07 用（手を止めて引く）:
> Fixed camera, low eye-level angle across a light warm off-white desk with soft daylight. In the background, a tall stack of plain blank white documents and folders, slightly out of focus. One hand reaches from the right toward the stack, pauses just before touching it, hesitates, then slowly pulls back and rests open on the desk in the foreground. Only the hand and forearm are visible, no face, no person. The left third of the frame is plain empty desk and light wall. Minimal, calm, photorealistic, shallow depth of field. No text on the papers, no letters, no logos.

08 用（天秤が水平に戻る）:
> Static side-view shot, fixed camera, on a light warm off-white paper-colored tabletop with soft daylight. A simple brass balance scale with two small round pans, placed in the right half of the frame, is tilted down to the right with one small dark walnut wooden block on the right pan. One hand enters from the top and gently places a matching walnut block on the left pan; the scale slowly rises and settles perfectly level, then the hand withdraws. Only the hand and forearm are visible, no face, no person. The left third of the frame is empty clean tabletop and plain light wall. Minimal, calm, shallow depth of field, photorealistic. No text, no letters, no logos.

## Flow の手元映像の品質（AGENTS.md「最初に使う作品で、1カットを試して採否を記録」）

- 手だけの動き（手を伸ばして止め、引く）は使えた（07）。
- 手で物を置く・動かす映像は、8 本中、物理として使えるものがなかった。物が増える・消える・色が変わる、重い側が上がる、が起きる。1 秒ごとのコマでは見落とし、ユーザーが等速で見て気づいた。
- 次からは、物を扱う映像を採用する前に 6 コマ/秒程度で、物の数・色・因果の向きを一つずつ追う。物の数や重さの因果が意味を運ぶ場面は、生成動画より three.js などの作画を先に検討する。
- ペンで書く手元は今回は試していない。

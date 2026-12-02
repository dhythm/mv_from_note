# 生成動画の記録（Google Flow）

2026-12-02、制作側の作業として生成した（ユーザー指示「必要に応じて、動画生成を使っても良い」「コラボか OmniFlash」）。

- サービス：Google Flow（Claude in Chrome から操作。ULTRA プラン）
- モデル：Omni 1.2 Flash、テキストから動画、16:9、720p、8 秒、x2
- 消費：2 プロンプト × 2 本 = 4 本、**96 クレジット**（画面の表示「生成には 96 クレジットが使用されます」は x4 のとき。x2 × 2 回で同じ 96）。残高は確認していない
- ダウンロード：4 本とも 720p（原寸）で採否を確認し、採用 2 本は 1080p（アップスケール、画面にクレジット表示なし）で取り直した
- 手段の選び方：どちらもカメラ固定で、手元・機械の単純な動き。AGENTS.md の方針どおり Flow を先に使った。Colab（CLI `colab`）は使っていない
- 映像の中の文字は生成させていない。画面の語は Remotion で重ねる

## 01 キーボードを打つ手元（01 の冒頭「どこまで、払う。」の下地）

```
Close-up shot, locked-off static camera. A bright, airy morning office desk in warm off-white and light wood tones. A person's two hands type steadily and naturally on a silver laptop keyboard, fingers moving at a relaxed working pace. The laptop screen glows softly in the upper background, completely out of focus, no readable text or interface. Shallow depth of field, soft natural daylight from a window, clean minimal desk with a ceramic cup in the soft background. Calm, professional mood. No face visible. No text, no logos, no captions.
```

- 採用：`Hands_typing_on_laptop_keyboard_6c10cfaf`（1080p 版 → `../adopted/cut01_typing.mp4`）。3 コマ/秒で全 8 秒を確認。手は 2 本のまま、指の動き・キーボード・カップの位置が保たれる。使用区間は 0.4 秒目から約 3.7 秒。
- 不採用：`Hands_typing_on_laptop_keyboard_b54b3e3c`（形や動作の破綻）。1.3〜1.9 秒で画面が飛び、手が 3 本に見えるコマがある。

## 03 紙を吐き続けるプリンタ（03「AIスロップを量産して」のインサート）

```
Locked-off static camera, eye-level side view. A small white office printer sits on a bright off-white desk in soft natural daylight. The printer continuously feeds out sheets of white paper one after another at a fast, steady rhythm. The printed sheets slide out and stack higher and higher on the output tray, then begin to spill over the edge onto the desk surface. The pages show only faint light gray blocks, no readable text. Warm neutral tones, shallow depth of field, clean minimal background. No people, no hands. No text, no logos, no captions.
```

- 採用：`Printer_printing_paper_continuously_cb0e4f1b`（1080p 版 → `../adopted/cut03_printer.mp4`）。紙が次々に出て机へ溢れる。本体の形は保たれる。紙の枚数の因果は意味を運ばない（量産の印象だけを使う）ので、紙の増え方の不自然さは採否の対象にしていない。紙の面は灰の塊で、読める文字はない。
- 不採用：`Printer_printing_paper_continuously_f8db1913`（使用可能だが今回は不要）。本体が画面の左端で切れ、紙の出る口が画面の端に寄る。

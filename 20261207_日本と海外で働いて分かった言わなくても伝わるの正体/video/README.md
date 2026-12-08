# 制作プロジェクト（Remotion。吹き出しは three.js、文字は DOM／CSS）

[企画書](../plan.html) をもとに制作した本編一式（2026-12-08）。完成版は `../output/日本と海外で働いて分かった言わなくても伝わるの正体.mp4`（書き出し元は `out/final.mp4`）。企画書から変えた点は [制作報告](../production-report.md)。

## 再現手順（このフォルダで）

1. Node.js（v24）・Python 3（numpy・scipy・Pillow、`requirements.txt`）・ffmpeg を用意し、`npm install`。Python は `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`。
2. 素材：`node tools/prepare-public.mjs` が `../assets/fonts/NotoSansJP-wght.ttf`（SIL OFL 1.1、許諾文同梱）を `public/` へ写す。`render.mjs` が最初に実行する。画像・動画の素材は使っていない。
3. ナレーション：`audio/voice/*.mp3`（8 区切り）と文字ごとの時刻 `audio/voice/words.json` を同梱。原稿（`audio/narration.json`）を変えたときだけ `.venv/bin/python audio/tts.py`（ElevenLabs `eleven_v4`、声 Koichi。キーは環境変数 `ELEVENLABS_API_KEY` かリポジトリ直下の `.env.local`）。読み違いの照合は `tools/transcribe.py`（Gemini）。
4. 声を置く：`.venv/bin/python audio/place.py` → `audio/voice/placed.wav`。
5. 音：`.venv/bin/python audio/bgm.py` → `audio/bgm.wav`（116 BPM、F major、効果音つき）。`.venv/bin/python audio/mix.py` → `public/mix.m4a`。
6. 全編：`node render.mjs full` → `out/final.mp4`。区間・スチル・検査は `render.mjs` 冒頭のコメントを参照。
7. 文字の機械検査：`node render.mjs check 0.25` → `out/bounds.log`（安全域、文字と吹き出しの重なり、文字どうし、吹き出しの中の語が縁の内側に収まるか）。
8. サムネイル：`.venv/bin/python tools/thumbnail.py <生成画像.png> ../assets/thumbnail/youtube-thumbnail-1280x720.jpg`（生成は `../assets/thumbnail/thumbnail_prompt.txt`）。

## 構成

- `src/timeline.json` / `src/timeline.ts`：8 カット（116 BPM の拍数）＋エンドロゴ（5.5 秒）。`vt(カット, 語)` が声の語の時刻を返す。
- `src/cuts/c01.tsx`〜`c08.tsx`：カットごとの吹き出し・カメラ・画面の語。03・06 は構図を左右反転（吹き出しが左、語が右）。
- `src/bubble.tsx`：厚みのある紙の吹き出し（角丸＋しっぽを押し出した白い面と墨の縁）、影だけを受ける紙の壁、吹き出しの中の語（面の点を投影した位置と大きさに DOM で置く）、検査用の外接矩形。
- `src/shot.ts`：構図の道具。`aim`（吹き出しを画面の指定位置に置くカメラのキー）、`punch`（強い語の着地で画角が締まって戻る）、`pop`（吹き出しが弾んで出る）。
- `src/stage.tsx`：紙の地（点の格子の視差）、色の面、斜めの帯。`src/cam.ts`：カメラと投影。
- `src/Main.tsx`：カットのつなぎ（ホイップ・プッシュ・斜めの帯）、エンドロゴへの横振り、文字の検査。
- `src/kit.tsx`：文字部品（行のマスクから入る `Line`、塊の着地 `slam`）と色。`src/components/Logo.tsx`：`okady-work-logo.svg` のフレーム再現。

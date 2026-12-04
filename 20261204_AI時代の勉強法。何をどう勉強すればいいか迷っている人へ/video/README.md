# 制作プロジェクト（Remotion。図は three.js、文字は DOM／CSS、手元の映像は Google Flow）

[企画書](../plan.html) を方向性として制作した本編一式（2026-12-04）。完成版は `out/final.mp4`（写しは `../output/AI時代の勉強法。何をどう勉強すればいいか迷っている人へ.mp4`。Git 管理外）。企画書から変えた点は [制作報告](../production-report.md)。

## 再現手順（このフォルダで）

1. Node.js（v24）・Python 3（numpy・scipy・Pillow、`requirements.txt`）・ffmpeg を用意し、`npm install`。Python は `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`。
2. 素材：`node tools/prepare-public.mjs` が `../assets/fonts/NotoSansJP-wght.ttf`（SIL OFL 1.1、許諾文同梱）と、採用した生成動画 2 本（`../assets/videos/adopted/cut01_writing.mp4`・`cut07_flip.mp4`）を `public/` へ写す。`render.mjs` が最初に実行する。生成の記録は `../assets/videos/flow/prompts.md`。
3. ナレーション：`audio/voice/*.mp3`（7 区切り）と文字ごとの時刻 `audio/voice/words.json` を同梱。原稿（`audio/narration.json`）を変えたときだけ `.venv/bin/python audio/tts.py`（ElevenLabs `eleven_v4`、声 Koichi。キーは環境変数 `ELEVENLABS_API_KEY` かリポジトリ直下の `.env`）。読み違いの照合は `tools/transcribe.py`（Gemini）。
4. 声を置く：`.venv/bin/python audio/place.py` → `audio/voice/placed.wav`。
5. 音：`.venv/bin/python audio/bgm.py` → `audio/bgm.wav`（120 BPM、D major／B minor、効果音つき）。`.venv/bin/python audio/mix.py` → `public/mix.m4a`。
6. 全編：`node render.mjs full` → `out/final.mp4`。区間・スチル・検査は `render.mjs` 冒頭のコメントを参照。スチルの一覧は `tools/grid.py`。
7. 文字の機械検査：`node render.mjs check 0.25` → `out/bounds.log`。
8. サムネイル：`.venv/bin/python tools/thumbnail.py <生成画像.png> ../assets/thumbnail/youtube-thumbnail-1280x720.jpg`（生成は `../assets/thumbnail/thumbnail_prompt.txt`）。

## 構成

- `src/timeline.json` / `src/timeline.ts`：7 カット（120 BPM）＋エンドロゴ（5.5 秒）。`vt(カット, 語)` が声の語の時刻を返す（語は読み上げ用のかなで引く）。画面の語と図の動きはこれに合わせる。
- `src/cuts/c01.tsx`〜`c07.tsx`：カットごとの図（three.js の輪・棒・札・塊）、画面の語、生成動画インサート。
- `src/stage.tsx`：three.js の舞台（直方体・角丸・球・輪）、図の外接矩形（文字の検査用）、動画インサート。
- `src/Main.tsx`：カットのつなぎ（プッシュ・ズーム・ホイップ・塗り込み）、紙の粒、エンドロゴへの横振り、文字の検査。
- `src/kit.tsx`：文字部品（行のマスクから入る `Line`、塊の着地 `slam`）と色。`src/cam.ts`：カメラと投影。`src/components/Logo.tsx`：`okady-work-logo.svg` のフレーム再現。

# 制作プロジェクト（Remotion。図は three.js、文字は DOM／CSS）

[企画書](../plan.html) を方向性として制作した本編一式（2026-12-06）。完成版は `out/final.mp4`（写しは `../output/エコシステムの外にいることが事業リスクになる.mp4`。Git 管理外）。企画書から変えた点は [制作報告](../production-report.md)。

## 再現手順（このフォルダで）

1. Node.js（v24）・Python 3（numpy・scipy・Pillow、`requirements.txt`）・ffmpeg を用意し、`npm install`。Python は `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`。
2. 素材：`node tools/prepare-public.mjs` が `../assets/fonts/NotoSansJP-wght.ttf`（SIL OFL 1.1、許諾文同梱）を `public/` へ写す。`render.mjs` が最初に実行する。画像・動画の素材は使っていない。
3. ナレーション：`audio/voice/*.mp3`（8 区切り）と文字ごとの時刻 `audio/voice/words.json` を同梱。原稿（`audio/narration.json`）を変えたときだけ `.venv/bin/python audio/tts.py`（ElevenLabs `eleven_v4`、声 Koichi。キーは環境変数 `ELEVENLABS_API_KEY` かリポジトリ直下の `.env.local`）。読み違いの照合は `tools/transcribe.py`（Gemini）。
4. 声を置く：`.venv/bin/python audio/place.py` → `audio/voice/placed.wav`。
5. 音：`.venv/bin/python audio/bgm.py` → `audio/bgm.wav`（128 BPM、E minor、効果音つき）。`.venv/bin/python audio/mix.py` → `public/mix.m4a`。
6. 全編：`node render.mjs full` → `out/final.mp4`。区間・スチル・検査は `render.mjs` 冒頭のコメントを参照。
7. 文字の機械検査：`node render.mjs check 0.25` → `out/bounds.log`。
8. サムネイル：`.venv/bin/python tools/thumbnail.py <生成画像.png> ../assets/thumbnail/youtube-thumbnail-1280x720.jpg`（生成は `../assets/thumbnail/thumbnail_prompt.txt`）。

## 構成

- `src/timeline.json` / `src/timeline.ts`：8 カット（128 BPM）＋エンドロゴ（5.5 秒）。`vt(カット, 語)` が声の語の時刻を返す（語は読み上げ用のかなで引く）。
- `src/cuts/c01.tsx`〜`c08.tsx`：カットごとの図と画面の語。01・02・04・05 は紙の面、03・07・08 は夜の面、06 は途中で夜へ塗り込む。
- `src/glow.tsx`：発光する網の部品（点・線・線を流れる光の粒・衝撃の輪・奥行きの塵・点の群れ）と夜の舞台。
- `src/stage.tsx`：影つきの立体の舞台、図の外接矩形（文字の検査用）、色の面。
- `src/cam.ts`：カメラと投影（`sx` で図を画面上で横へずらす。キャンバスは全面のまま）。
- `src/Main.tsx`：カットのつなぎ（プッシュ・ズーム・ホイップ・塗り込み）、粒、エンドロゴへの横振り、文字の検査。
- `src/kit.tsx`：文字部品（行のマスクから入る `Line`、塊の着地 `slam`）と色。`src/components/Logo.tsx`：`okady-work-logo.svg` のフレーム再現。

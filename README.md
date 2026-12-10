# ペル方程式の総合研究

高校数学・難関大学入試向け全36題（6テーマ×6題）。各問に解答・途中式・結論、必要に応じてSVG図を掲載。過去問を参考にした独自の改題は参考URLを明記しています。数式は MathJax 3.2.2 で表示します（CDNへの接続が必要）。

## GitHub Pages

Settings → Pages → Build and deployment → Source: Deploy from a branch → main / (root) を選び Save。
公開予定URL: https://insuns21.github.io/pell-equation/

ローカルでは `python -m http.server 8000` を実行し `http://localhost:8000/` を開けます。

## 構成

- `index.html`: 目次
- `a.html`〜`f.html`: 各章6題
- `style.css`: 共通スタイル

出典表記は公開過去問解説を参照した改題を示すもので、大学公式問題文の転載ではありません。B-6は解の存在を仮定した構造定理です。F-3の一の位は検算により5。

## 教材・UIの編集方針

`AGENTS.md` を参照。各小問の立式、非自明な途中式、必要十分性、整数性、最小性、収束条件を省略しない。UIラベルの簡潔さと数学解説の詳しさは区別する。

## 詳解再構築計画

[PLAN.md](PLAN.md) — 全36題の個別チェックリスト、推奨バッチ、品質ゲート、進捗。作業単位は品質を維持できる範囲で柔軟にまとめる。

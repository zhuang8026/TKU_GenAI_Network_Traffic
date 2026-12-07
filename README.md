# 生成式 AI 應用程式之網路流量特徵與通訊效能視覺化分析

淡江大學資訊工程學系｜資料分析（一）期末專題

以公開資料集 **MIRAGE-GenAI-2025** 分析 ChatGPT、Copilot、Gemini 三個 Android App 的網路流量特徵，回答四個研究問題，並製作互動式儀表板。

| 研究問題 | 方法 | 主要結果 |
|---|---|---|
| RQ1 各 App 流量差異 | 中位數／平均數、Kruskal-Wallis | 典型連線 ChatGPT 最小（5.2 KB），但每次使用總流量最大（文字 21.6 MB） |
| RQ2 數值分布 | 直方圖、箱型圖、IQR、偏態 | 極度右偏（偏態 23.7），最大 1% 連線承載 64.1% 流量 |
| RQ3 上傳與下載 | 分組長條圖 | 下載佔 95.5% 位元組，但單一連線上傳比例中位數 0.45 |
| RQ4 相關性 | Pearson（主）＋Spearman（輔）、散佈圖、熱力圖 | 高相關多來自公式；持續時間～傳輸量 Pearson 0.25、Spearman 0.66 |

> 解讀界線：流量大小不代表 AI 模型品質；連線持續時間不等於 AI 回應時間；相關不代表因果。

---

## 資料來源

- Montieri, A., Nascita, A., & Pescapè, A. (2026). *From Prompts to Packets: A View from the Network on ChatGPT, Copilot, and Gemini.* Computer Networks, 112237. https://doi.org/10.1016/j.comnet.2026.112237
- 資料集：Zenodo https://zenodo.org/records/23158569（DOI 10.5281/zenodo.23158569）
- 授權：**CC BY-NC-ND 4.0**。原始資料與清理後的 CSV 只供課堂分析使用，請勿公開散布。
- 本專題**沒有自行收集流量**。資料清理、統計分析、視覺化與儀表板由本專題完成。

---

## 資料夾結構

```
GenAI-Network-Traffic/
├── README.md                  本文件
├── requirements.txt           Python 套件
├── analysis.ipynb             完整分析流程（下載 → 清理 → 統計 → 圖表）
├── app.py                     Streamlit 互動式儀表板
├── .streamlit/config.toml     儀表板主題設定
├── data/
│   ├── raw/MIRAGE-GenAI-2025.zip   原始資料（不修改，MD5 0e481e6f…）
│   └── cleaned.csv                 清理後資料（4,062 筆 × 19 欄）
├── outputs/
│   ├── statistics/            統計結果表（01～15 與前處理紀錄，共 17 個 CSV）
│   ├── figures/               正式圖表 8 張＋流程圖（SVG／PNG）
│   └── dashboard/             儀表板截圖 7 張
├── presentation/
│   ├── GenAI_Network_Traffic_Presentation.pptx   簡報（11 張，含講稿備忘）
│   ├── GenAI_Network_Traffic_Presentation.pdf    簡報 PDF 版
│   ├── 講稿_生成式AI網路流量分析.txt             7～10 分鐘講稿（純文字）
│   └── build_slides.js                           產生簡報的程式（pptxgenjs）
└── docs/
    ├── data_validation.md     Phase 1　資料集驗證報告
    ├── data_dictionary.md     欄位定義、單位、來源欄位
    ├── preprocessing_log.md   Phase 2　前處理紀錄（筆數變化、品質檢查）
    ├── analysis_results.md    Phase 3　統計分析結果（RQ1～RQ4）
    ├── figures_notes.md       Phase 4　每張圖的目的、觀察、解讀
    ├── dashboard_guide.md     儀表板安裝、操作、測試紀錄
    ├── conclusions.md         結論、研究限制、未來驗證方法
    ├── presentation_script.md 7～10 分鐘講稿（含時間分配、精簡版、上台檢查清單）
    ├── speaker_notes.md       簡報備忘稿匯出（與講稿相同）
    ├── presentation_qa.md     老師可能提問與回答準備
    └── tool_reflection.md     工具使用紀錄與心得
```

---

## 如何執行

### 1. 建立環境

```bash
uv venv .venv --python 3.12
uv pip install --python .venv/bin/python -r requirements.txt
```

沒有 uv 的話，改用 `python3 -m venv .venv` 和 `.venv/bin/pip install -r requirements.txt`。

### 2. 重新執行分析（可選）

在 Google Colab 上傳 `analysis.ipynb` 後執行全部儲存格；或在本機執行：

```bash
.venv/bin/jupyter notebook analysis.ipynb
```

- 若 `data/raw/` 沒有原始 zip，筆記本會從 Zenodo 下載（約 243 MB），並檢查 MD5。
- 重新執行會覆寫 `data/cleaned.csv`、`outputs/statistics/`、`outputs/figures/`。
- 已驗證可重現：2026-12-07 在本機從原始 zip 完整執行，`cleaned.csv` 的 MD5（`b897b722…`）與原本相同，17 個統計表中 15 個完全相同。另外 2 個只有 p 值的第 16 位小數，以及欄位型別名稱因套件版本不同而有差異，數值相同。

### 3. 啟動儀表板

```bash
.venv/bin/streamlit run app.py
```

瀏覽器開啟 `http://localhost:8501`。操作方式見 `docs/dashboard_guide.md`。

---

## 分析流程摘要

1. **取得與驗證**：從 Zenodo 下載，MD5 與官方公布值一致。
2. **前處理**：12,529 筆 biflow → 只保留目標 App（6,585）→ exact 標籤（4,129）→ payload > 0（**4,062**），與原論文 Table 1 逐格相同。
3. **統計分析**：敘述統計、Kruskal-Wallis 檢定、IQR 極端值（保留不刪）、流量集中度、Pearson／Spearman 相關，並區分公式必然相關與實證相關。
4. **視覺化**：8 張正式圖表（Matplotlib）與互動式儀表板（Streamlit＋Plotly）。

## 執行環境

- 分析：Google Colab（Python 3.13、pandas 2.2.3）
- 重現測試與儀表板：macOS、Python 3.12（pandas 3.1.2、streamlit 1.68.0、plotly 7.2.0）
- AI 輔助：Claude Code（程式撰寫與文件整理），使用方式見 `docs/tool_reflection.md`

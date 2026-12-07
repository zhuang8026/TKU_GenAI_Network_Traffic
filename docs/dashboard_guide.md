# 儀表板使用說明

**生成式 AI 網路流量分析儀表板**（Generative AI Network Traffic Analytics Dashboard）

- 程式：`app.py`（Streamlit＋Plotly）
- 資料：`data/cleaned.csv`（MIRAGE-GenAI-2025 一般資料集，4,062 筆 biflow）
- 截圖：`outputs/dashboard/`（1600×1000，2 倍解析度）
- 不需要登入、資料庫或網路 API。全部在本機執行。

---

## 1. 安裝與啟動

第一次使用時，在 `GenAI-Network-Traffic/` 資料夾建立虛擬環境並安裝套件。

使用 uv（本專題實際使用的方式）：

```bash
uv venv .venv --python 3.12
uv pip install --python .venv/bin/python -r requirements.txt
```

或使用一般的 Python：

```bash
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

啟動儀表板：

```bash
.venv/bin/streamlit run app.py
```

瀏覽器會自動開啟 `http://localhost:8501`。要關閉時，在終端機按 `Ctrl + C`。

> 實測環境：macOS、Python 3.12、streamlit 1.68.0、plotly 7.2.0、pandas 3.1.2。

---

## 2. 畫面配置

| 區域 | 內容 |
|---|---|
| 左側「篩選條件」 | AI 應用程式、使用情境（文字／多模態）、傳輸層協定（TCP／UDP），可以多選 |
| 左側「圖表設定」 | 分布分析要看的數值屬性、散佈圖的 X 軸與 Y 軸、是否使用對數尺度 |
| 上方 KPI 卡片 | 資料筆數、有效屬性（19 個）、AI 應用程式數、總傳輸量（GB）、下載佔總量 |
| 五個分頁 | 下表說明 |

| 分頁 | 對應 RQ | 內容 | 互動 |
|---|---|---|---|
| ① 流量比較 | RQ1 | 各 App × 使用情境的中位數、平均數長條圖 | 可切換比較指標：總傳輸量、封包數、連線持續時間 |
| ② 數值分布 | RQ2 | 直方圖、箱型圖、各 App 的敘述統計表 | 屬性由左側「分布分析的數值屬性」選擇 |
| ③ 上傳與下載 | RQ3 | 總上傳量與總下載量（MB）、單一連線上傳比例中位數 | 隨篩選條件更新 |
| ④ 相關性 | RQ4 | 散佈圖、Pearson 與 Spearman 係數、相關性熱力圖 | X、Y 軸由左側選擇；熱力圖可切換 Pearson 或 Spearman |
| ⑤ 資料表 | — | 篩選後資料的前 500 筆 | 可點欄位名稱排序 |

所有分頁都會依左側篩選條件即時更新。滑鼠停在圖上可以看到精確數值。

---

## 3. 建議的上台展示流程（約 2 分鐘）

1. **開場（KPI）**：說明共有 4,062 筆連線、總傳輸量 2.40 GB，其中 95.5% 是下載。
2. **① 流量比較**：對照左右兩張圖，指出 ChatGPT 的中位數最小、平均數卻最大，說明為什麼要用中位數比較。
3. **② 數值分布**：取消勾選「使用對數尺度」，讓聽眾看到所有資料擠在最左邊；再勾回來，分布形狀就清楚了。
4. **③ 上傳與下載**：總量以下載為主，但單一連線的上傳比例中位數接近 0.5；Gemini 多模態只有 0.17。
5. **④ 相關性**：預設的「連線持續時間 × 總傳輸量」顯示 Pearson 0.25、Spearman 0.66，說明這是非線性的關係；熱力圖再切換到 Spearman 比較。
6. **篩選示範**：在左側只留下 Gemini，KPI 變成 761 筆、下載佔 94.9%。

---

## 4. 已完成的測試（2026-12-07）

| 測試 | 方法 | 結果 |
|---|---|---|
| 預設畫面 KPI | Streamlit `AppTest` 自動測試，並與 Phase 3 結果比對 | 4,062 筆、2.40 GB、95.5%，與 `analysis_results.md` 一致 |
| 12 個數值屬性 × 對數尺度開／關 | AppTest，共 24 種組合 | 全部正常，沒有錯誤 |
| 散佈圖 5 組 X／Y 組合（含 X＝Y） | AppTest | 全部正常；X＝Y 時顯示提示訊息 |
| 篩選：Copilot＋Gemini | AppTest＋瀏覽器操作 | 2,676 筆（1,915＋761）、0.39 GB、下載佔 90.3%，與 Phase 3 一致 |
| 篩選：只有 Gemini | Playwright 截圖 | 761 筆、下載佔 94.9%，與 Phase 3 一致 |
| 篩選：只有 Gemini 多模態 | AppTest | 229 筆，與論文 Table 1 一致 |
| 篩選結果很少（ChatGPT＋只有 UDP） | AppTest | 5 筆，正常顯示 |
| 全部取消篩選 | AppTest | 顯示「目前的篩選條件沒有資料」，沒有錯誤 |
| 熱力圖 Pearson／Spearman 切換 | AppTest＋瀏覽器操作 | 數值與 `11_rq4_pearson.csv`、`12_rq4_spearman.csv` 一致（例：上傳量～下載量 0.73） |

合計 35 項自動測試全部通過。測試期間修正了一個錯誤：散佈圖 X 軸與 Y 軸選同一個屬性時程式會當掉，現在改成顯示提示訊息。

---

## 5. 截圖清單（`outputs/dashboard/`）

| 檔名 | 內容 |
|---|---|
| `01_overview_traffic_comparison.png` | 首頁：KPI＋① 流量比較 |
| `02_distribution.png` | ② 數值分布：直方圖、箱型圖、敘述統計表 |
| `03_upload_download.png` | ③ 上傳與下載 |
| `04_correlation_scatter.png` | ④ 散佈圖與相關係數 |
| `05_correlation_heatmap.png` | ④ 相關性熱力圖（Pearson） |
| `06_data_table.png` | ⑤ 資料表 |
| `07_filter_gemini_only.png` | 篩選示範：只顯示 Gemini |

---

## 6. 解讀注意事項（儀表板內也有標示）

- 流量大小**不代表** AI 模型的智慧程度或回答品質。
- 「連線持續時間」是網路連線從第一個到最後一個封包的時間，**不等於** AI 回應時間。
- 相關不代表因果。部分高相關是公式造成的，例如總傳輸量＝上傳量＋下載量。
- App 名稱是類別資料，不轉成數字計算相關係數。
- 資料授權為 CC BY-NC-ND 4.0，`data/cleaned.csv` 只供課堂分析，不要公開上傳。

## 7. 常見問題

| 問題 | 解決方式 |
|---|---|
| `streamlit: command not found` | 請使用 `.venv/bin/streamlit run app.py`，或先執行 `source .venv/bin/activate` |
| 連接埠 8501 已被占用 | 改用 `.venv/bin/streamlit run app.py --server.port 8502` |
| 畫面顯示「沒有資料」 | 左側篩選條件至少要各選一項 |
| 對數尺度時少了幾筆 | 對數軸無法顯示 0，值為 0 的資料會自動排除，圖下方的 n 會反映實際筆數 |

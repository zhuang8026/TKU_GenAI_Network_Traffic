# Phase 1 資料集驗證報告

- 驗證日期：2026-12-07
- 目標資料集：MIRAGE-GenAI-2025
- 執行環境：Google Colab（透過 Colab MCP 新增並執行所有程式碼）
- **判定：GO**

## 1. 資料來源

| 項目 | 結果 | 證據 |
|---|---|---|
| 正式下載來源 | Zenodo 紀錄 23158569，標題 MIRAGE-GenAI-2025，作者 Montieri, Nascita, Pescapè，2026-10-05 發布，開放存取 | https://zenodo.org/records/23158569（DOI 10.5281/zenodo.23158569） |
| 對應論文 | *From Prompts to Packets: A View from the Network on ChatGPT, Copilot, and Gemini*，Computer Networks, 2026, 112237 | Zenodo 紀錄的 `isDocumentedBy` 關聯；arXiv:2510.11269 |
| 研究機構 | 義大利拿坡里費德里科二世大學 Traffic Research Group | 論文、官方頁面 |
| 授權 | **CC BY-NC-ND 4.0**（非商業、須標示出處、禁止散布改作） | Zenodo API `license = cc-by-nc-nd-4.0` |
| 官方網站 | traffic.comics.unina.it 在 2026-12-07 從台灣、Google Colab、抓取工具都無法連線；改用同作者發布的 Zenodo 版本 | curl 回傳 connection refused |

## 2. 下載與完整性

| 項目 | 結果 |
|---|---|
| 檔案 | `MIRAGE-GenAI-2025.zip`，254,455,360 bytes（242.7 MB） |
| MD5 | `0e481e6f0faa989c74e44d890657e04b`，**與 Zenodo 公布值一致** |
| 內容 | 242 個 JSON 檔，解壓後約 1,071.5 MB |
| 結構 | `generic/`（一般資料集，6 個資料夾、233 檔）＋ `controlled/`（控制實驗，9 檔，含 WhatsApp、Telegram 對照） |

一般資料集各資料夾檔案數：Chatgpt_multi 40、Chatgpt_text 40、Copilot_multi 38、Copilot_text 38、Gemini_multi 38、Gemini_text 39。

## 3. 資料結構與分析單位

- 每個 JSON 檔 = 一次 App 使用紀錄（擷取）。
- 檔案內每個 key = 一條 **biflow**，key 格式為 `來源IP,來源Port,目的IP,目的Port,協定`（協定 6 = TCP、17 = UDP）。
- 每條 biflow 有三部分：
  - `packet_data`：每個封包的序列（時間戳、方向、封包大小、IAT、TCP flags 等）。
  - `flow_features`：封包大小與 IAT 的統計量（min、max、mean、std、skew、百分位數），分為雙向、上行、下行。
  - `flow_metadata`：標籤與整條 flow 的彙總數值（封包數、位元組數、持續時間，分為 BF 雙向／UF 上行／DF 下行）。
- 標籤來源為 netstat，依 Android 套件名稱標記。Gemini App 的套件名稱為 `com.google.android.googlequicksearchbox`。

**本專題分析單位：一般資料集中，由目標 App 本身產生的 biflow。** 一筆資料等於一條 biflow，不混入封包層級或檔案層級的資料。

## 4. 筆數與屬性

| 項目 | 數值 |
|---|---|
| 一般資料集全部 biflow | 12,529 |
| 其中由目標 App 產生（標籤與資料夾一致） | **6,585** |
| 其餘 | 5,944 筆為系統或背景流量（如 `/system/bin/netd`、Google Play 服務），另有 105 筆 App 標籤與資料夾不一致；兩者都不納入分析 |
| 擷取時間範圍（一般資料集檔名時間戳） | 2024-10-09 至 2025-01-07 |
| 裝置數 | 2 |

各 App × 活動的 biflow 數：

| App | 多模態（multi） | 文字（text） | 合計 |
|---|---:|---:|---:|
| ChatGPT | 1,337 | 997 | 2,334 |
| Copilot | 1,490 | 1,165 | 2,655 |
| Gemini | 310 | 1,286 | 1,596 |

**數值型屬性（19 個）：** BF/UF/DF 的 `num_packets`、`IP_packet_bytes`、`L4_payload_bytes`、`duration`（共 12 個）；UF/DF 的 `MSS`、`WS`（4 個，僅 TCP 有）；`pl_mean`、`pl_std`（封包大小平均與標準差）、`iat_mean`（平均封包間隔）。

**類別屬性：** App、活動（text／multi）、協定（TCP／UDP）、裝置、標籤方式（exact／most-common）。

## 5. 初步資料品質

| 檢查項目 | 結果 |
|---|---|
| 主要數值欄位缺失值 | 0（BF/UF/DF 的封包數、位元組數、持續時間） |
| MSS／WS 缺失 | 約 670 筆，對應 UDP（QUIC）flow，原因是 UDP 沒有 TCP 握手參數，屬於合理缺失 |
| `iat_mean` 缺失 | 35 筆，對應只有 1 個封包的 flow（無法計算間隔） |
| 重複資料 | 0 |
| 一致性 | BF = UF + DF（位元組數與封包數）100% 成立 |
| 偏態 | `BF_IP_packet_bytes` 偏態 30.17，平均數是中位數的 45 倍，屬於極度右偏（少數大流量 flow），後續需要用中位數、對數尺度呈現 |

## 6. 研究問題可行性（快速試算，非正式結果）

| RQ | 可行性 | 試算證據 |
|---|---|---|
| RQ1 流量差異 | ✅ | 每條 biflow 中位位元組數：ChatGPT 5,003、Copilot 12,986、Gemini 8,274 |
| RQ2 數值分布 | ✅ | 可計算完整敘述統計；資料極度右偏，適合直方圖（對數尺度）與箱型圖 |
| RQ3 上傳／下載 | ✅ | 有 UF／DF 欄位；下載佔總位元組比例：ChatGPT 96.4%、Copilot 80.8%、Gemini 93.5% |
| RQ4 相關性 | ✅ | 封包數與位元組數 Pearson 0.99，屬於定義上的必然相關；持續時間與 IAT 的 Spearman 為 0.89，但 Pearson 只有 0.32，表示關係呈單調但非線性 |

## 7. 需要注意的事項

1. **授權**：CC BY-NC-ND 4.0 禁止散布改作。清理後的 CSV 只供本機分析與繳交作業使用，不應公開上傳；報告與簡報須引用原論文與 Zenodo DOI。
2. **與論文 Table 1 的數字差異（Phase 2 已解決）**：論文 Table 1 的 biflow 欄位沒有單位，數字就是筆數（例如 ChatGPT Text = 670 筆），先前誤讀為「670K」。以「目標 App＋exact 標籤＋payload > 0」篩選後，本研究 6 組筆數與論文逐格完全相同，合計 4,062 筆。詳見 `preprocessing_log.md`。
3. **Gemini 多模態樣本較少**（310 筆），分組比較時要說明樣本數差異，並以中位數為主。
4. **持續時間不等於 AI 回應時間**：`duration` 是網路流從第一個到最後一個封包的時間，包含連線保持，不能解讀為模型回應速度。
5. **原始資料存放位置**：原始 zip 已保存於本機 `data/raw/MIRAGE-GenAI-2025.zip`（2026-12-07 從 Zenodo 下載，254,455,360 bytes，MD5 `0e481e6f0faa989c74e44d890657e04b` 與 Zenodo 一致，內含 242 個 JSON）。Colab 的 `/content/data/raw` 只是暫存副本。

## 參考來源

- Zenodo 資料集：https://zenodo.org/records/23158569
- 論文：https://arxiv.org/abs/2510.11269
- 期刊 DOI：https://doi.org/10.1016/j.comnet.2026.112237
- 官方頁面存檔：https://web.archive.org/web/20260423000700/https://traffic.comics.unina.it/mirage/mirage-genai-2025.html

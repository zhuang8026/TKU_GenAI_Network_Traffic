# 資料前處理紀錄

- 執行日期：2026-12-07
- 執行環境：Google Colab（Python 3.13、pandas 2.2.3、numpy 2.4.6），所有程式碼透過 Colab MCP 新增並執行
- 輸入：`data/raw/MIRAGE-GenAI-2025.zip`（MD5 `0e481e6f0faa989c74e44d890657e04b`，原始檔保留不修改）
- 輸出：`data/cleaned.csv`（MD5 `b897b72288ef4af3839ccea4604052e3`）

## 1. 處理流程與筆數變化

| 步驟 | 處理內容 | 處理後筆數 | 減少 | 原因 |
|---|---|---:|---:|---|
| 0 | 讀取 `generic/` 資料夾 233 個 JSON，每條 biflow 攤平成一列 | 12,529 | — | 巢狀 JSON 轉為表格 |
| 1 | 只保留 `BF_label` 等於該資料夾 App 套件名稱的 biflow | 6,585 | 5,944 | 其餘是 Android 系統（如 `/system/bin/netd`）、Google Play 服務等背景流量，或是標籤屬於別的 App（105 筆，例如 ChatGPT 資料夾中的 Google 搜尋 App 流量），不是要研究的 AI App |
| 2 | 只保留 `BF_labeling_type = exact` | 4,129 | 2,456 | `most-common` 是在無法精確對應時以多數決推定的標籤，可靠度較低 |
| 3 | 只保留 `BF_L4_payload_bytes > 0` | **4,062** | 67 | 沒有任何應用層資料的 flow（只有 TCP 握手或 ACK），不代表 App 的資料傳輸 |

**驗證**：步驟 3 的結果與原始論文 Table 1 的 biflow 數逐格完全相同：

| App | Text（本研究／論文） | Multimodal（本研究／論文） |
|---|---|---|
| ChatGPT | 670／670 | 716／716 |
| Copilot | 911／911 | 1,004／1,004 |
| Gemini | 532／532 | 229／229 |
| 合計 | 2,113／2,113 | 1,949／1,949 |

這證明本研究的篩選方式與原研究團隊一致，結果可以和已發表論文對照。

> 備註：論文 Table 1 的封包數與流量（MB）略高於本研究同一批 flow 的加總（例如 ChatGPT Text：論文 1,573 MB，本研究 1,485 MB）。下載比例則非常接近（ChatGPT Text 皆為封包 69%、位元組 97%）。差異可能來自論文的統計範圍（例如計入篩選前的 flow），論文未說明細節，本研究以實際檔案計算的數字為準。

## 2. 欄位處理

| 處理 | 說明 |
|---|---|
| 欄位重新命名 | 原始欄位（如 `BF_IP_packet_bytes`）改為容易理解的名稱（如 `bytes_total`），對照表見 `data_dictionary.md` |
| 類別值整理 | App：Chatgpt→ChatGPT；活動：text→Text、multi→Multimodal；協定代碼 6→TCP、17→UDP |
| 匿名化 | 手機 MAC 位址改為 Device_A／Device_B |
| 排除欄位 | 識別碼、常數欄位、重複資訊欄位、TCP 握手參數、逐封包序列，原因見 `data_dictionary.md` 第 5 節 |
| 衍生欄位 | `up_bytes_ratio`（上傳比例，用於 RQ3）、`throughput_kbps`（平均速率，用於 RQ4）、`capture_time`（由檔名時間戳轉換） |
| 不新增的欄位 | 平均封包大小不另外計算，因為原始 `pl_mean` 已驗證 100% 等於 bytes_total ÷ packets_total |

## 3. 資料品質檢查結果

| 檢查 | 結果 | 處理方式 |
|---|---|---|
| 缺失值 | `iat_mean_s` 7 筆、`throughput_kbps` 7 筆，都是只有 1 個封包、持續時間為 0 的 flow | **保留**。這些 flow 確實存在，只是無法計算間隔與速率；分析時會自動略過 |
| 重複值 | 以 (擷取檔, 5-tuple) 判斷：0 筆重複；所有欄位數值完全相同的列有 1 對（Gemini 的兩條單封包 UDP flow，來源 Port 不同） | **保留**。它們是不同的連線，只是數值剛好相同 |
| 一致性 | bytes_up ＋ bytes_down ＝ bytes_total、packets_up ＋ packets_down ＝ packets_total：100% 成立 | 無需處理 |
| 單位 | 位元組（bytes）、封包數（個）、時間（秒）；衍生速率為 kbps | 已記錄於資料字典 |
| 極端值（IQR 法） | 例如 bytes_total 有 725 筆超出 Q3 ＋ 1.5×IQR；最大單一 flow 約 217 MB | **全部保留**。大型 flow 是圖片下載、長時間串流等真實現象，具有研究價值。後續以中位數、對數尺度呈現，避免被少數極端值主導 |
| 偏態 | bytes_total 平均 591,739 bytes、中位數 9,569 bytes，極度右偏 | 分組比較以中位數為主；直方圖使用對數尺度 |

## 4. 分析資料不包含的部分

- **控制實驗資料集**（`controlled/`，9 個檔案）：實驗設計不同（固定 prompt，含 WhatsApp、Telegram 對照），不與一般資料集混用，本研究不納入。
- **逐封包資料**：分析單位是 biflow，不混入封包層級資料。

## 5. 可重現性

1. 從 Zenodo 下載 zip 並比對 MD5。
2. 依序執行 Colab 筆記本中 Phase 1-8 至 Phase 2-4 的儲存格。
3. 產生的 `cleaned.csv` MD5 應為 `b897b72288ef4af3839ccea4604052e3`。

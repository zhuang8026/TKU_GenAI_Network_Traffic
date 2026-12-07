# 資料字典（Data Dictionary）

- 檔案：`data/cleaned.csv`（UTF-8 with BOM，可直接用 Excel 開啟）
- 筆數：**4,062**（一筆 = 一條 biflow）
- 欄位：**19**（類別／識別 6、數值 12、時間 1）
- MD5：`b897b72288ef4af3839ccea4604052e3`
- 來源：MIRAGE-GenAI-2025（Zenodo 23158569）一般資料集；授權 CC BY-NC-ND 4.0，僅供課堂分析，不公開散布

> **Biflow（雙向網路流）**：同一組「協定、來源 IP、來源 Port、目的 IP、目的 Port」（5-tuple）的所有封包，不分方向合成一筆紀錄。
> **上行（up）**＝手機 → 伺服器；**下行（down）**＝伺服器 → 手機。

## 1. 類別與識別欄位

| 欄位 | 中文名稱 | 型態 | 可能值 | 原始來源 | 用途 |
|---|---|---|---|---|---|
| `capture_id` | 擷取編號 | 文字 | 233 種（擷取開始的 Unix 時間戳） | JSON 檔名 | 追溯原始檔案，**不做統計分析** |
| `app` | AI 應用程式 | 類別 | ChatGPT／Copilot／Gemini | 資料夾名稱＋`BF_label` | RQ1～RQ4 分組 |
| `activity` | 使用情境 | 類別 | Text（文字生成）／Multimodal（圖片等多模態生成） | 資料夾名稱 | 分組、Dashboard 篩選 |
| `protocol` | 傳輸層協定 | 類別 | TCP／UDP | biflow key 第 5 欄（6=TCP、17=UDP） | 補充說明（Gemini 使用 QUIC/UDP） |
| `device` | 實驗手機 | 類別 | Device_A／Device_B | `BF_device`（MAC 位址已匿名化為代號） | 補充說明 |
| `app_version` | App 版本代碼 | 文字 | 7 種 | `BF_label_version_code` | 追溯用，不做統計分析 |

## 2. 數值欄位

範圍欄位為清理後資料的實際值（最小值／中位數／最大值）。

| 欄位 | 中文名稱 | 單位 | 原始來源 | 最小／中位數／最大 | 說明 | 主要用於 |
|---|---|---|---|---|---|---|
| `bytes_total` | 總傳輸量 | bytes | `BF_IP_packet_bytes` | 128／9,569／217,209,686 | 雙向所有 IP 封包大小總和 | RQ1、RQ2、RQ4 |
| `bytes_up` | 上傳量 | bytes | `UF_IP_packet_bytes` | 0／4,787／3,078,771 | 上行封包大小總和 | RQ3 |
| `bytes_down` | 下載量 | bytes | `DF_IP_packet_bytes` | 0／6,067.5／215,251,113 | 下行封包大小總和 | RQ3 |
| `packets_total` | 總封包數 | 個 | `BF_num_packets` | 1／28／183,754 | 雙向封包數 | RQ1、RQ4 |
| `packets_up` | 上傳封包數 | 個 | `UF_num_packets` | 0／15／34,967 | 上行封包數 | RQ3 |
| `packets_down` | 下載封包數 | 個 | `DF_num_packets` | 0／13／148,787 | 下行封包數 | RQ3 |
| `duration_s` | 連線持續時間 | 秒 | `BF_duration` | 0／8.66／1,143.37 | 第一個到最後一個封包的時間差。**不等於 AI 回應時間**，包含連線保持的閒置時間 | RQ1、RQ4 |
| `avg_pkt_size` | 平均封包大小 | bytes | `flow_features.packet_length.biflow.mean` | 52／360.2／1,480 | ＝ bytes_total ÷ packets_total（已驗證 100% 相等） | RQ2、RQ4 |
| `pkt_size_std` | 封包大小標準差 | bytes | `flow_features.packet_length.biflow.std` | 0／490.9／709.2 | 同一條 flow 內封包大小的變化程度 | RQ2 |
| `iat_mean_s` | 平均封包間隔 | 秒 | `flow_features.iat.biflow.mean` | 0／0.099／60.01 | 相鄰封包的平均時間間隔；7 筆單封包 flow 無法計算（缺失） | RQ4 |
| `up_bytes_ratio` | 上傳比例 | 0～1 | **衍生**：bytes_up ÷ bytes_total | 0／0.45／1 | 越接近 0 表示越以下載為主 | RQ3 |
| `throughput_kbps` | 平均傳輸速率 | kbps | **衍生**：bytes_total × 8 ÷ duration_s ÷ 1000 | 0.017／44.5／20,898 | 整條 flow 的平均速率；duration = 0 的 7 筆無法計算（缺失） | RQ4 |

## 3. 時間欄位

| 欄位 | 中文名稱 | 型態 | 說明 |
|---|---|---|---|
| `capture_time` | 擷取開始時間 | 日期時間（UTC） | 由 `capture_id` 轉換；範圍 2024-10-09 至 2025-01-07 |

## 4. 必然相關（解讀相關性時要注意）

以下欄位之間由公式決定，相關性高是**數學上的必然**，不是研究發現：

- `bytes_total` ＝ `bytes_up` ＋ `bytes_down`
- `packets_total` ＝ `packets_up` ＋ `packets_down`
- `avg_pkt_size` ＝ `bytes_total` ÷ `packets_total`
- `up_bytes_ratio` ＝ `bytes_up` ÷ `bytes_total`
- `throughput_kbps` ＝ `bytes_total` ÷ `duration_s`（再換算單位）

## 5. 未納入的原始欄位與原因

| 原始欄位 | 不納入原因 |
|---|---|
| biflow key（IP、Port） | 識別碼，沒有統計意義；只保留其中的協定 |
| `BF_label`、`BF_sublabel`、`BF_label_source` | 篩選後已由 `app` 表示；`label_source` 全部是 netstat（常數） |
| `BF_label_version_name` | 全部為空值 `[]` |
| `BF_labeling_type` | 篩選後全部是 exact（常數） |
| `*_L4_payload_bytes` | 與 IP 位元組數高度重複（只差封包標頭）；論文以 IP 封包量為主，保留一種即可 |
| `UF_duration`、`DF_duration` | 與 `duration_s` 幾乎相同，對研究問題沒有額外資訊 |
| `UF_MSS`、`DF_MSS`、`UF_WS`、`DF_WS` | TCP 握手參數，與流量大小無直接關係；UDP flow 沒有此值 |
| `packet_data`（逐封包序列） | 屬於封包層級資料，與 biflow 分析單位不同，不混用 |

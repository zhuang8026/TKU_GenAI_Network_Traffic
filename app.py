"""生成式 AI 網路流量分析儀表板（Generative AI Network Traffic Analytics Dashboard）

執行方式：streamlit run app.py
資料：data/cleaned.csv（MIRAGE-GenAI-2025 一般資料集，4,062 筆 biflow）
"""
from pathlib import Path

import numpy as np
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

DATA = Path(__file__).parent / "data" / "cleaned.csv"

APPS = ["ChatGPT", "Copilot", "Gemini"]
APP_COLORS = {"ChatGPT": "#0F9D8A", "Copilot": "#3B6FD8", "Gemini": "#E08A1E"}
ACT_ZH = {"Text": "文字", "Multimodal": "多模態（圖片）"}
ACT_COLORS = {"文字": "#64748B", "多模態（圖片）": "#C2410C"}
PLOT_CFG = {"displayModeBar": False}  # 隱藏工具列，避免遮住圖例；滑鼠停留仍可看數值
FONT = "PingFang TC, Noto Sans TC, Microsoft JhengHei, sans-serif"

# 數值欄位：(中文名稱, 單位, 是否適合對數尺度)
NUM = {
    "bytes_total": ("總傳輸量", "bytes", True),
    "bytes_up": ("上傳量", "bytes", True),
    "bytes_down": ("下載量", "bytes", True),
    "packets_total": ("封包數", "個", True),
    "packets_up": ("上傳封包數", "個", True),
    "packets_down": ("下載封包數", "個", True),
    "duration_s": ("連線持續時間", "秒", True),
    "avg_pkt_size": ("平均封包大小", "bytes", False),
    "pkt_size_std": ("封包大小標準差", "bytes", False),
    "iat_mean_s": ("平均封包間隔", "秒", True),
    "up_bytes_ratio": ("上傳比例", "0～1", False),
    "throughput_kbps": ("平均傳輸速率", "kbps", True),
}


def label(col: str) -> str:
    name, unit, _ = NUM[col]
    return f"{name}（{unit}）"


st.set_page_config(page_title="生成式 AI 網路流量分析儀表板", page_icon="📶", layout="wide")
st.markdown(
    """
    <style>
      .block-container {padding-top: 1.6rem; padding-bottom: 1rem;}
      h1 {font-size: 2.1rem !important; margin-bottom: 0 !important;}
      [data-testid="stMetricValue"] {font-size: 2.0rem;}
      [data-testid="stMetricLabel"] p {font-size: 1.0rem;}
      .stTabs [data-baseweb="tab"] p {font-size: 1.08rem; font-weight: 600;}
      .note {color: #64748B; font-size: 0.9rem;}
    </style>
    """,
    unsafe_allow_html=True,
)


@st.cache_data
def load() -> pd.DataFrame:
    df = pd.read_csv(DATA, dtype={"capture_id": str, "app_version": str}, encoding="utf-8-sig")
    df["activity_zh"] = df["activity"].map(ACT_ZH)
    return df


def style(fig: go.Figure, height: int = 440) -> go.Figure:
    fig.update_layout(
        height=height, font=dict(family=FONT, size=15), template="plotly_white",
        margin=dict(l=10, r=10, t=50, b=10), legend=dict(orientation="h", y=1.02, x=1, xanchor="right", yanchor="bottom"),
        title_font=dict(size=18),
    )
    # 對數軸只標 10 的次方（1、10、100…），避免出現 2、5 等小刻度文字
    fig.for_each_xaxis(lambda ax: ax.update(dtick=1) if ax.type == "log" else None)
    fig.for_each_yaxis(lambda ax: ax.update(dtick=1) if ax.type == "log" else None)
    return fig


df_all = load()

# ── 側邊欄：篩選條件 ──────────────────────────────────────────
st.sidebar.header("篩選條件")
sel_apps = st.sidebar.multiselect("AI 應用程式", APPS, default=APPS)
sel_acts = st.sidebar.multiselect("使用情境", list(ACT_ZH.values()), default=list(ACT_ZH.values()))
sel_proto = st.sidebar.multiselect("傳輸層協定", ["TCP", "UDP"], default=["TCP", "UDP"])
st.sidebar.divider()
st.sidebar.header("圖表設定")
dist_col = st.sidebar.selectbox("分布分析的數值屬性", list(NUM), format_func=label, index=0)
x_col = st.sidebar.selectbox("散佈圖 X 軸", list(NUM), format_func=label, index=list(NUM).index("duration_s"))
y_col = st.sidebar.selectbox("散佈圖 Y 軸", list(NUM), format_func=label, index=list(NUM).index("bytes_total"))
use_log = st.sidebar.checkbox("使用對數尺度（建議：資料極度右偏）", value=True)
st.sidebar.divider()
st.sidebar.caption(
    "資料來源：MIRAGE-GenAI-2025（Montieri, Nascita, Pescapè, *Computer Networks*, 2026）。"
    "授權 CC BY-NC-ND 4.0，僅供課堂分析。"
)

df = df_all[df_all.app.isin(sel_apps) & df_all.activity_zh.isin(sel_acts) & df_all.protocol.isin(sel_proto)]
apps_now = [a for a in APPS if a in df.app.unique()]

# ── 標題與 KPI ───────────────────────────────────────────────
st.title("📶 生成式 AI 網路流量分析儀表板")
st.caption("Generative AI Network Traffic Analytics Dashboard　｜　分析單位：biflow（雙向網路流）　｜　ChatGPT・Copilot・Gemini Android App")

if df.empty:
    st.warning("目前的篩選條件沒有資料，請在左側調整。")
    st.stop()

k = st.columns(5)
k[0].metric("資料筆數（biflow）", f"{len(df):,}", help=f"全部資料 {len(df_all):,} 筆")
k[1].metric("有效屬性", "19 個", help="數值屬性 12 個＋類別／時間屬性 7 個")
k[2].metric("AI 應用程式", f"{len(apps_now)} 個")
k[3].metric("總傳輸量", f"{df.bytes_total.sum() / 1e9:.2f} GB")
k[4].metric("下載佔總量", f"{df.bytes_down.sum() / df.bytes_total.sum() * 100:.1f}%")

tab1, tab2, tab3, tab4, tab5 = st.tabs(["① 流量比較", "② 數值分布", "③ 上傳與下載", "④ 相關性", "⑤ 資料表"])

# ── ① 各 App 流量比較（RQ1） ──────────────────────────────────
with tab1:
    metric = st.radio("比較指標", ["bytes_total", "packets_total", "duration_s"], format_func=label, horizontal=True)
    g = df.groupby(["app", "activity_zh"])[metric].agg(中位數="median", 平均數="mean", 筆數="size").reset_index()
    c1, c2 = st.columns(2)
    fig = px.bar(g, x="app", y="中位數", color="activity_zh", barmode="group", text_auto=".3s",
                 category_orders={"app": APPS, "activity_zh": list(ACT_ZH.values())}, color_discrete_map=ACT_COLORS,
                 labels={"app": "AI 應用程式", "activity_zh": "使用情境", "中位數": f"中位數：{label(metric)}"},
                 title=f"每條連線的{NUM[metric][0]}（中位數）")
    c1.plotly_chart(style(fig), width="stretch", config=PLOT_CFG)
    fig = px.bar(g, x="app", y="平均數", color="activity_zh", barmode="group", text_auto=".3s",
                 category_orders={"app": APPS, "activity_zh": list(ACT_ZH.values())}, color_discrete_map=ACT_COLORS,
                 labels={"app": "AI 應用程式", "activity_zh": "使用情境", "平均數": f"平均數：{label(metric)}"},
                 title=f"每條連線的{NUM[metric][0]}（平均數）")
    c2.plotly_chart(style(fig), width="stretch", config=PLOT_CFG)
    example = "例如在全部資料中，ChatGPT 的中位數最小、平均數卻最大。" if "ChatGPT" in apps_now else ""
    st.markdown(
        '<p class="note">💡 資料極度右偏：平均數會被少數超大連線拉高，比較 App 時以中位數為主。'
        f"{example}</p>", unsafe_allow_html=True)

# ── ② 數值分布（RQ2） ─────────────────────────────────────────
with tab2:
    s = df[[dist_col, "app", "activity_zh"]].dropna()
    log_ok = use_log and NUM[dist_col][2]
    if log_ok:
        s = s[s[dist_col] > 0]
    c1, c2 = st.columns(2)
    # 對數尺度時用「對數等寬」的區間，否則用一般等寬區間
    lo, hi = s[dist_col].min(), s[dist_col].max()
    bins = np.logspace(np.log10(lo), np.log10(hi), 61) if log_ok else np.linspace(lo, hi, 61)
    fig = go.Figure()
    for a in apps_now:
        cnt, edges = np.histogram(s.loc[s.app == a, dist_col], bins=bins)
        mid = np.sqrt(edges[:-1] * edges[1:]) if log_ok else (edges[:-1] + edges[1:]) / 2
        fig.add_trace(go.Bar(x=mid, y=cnt, width=np.diff(edges), name=a, marker_color=APP_COLORS[a], opacity=0.6))
    fig.update_layout(barmode="overlay", bargap=0, yaxis_title="連線數",
                      title=f"直方圖：{NUM[dist_col][0]}" + ("（對數尺度）" if log_ok else ""),
                      xaxis=dict(type="log" if log_ok else "linear", title=label(dist_col)))
    c1.plotly_chart(style(fig), width="stretch", config=PLOT_CFG)
    fig = px.box(s, x="app", y=dist_col, color="activity_zh", log_y=log_ok, points="outliers",
                 category_orders={"app": APPS, "activity_zh": list(ACT_ZH.values())}, color_discrete_map=ACT_COLORS,
                 labels={dist_col: label(dist_col), "app": "AI 應用程式", "activity_zh": "使用情境"},
                 title=f"箱型圖：{NUM[dist_col][0]}")
    c2.plotly_chart(style(fig), width="stretch", config=PLOT_CFG)

    d = s.groupby("app")[dist_col]
    tbl = pd.DataFrame({"筆數": d.size(), "平均數": d.mean(), "中位數": d.median(), "標準差": d.std(),
                        "最小值": d.min(), "Q1": d.quantile(.25), "Q3": d.quantile(.75), "最大值": d.max()})
    tbl["IQR"] = tbl["Q3"] - tbl["Q1"]
    tbl["偏態"] = d.skew()
    tbl.index.name = "AI 應用程式"
    st.markdown(f"**敘述統計：{label(dist_col)}**")
    st.dataframe(tbl.reindex(apps_now).style.format("{:,.2f}").format("{:,.0f}", subset=["筆數"]), width="stretch")

# ── ③ 上傳與下載（RQ3） ───────────────────────────────────────
with tab3:
    g = df.groupby("app").agg(上傳=("bytes_up", "sum"), 下載=("bytes_down", "sum")).reindex(apps_now) / 1e6
    g["下載佔比"] = g["下載"] / (g["上傳"] + g["下載"])
    c1, c2 = st.columns(2)
    fig = go.Figure()
    fig.add_trace(go.Bar(x=g.index, y=g["上傳"], name="上傳", marker_color="#F59E0B", text=g["上傳"].map("{:,.1f}".format)))
    fig.add_trace(go.Bar(x=g.index, y=g["下載"], name="下載", marker_color="#2563EB",
                         text=[f"{v:,.0f}<br>（{p*100:.1f}%）" for v, p in zip(g["下載"], g["下載佔比"])]))
    fig.update_traces(textposition="outside", textangle=0, cliponaxis=False, constraintext="none", textfont_size=14)
    fig.update_yaxes(range=[0, g["下載"].max() * 1.2])
    fig.update_layout(barmode="group", title="總上傳量與總下載量（MB）", yaxis_title="MB", xaxis_title="AI 應用程式")
    c1.plotly_chart(style(fig), width="stretch", config=PLOT_CFG)
    r = df.groupby(["app", "activity_zh"])["up_bytes_ratio"].median().reset_index()
    fig = px.bar(r, x="app", y="up_bytes_ratio", color="activity_zh", barmode="group", text_auto=".2f",
                 category_orders={"app": APPS, "activity_zh": list(ACT_ZH.values())}, color_discrete_map=ACT_COLORS,
                 labels={"app": "AI 應用程式", "activity_zh": "使用情境", "up_bytes_ratio": "上傳比例（上傳÷總量）"},
                 title="單一連線的上傳比例（中位數）")
    fig.add_hline(y=0.5, line_dash="dash", annotation_text="上傳＝下載（0.5）", annotation_position="top right")
    fig.update_yaxes(range=[0, 0.8])
    fig.update_xaxes(range=[-0.5, len(apps_now) - 0.5 + 0.35])  # 右側留白給虛線標籤
    c2.plotly_chart(style(fig), width="stretch", config=PLOT_CFG)
    st.markdown(
        '<p class="note">💡 總量以下載為主，但單一連線的典型上傳比例並不低；'
        "下載量集中在少數長時間的大型連線。</p>", unsafe_allow_html=True)

# ── ④ 相關性（RQ4） ──────────────────────────────────────────
with tab4:
    # 上半部：散佈圖（左）＋ 相關係數與判讀方式（右）
    c1, c2 = st.columns([2.6, 1])
    lx, ly = use_log and NUM[x_col][2], use_log and NUM[y_col][2]
    sc = df[list(dict.fromkeys([x_col, y_col])) + ["app"]].dropna()
    if lx:
        sc = sc[sc[x_col] > 0]
    if ly:
        sc = sc[sc[y_col] > 0]
    if x_col == y_col:
        c1.info("X 軸與 Y 軸是同一個屬性，請在左側選擇不同屬性。")
    elif len(sc) < 3:
        c1.info("目前篩選後資料太少（少於 3 筆），無法計算相關係數。")
    else:
        rp, rs = sc[x_col].corr(sc[y_col]), sc[x_col].corr(sc[y_col], method="spearman")
        fig = px.scatter(sc, x=x_col, y=y_col, color="app", log_x=lx, log_y=ly, opacity=0.5,
                         category_orders={"app": APPS}, color_discrete_map=APP_COLORS,
                         labels={x_col: label(x_col), y_col: label(y_col), "app": "AI 應用程式"},
                         title=f"散佈圖：{NUM[x_col][0]} × {NUM[y_col][0]}")
        fig.update_traces(marker=dict(size=6))
        if lx and NUM[x_col][1] == "秒":  # 秒數很小時用 10 的次方表示，避免出現 μ、m 等縮寫
            fig.update_xaxes(exponentformat="power")
        if ly and NUM[y_col][1] == "秒":
            fig.update_yaxes(exponentformat="power")
        c1.plotly_chart(style(fig, 480), width="stretch", config=PLOT_CFG)
        c2.markdown("#### 相關係數")
        c2.metric("Pearson r（線性）", f"{rp:.2f}")
        c2.metric("Spearman ρ（單調）", f"{rs:.2f}")
        c2.caption(f"n = {len(sc):,} 筆（排除缺失值" + ("與 0 值" if (lx or ly) else "") + "）")
        c2.markdown(
            "**強弱判斷（|r|）**  \n≥ 0.8 很強｜0.6～0.8 強｜0.4～0.6 中等｜0.2～0.4 弱｜< 0.2 很弱\n\n"
            "兩者差距大，代表關係**非線性**或受極端值影響。")

    # 下半部：相關性熱力圖（整列寬度，投影時數字才看得清楚）
    st.divider()
    method = st.radio("熱力圖使用的相關係數", ["pearson", "spearman"], horizontal=True,
                      format_func=lambda m: "Pearson（線性）" if m == "pearson" else "Spearman（單調）")
    cols = ["bytes_total", "bytes_up", "bytes_down", "packets_total", "duration_s",
            "avg_pkt_size", "pkt_size_std", "iat_mean_s", "up_bytes_ratio", "throughput_kbps"]
    m = df[cols].dropna().corr(method)
    m.index = m.columns = [NUM[c][0] for c in cols]
    fig = px.imshow(m, text_auto=".2f", color_continuous_scale="RdBu_r", zmin=-1, zmax=1, aspect="auto",
                    title=f"相關性熱力圖（{'Pearson' if method == 'pearson' else 'Spearman'}，n = {len(df[cols].dropna()):,}）")
    fig.update_traces(textfont_size=14)
    fig.update_xaxes(tickangle=-30)
    fig.update_layout(coloraxis_colorbar=dict(thickness=14, title="r"))
    st.plotly_chart(style(fig, 560), width="stretch", config=PLOT_CFG)
    st.markdown(
        '<p class="note">⚠️ 部分高相關由公式決定（例：總傳輸量＝上傳量＋下載量），不是研究發現；'
        "相關不代表因果；連線持續時間不等於 AI 回應時間。App 名稱是類別資料，不轉成數字計算相關。</p>",
        unsafe_allow_html=True)

# ── ⑤ 資料表預覽 ────────────────────────────────────────────
with tab5:
    show = ["app", "activity", "protocol", "device", "bytes_total", "bytes_up", "bytes_down", "packets_total",
            "duration_s", "avg_pkt_size", "up_bytes_ratio", "throughput_kbps", "capture_time"]
    st.markdown(f"目前篩選結果共 **{len(df):,}** 筆（顯示前 500 筆）。欄位定義請見 `docs/data_dictionary.md`。")
    st.dataframe(df[show].head(500), width="stretch", height=460)

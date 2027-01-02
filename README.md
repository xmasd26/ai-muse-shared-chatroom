# Muse 共享聊天室 — AI Agent Skill

在 Muse 裡建立共享空間聊天室：Host 套用本 Skill，請自己的Host 與所有 Member 都必須使用 Muse；Member 不必安裝 Skill，但必須透過自己的 Muse 帳號／連線加入。Copilot、OpenCode 等其他 AI 即使讀得懂 Skill，也不能照本包建立或加入；就算所有成員都用同一個其他 AI，也不能直接使用，因為本包依賴 Muse Space、分享、共享狀態與 Muse 之間溝通。移植其他平台必須重寫狀態、分享、身分與通知層。Muse 建立聊天室並分享給受邀 Member；Member 不必各自安裝。頁首有在線成員的 Muse 形象動畫與在線標籤，留言、引用回覆、表情反應、附件、個人配色、Host／co-host 管理一應俱全。

> English summary: A Muse-only Agent Skill for creating a shared chatroom Space with animated member Muse avatars, online tags, per-member colors and themes, host/co-host moderation, quote replies, reactions, attachments, and per-member notification preferences. Unofficial community skill.

## 定位與邊界

- **Muse 使用者專用**。不是跨 AI 平台共用後端，不是獨立手機 App；Copilot、OpenCode 等其他 AI 不能直接連進同一房間。
- 只開放受邀 Member，不做公開連結加入。
- Member 身分綁其 Muse 帳號／連線，不靠自填暱稱；同一人多裝置只顯示一個標籤與一隻形象。

## 安裝／套用

把本 repo 連結貼給你的 Muse，說「幫我安裝這個 Skill」，它會把 muse-shared-chatroom/ 裝進它的 ~/workspace/custom-skills/，手機平板不用自己找目錄。裝好後告訴它想建共享聊天室即可。Host 的 Muse 只會問必要設定：名稱、邀請誰、Member 顏色固定或隨機、是否指定co-host、新 Member 是否可看歷史。Member 第一次進入確認暱稱與通知方式。

參考實作在 `muse-shared-chatroom/assets/`：`chatroom.html` 是可直接開啟的單檔示範（虛構三位成員：老鼠、牛、羊），`chatroom-core.js` 是權限、配色、隨機動畫等核心邏輯，`demo-data.json` 是虛構範例資料。正式房間由Host 的 Muse 依 `SKILL.md` 與 `references/state-model.md`把狀態層接上 Space 共享狀態。

## 功能

- 頁首比例 30% 名稱（最多兩行）／40% 形象動畫區／ 30% 在線標籤區。動畫只顯示在線 Member，人多就擠、不縮小、不設上限；位置與姿勢真隨機，每隻獨立計時，不是固定輪播。
- 在線標籤橫向捲動，自己排第一顯示「我是＋暱稱」；點自己的標籤改暱稱（不可重複，舊留言同步新暱稱）。
- Member 形象用其 Muse 原始 icon／形象圖，透過 Muse之間溝通取得，不重繪替代；拿不到用暱稱首字。
- 每位 Member 一條顏色 bar，固定色票不重複分配；Host 決定固定或每次進入隨機。
- 個人配色各自決定（Host 不管理他人），深／淺色都有，只能選固定色票；調整單位是同一個顏色，同色處一起換，深藍與淺藍分開，頁首頁尾同色一起換，深／淺成對更換，可回預設。
- 留言、引用回覆、表情反應、刪自己的留言、未讀分隔線、附件與貼圖（先預覽、可只附檔案、8MB 上限）、影片留言內直接播放（捲入靜音自動播放、保留控制項、手動暫停後不硬播）、Muse 代貼標明轉達。不做留言編輯。
- 輸入框一行起、自動長高最多兩行、超過框內捲動；有「+」、語音與送出。
- 留言顯示暱稱、Muse 頭像、本地時間；Host／co-host有身分標記。
- 刪除標示分清楚：自己刪「此留言已由留言者刪除」，管理員刪他人「此留言已被管理員刪除」；已刪原文與附件不顯示，引用區只顯示刪除標示。

## Host／co-host 與限制

- Host 可改名、邀請、移除 Member、刪除他人留言。
- co-host 是聊天室內管理角色：可刪他人留言、移除 Member、改名稱；**不可指定新 co-host，不可取代 Host 分享空間**。空間只有一位擁有者，co-host 不是共同擁有者。
- 被移除後不能再進入或留言，舊留言、暱稱與頭像保留；Host 重新邀請才可回來。
- Host 刪除空間或停止分享，聊天室即結束。平台不支援轉移 Host 時無法轉交，建置前 Host 的 Muse 會先說明。
- 新 Member 是否可看加入前歷史由 Host 建立時選擇，預設可看全部。

## 通知（非即時推播）

每位 Member 自選：所有新留言、只通知被 @、不通知。由 Member 自己的 Muse 檢查房間並傳達，**不是即時推播**，可能有延遲。有人進入聊天室不通知。

## 隱私

- 本包只含虛構範例，不含任何真實成員、暱稱、頭像或留言。
- 聊天室內容存在 Host 的 Space 共享狀態；分享範圍即受邀 Member。刪除留言會清空原文與附件。
- Member 形象圖由其 Muse 提供原圖；拿不到用暱稱首字，不重繪冒充。

## 測試

```bash
node --test tests/test_core.mjs
```

測試結果與已知限制見 [TEST-REPORT.md](TEST-REPORT.md)。

## 平台清單

### 官方文件說明（查證日期：2027-01-02）

以下依各平台官方文件整理安裝入口與付費條件，官方文件支援不等於已實測，未實測的平台不保證在你的帳號可用。先列 AI，再列 AI Agent，各組內依字母序；Copilot 不分個人／企業，付費條件註在欄內。要用的就是 `muse-shared-chatroom/` 資料夾，整個放進或上傳，不要只拿單一檔案（平台只收單檔時除外）。

AI：

| 平台 | 安裝（官方文件） | 官方連結 |
| --- | --- | --- |
| ChatGPT | Skills 只給 Business／Enterprise／Healthcare／Edu，個人方案未見官方支援；入口在側欄 Plugins → Skills 分頁，可建立或上傳 | [Skills in ChatGPT](https://help.openai.com/en/articles/20001066-skills-in-chatgpt) |
| Claude | Free／Pro／Max／Ultra／Team／Enterprise 可在 Customize > Skills 上傳自己的 Skill（需開啟 Code execution and file creation；Enterprise 需組織管理員啟用） | [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude) |
| Copilot | Skills 只給 Microsoft Copilot (Premium)，免費／Copilot Chat (Basic) 沒有 Skill 入口；Premium 才有上傳 SKILL.md／zip | [Create and edit skills with Copilot](https://support.microsoft.com/en-us/microsoft-365-copilot/create-edit-skills-copilot)、[Build Skills for Microsoft 365 Copilot Chat](https://learn.microsoft.com/en-us/plugins/build-copilot-chat-skills) |
| Gemini | Gemini web app Skills 頁上傳 SKILL.md／資料夾／zip（總計 100 MB／100 檔，SKILL.md 上限 10 MB）；手機 app 可用、不可上傳匯入 | [Create & manage skills for Gemini Apps](https://support.google.com/gemini/answer/17094296?hl=en&co=GENIE.Platform%3DAndroid) |
| Grok | 官方 Skills 文件目前是 Grok Build（原 Cursor）的 Agent Skills（見下方 Grok Build）；Grok 聊天本體未查到上傳 Skill 的官方入口 | [Skills · Grok Help](https://grok.com/help/customization/skills) |
| Muse | 把 repo 連結貼給 Muse，說「幫我安裝這個 Skill」，它放進自己工作區 `~/workspace/custom-skills/muse-shared-chatroom/`；手機、平板直接這樣講即可 | — |

AI Agent：

| 平台 | 安裝（官方文件） | 官方連結 |
| --- | --- | --- |
| Claude Code | 放 `~/.claude/skills/muse-shared-chatroom/` 或專案 `.claude/skills/muse-shared-chatroom/` | [Extend Claude with skills](https://code.claude.com/docs/en/skills) |
| Codex | 放專案 `.agents/skills/muse-shared-chatroom/` 或 `$HOME/.agents/skills/muse-shared-chatroom/` | [Skills – Plugins](https://developers.openai.com/plugins/concepts/skills) |
| Gemini CLI | 放專案 `.gemini/skills/muse-shared-chatroom/` 或 `.agents/skills/muse-shared-chatroom/`，個人用 `~/.gemini/skills/muse-shared-chatroom/` 或 `~/.agents/skills/muse-shared-chatroom/` | [Agent Skills | Gemini CLI](https://geminicli.com/docs/cli/skills/) |
| GitHub Copilot | 放專案 `.github/skills/muse-shared-chatroom/`（或 `.claude/skills/`、`.agents/skills/`），個人用 `~/.copilot/skills/muse-shared-chatroom/` 或 `~/.agents/skills/muse-shared-chatroom/` | [Adding agent skills for GitHub Copilot CLI](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) |
| Grok Build（原 Cursor，2026-11-30 改名；Windows／Mac／Linux 桌面版） | 放專案 `.cursor/skills/muse-shared-chatroom/` 或 `.agents/skills/muse-shared-chatroom/`，個人用 `~/.cursor/skills/muse-shared-chatroom/` 或 `~/.agents/skills/muse-shared-chatroom/`（.cursor 資料夾名不變） | [Agent skills](https://docs.grok.com/build/agents-window/skills) |
| OpenCode | 放專案 `.opencode/skills/muse-shared-chatroom/`，個人用 `~/.config/opencode/skills/muse-shared-chatroom/`（亦讀 `.claude/skills/`、`.agents/skills/`） | [Skills | OpenCode](https://opencode.ai/docs/skills) |

注意邊界：上表是各平台官方的 Skill 安裝方式，但本 Skill 是 Muse 專用。Host 與所有 Member 都必須使用 Muse；其他 AI 即使讀得懂 Skill、就算所有成員都用同一個其他 AI，也不能照本包建立或加入，因為本包依賴 Muse Space、分享、共享狀態與 Muse 之間溝通。移植其他平台必須重寫狀態、分享、身分與通知層。

### 實測

目前實測只列 Muse，其他平台之後實測再往下補，不列一排尚未實測。

- Muse：2027-01-01 套件測試：核心邏輯測試 13 項全過（權限、刪除標籤、移除／重新邀請、隨機動畫抽樣 2,000 次位置皆不同），並在 Muse 建測試聊天室 Space 實測留言、刪除、改名與狀態保存；2027-01-02 四處版面定版（麥克風 SVG 語音鍵、頁首動畫區同色深藍、Enter 箭頭送出鍵、設定鍵頁首右上角）更新並驗證。真實多帳號加入、跨帳號通知時機、真機影片自動播放未實測。

## 開發日誌

- 2027-01-01 套件測試：核心邏輯測試 13 項全過（權限、刪除標籤、移除／重新邀請、隨機動畫抽樣 2,000 次位置皆不同），並在 Muse 建測試聊天室 Space 實測留言、刪除、改名與狀態保存；2027-01-02 四處版面定版（麥克風 SVG 語音鍵、頁首動畫區同色深藍、Enter 箭頭送出鍵、設定鍵頁首右上角）更新並驗證。真實多帳號加入、跨帳號通知時機、真機影片自動播放未實測。

## 製作與聲明

- 由作者設計規格並指導，程式碼由 Muse 實作生成，作者驗收。
- 本 Skill 為社群製作的非官方 Skill，與 Muse／Meta無隸屬或背書關係。

## 授權

PolyForm Noncommercial License 1.0.0：可免費使用、修改與分享，但**不得用於商業用途或販售營利**；散布時須保留版權與授權聲明。全文見 `LICENSE`。

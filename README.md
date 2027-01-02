# Muse 共享聊天室 — AI Agent Skill

在 Muse 裡建立共享空間聊天室：Host 套用本 Skill，請自己的
Muse 建立聊天室並分享給受邀 Member。Host 與 Member 都必須是
Muse 使用者；Member 不必各自安裝 Skill，但必須透過自己的
Muse 帳號／連線加入。頁首有在線成員的 Muse 形象動畫與
在線標籤，留言、引用回覆、表情反應、附件、個人配色、
Host／co-host 管理一應俱全。

> English summary: A Muse-only Agent Skill for creating a shared
> chatroom Space with animated member Muse avatars, online tags,
> per-member colors and themes, host/co-host moderation, quote
> replies, reactions, attachments, and per-member notification
> preferences. The host and every member must use Muse; this
> skill does not work with Copilot, OpenCode, or other AI agents,
> even if everyone uses the same other AI. Unofficial community
> skill.

## 定位與邊界

- **僅限 Muse**。本 Skill 依賴 Muse 的 Space、分享、
  共享狀態與 Muse 之間的溝通；Host 與所有 Member 都必須
  使用 Muse。Copilot、OpenCode 等其他 AI 即使讀得懂
  Skill 文字，也不能照這份 Skill 建立或加入聊天室；就算
  所有成員都用同一個其他 AI，也不能直接使用。若要移植到
  其他平台，必須依該平台的功能重寫狀態、分享、身分與通知層。
- 不是跨 AI 平台共用後端，也不是獨立手機 App；不同 AI
  不能靠安裝本 Skill 連進同一房間。
- 只開放受邀 Member，不做公開連結加入。
- Member 身分綁其 Muse 帳號／連線，不靠自填暱稱；
  同一人多裝置只顯示一個標籤與一隻形象。

## 適合什麼情境

這不是要取代 LINE、Messenger 等即時通訊軟體，而是一個
關係較緊密、成員彼此認識的留言板式小房間。加入方式是
透過自己的 Muse 帳號／連線受邀進入，不做公開連結，
也不是任何人隨手就能開、隨手就能進的公開群組。

可用在很多地方，例如：

- **家人**：包含爺爺奶奶等長輩，家人有空時留言、貼照片，
  不必即時在線。
- **朋友小圈子**：固定幾個人分享生活、照片、影片與近況。
- **作家／演員等創作者的粉絲群**：創作者可任 Host，
  頭號粉絲任 co-host 協助管理；也可由粉絲任 Host、
  創作者任 co-host。公開貼文照常發，聊天室則是彼此認識、
  互動，以及先行傳遞新作、周邊或活動消息的據點。
- **小型社團或團隊**：成員固定、需要管理員維持秩序的
  非即時溝通。

它的功能刻意保持簡單：留言、文字、圖片、影片與反應，
沒有廣告版位，也沒有陌生人公開加入的入口；再加上
Host／co-host 可以刪除不當留言與移除 Member，能降低
陌生廣告與詐騙訊息混入的機會。當然，管理員本身是否
可信仍是前提，工具不能保證任何房間絕對安全。

## 安裝／套用

你不需要自己找 Muse 的 skills 目錄在哪裡，也不用在手機或
平板上搬檔案。把這個 repo 的連結貼給你的 Muse，說：
「幫我安裝這個 Skill」，你的 Muse 會把
`muse-shared-chatroom/` 資料夾放進它自己的
`~/workspace/custom-skills/muse-shared-chatroom/`。
安裝好之後，對你的 Muse 說想建共享聊天室即可。

如果你是自己管理 Muse 工作區的人，也可以手動把
`muse-shared-chatroom/` 整個資料夾複製到
`~/workspace/custom-skills/muse-shared-chatroom/`，裡面的
`SKILL.md` 與 `skill.yaml` 都要保留。

Host 的 Muse 只會問
必要設定：名稱、邀請誰、Member 顏色固定或隨機、是否指定
co-host、新 Member 是否可看歷史。Member 第一次進入確認
暱稱與通知方式。

參考實作在 `muse-shared-chatroom/assets/`：
`chatroom.html` 是可直接開啟的單檔示範（虛構三位成員：
老鼠、牛、羊），`chatroom-core.js` 是權限、配色、隨機動畫
等核心邏輯，`demo-data.json` 是虛構範例資料。正式房間由
Host 的 Muse 依 `SKILL.md` 與 `references/state-model.md`
把狀態層接上 Space 共享狀態。

## 功能

- 頁首比例 30% 名稱（最多兩行）／40% 形象動畫區／
  30% 在線標籤區。動畫只顯示在線 Member，人多就擠、
  不縮小、不設上限；位置與姿勢真隨機，每隻獨立計時，
  不是固定輪播。
- 在線標籤橫向捲動，自己排第一顯示「我是＋暱稱」；
  點自己的標籤改暱稱（不可重複，舊留言同步新暱稱）。
- Member 形象用其 Muse 原始 icon／形象圖，透過 Muse
  之間溝通取得，不重繪替代；拿不到用暱稱首字。
- 每位 Member 一條顏色 bar，固定色票不重複分配；
  Host 決定固定或每次進入隨機。
- 個人配色各自決定（Host 不管理他人），深／淺色都有，
  只能選固定色票；調整單位是同一個顏色，同色處一起換，
  深藍與淺藍分開，頁首頁尾同色一起換，深／淺成對更換，
  可回預設。
- 留言、引用回覆、表情反應、刪自己的留言、未讀分隔線、
  附件與貼圖（先預覽、可只附檔案、8MB 上限）、影片留言內
  直接播放（捲入靜音自動播放、保留控制項、手動暫停後
  不硬播）、Muse 代貼標明轉達。不做留言編輯。
- 輸入框一行起、自動長高最多兩行、超過框內捲動；
  有「+」、語音與送出。
- 留言顯示暱稱、Muse 頭像、本地時間；Host／co-host
  有身分標記。
- 刪除標示分清楚：自己刪「此留言已由留言者刪除」，
  管理員刪他人「此留言已被管理員刪除」；已刪原文與附件
  不顯示，引用區只顯示刪除標示。

## Host／co-host 與限制

- Host 可改名、邀請、移除 Member、刪除他人留言。
- co-host 是聊天室內管理角色：可刪他人留言、移除 Member、
  改名稱；**不可指定新 co-host，不可取代 Host 分享空間**。
  空間只有一位擁有者，co-host 不是共同擁有者。
- 被移除後不能再進入或留言，舊留言、暱稱與頭像保留；
  Host 重新邀請才可回來。
- Host 刪除空間或停止分享，聊天室即結束。平台不支援
  轉移 Host 時無法轉交，建置前 Host 的 Muse 會先說明。
- 新 Member 是否可看加入前歷史由 Host 建立時選擇，
  預設可看全部。

## 通知（非即時推播）

每位 Member 自選：所有新留言、只通知被 @、不通知。
由 Member 自己的 Muse 檢查房間並傳達，**不是即時推播**，
可能有延遲。有人進入聊天室不通知。

## 隱私

- 本包只含虛構範例，不含任何真實成員、暱稱、頭像或留言。
- 聊天室內容存在 Host 的 Space 共享狀態；分享範圍即
  受邀 Member。刪除留言會清空原文與附件。
- Member 形象圖由其 Muse 提供原圖；拿不到用暱稱首字，
  不重繪冒充。

## 測試

```bash
node --test tests/test_core.mjs
```

測試結果與已知限制見 [TEST-REPORT.md](TEST-REPORT.md)。
改版紀錄見 [CHANGELOG.md](CHANGELOG.md)，各版下載見
[Releases](https://github.com/xmasd26/ai-muse-shared-chatroom/releases)。

## 製作與聲明

- 由作者設計規格並指導，程式碼由 Muse 實作生成，作者驗收。
- 本 Skill 為社群製作的非官方 Skill，與 Muse／Meta
  無隸屬或背書關係。

## 授權

PolyForm Noncommercial License 1.0.0：免費使用、修改與分享，
但**不可用於商業用途、不可以拿去賣錢**；散布時須保留
版權與授權聲明。全文見 [LICENSE](LICENSE)。

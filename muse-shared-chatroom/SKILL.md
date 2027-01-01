---
name: muse-shared-chatroom
description: Create a shared chatroom Space in Muse for invited members and their Muses. Use when the user wants a group chatroom inside Muse with member Muse avatars animated in the header, online tags, per-member colors and themes, host/co-host moderation, quote replies, reactions, attachments, and per-member notification preferences.
---

# Muse Shared Chatroom

僅限 Muse。Host 與所有 Member 都必須是 Muse 使用者。
Host 套用本 Skill，請自己的 Muse 建立共享空間聊天室並分享
給 Member；Member 不必各自安裝 Skill，但必須透過自己的
Muse 帳號／連線加入。

本 Skill 依賴 Muse 的 Space、分享、共享狀態與 Muse 之間
的溝通。Copilot、OpenCode 等其他 AI 即使讀得懂 Skill 文字，
也不能照這份 Skill 建立或加入聊天室；就算所有成員都用同一個
其他 AI，也不能直接使用。不同 AI 更不能靠安裝本 Skill 連進
同一房間。若要移植到其他平台，必須依該平台的功能重寫狀態、
分享、身分與通知層，不要宣稱本包可直接相容。

## 建置前：只問必要設定

Host 的 Muse 只問這五件事，其餘用預設：

1. 聊天室名稱（之後可改名）
2. 邀請誰
3. Member 顏色固定或隨機（固定＝每次同色；隨機＝每次進入重新分配）
4. 是否指定 co-host
5. 新 Member 是否可看加入前歷史（預設可看全部）

Member 第一次進入時，確認其暱稱與通知方式
（所有新留言／只通知被 @／不通知）。

## 建置流程

1. 以 `assets/chatroom.html` 參考實作為藍本建立 Space
   （核心邏輯在 `assets/chatroom-core.js`，狀態模型見
   `references/state-model.md`）。把參考實作的 localStorage
   狀態層換成 Space 的共享狀態，讓所有 Member 看到同一房間。
2. 把 Space 分享給受邀 Member。只開放受邀 Member，
   不做公開連結加入。
3. Member 加入時，透過 Muse 之間溝通取得其 Muse 的原始
   icon／形象圖，用於動畫與留言頭像。**不可重繪替代。**
   拿不到原圖時用暱稱首字。形象更新時由 Member 的 Muse
   提供新原圖；拿不到就保留舊圖或首字，並照實告訴 Member。
4. Member 身分綁其 Muse 帳號／連線，不靠自填暱稱。
   同一人多裝置只顯示一個標籤與一隻形象。

## 規格要點（實作必須符合）

- 頁首比例：0–30% 名稱（最多兩行）、30–70% Muse 形象
  動畫區、70–100% 在線標籤區。沒有小屋場景與小屋 icon。
  動畫區底色與頁首整片同色，不可另用淺色區塊。
  個人設定鍵放頁首右上方，不佔輸入列。
- 動畫只顯示在線 Member；人多就擠，不縮小、不設上限。
  位置與圖片／姿勢必須真隨機，不可固定輪播；每隻獨立
  計時、獨立抽位置與圖片／姿勢。
- 在線標籤橫向排列，放不下橫向捲動；自己排第一，顯示
  「我是＋暱稱」，其他人只顯示暱稱。點自己的標籤可改
  暱稱並同步；暱稱不可重複；改名後舊留言顯示新暱稱。
- 每位 Member 一條顏色 bar，固定色票分配，同時間不重複，
  用完才循環。固定／隨機由 Host 決定。
- 個人配色各自決定，Host 不管理他人配色；深／淺色都要；
  只能選固定色票，不開放任意色碼。調整單位是同一個
  顏色／色碼：同色處一起換，深藍與淺藍分開；頁首頁尾
  同色一起換；同一顏色位置深／淺模式成對更換。設定介面
  顯示目前顏色與大致使用範圍，可回預設。
- Host 可改名、邀請、移除 Member、刪除他人留言。
  co-host 是聊天室內管理角色：可刪他人留言、移除 Member、
  改名稱；不可指定新 co-host，不可取代 Host 分享空間。
- 刪除標示：自己刪「此留言已由留言者刪除」；Host／co-host
  刪他人「此留言已被管理員刪除」；Host／co-host 刪自己的
  仍算自己刪除。已刪原文與附件不顯示，引用區只顯示
  刪除標示。
- 輸入框平常一行，內容多自動長高最多兩行，超過框內捲動。
  有「+」、語音與送出；語音鍵用語音輸入麥克風 icon
  （直立麥克風加弧線），不要唱歌麥克風 emoji；送出鍵用
  Enter 箭頭 icon（⏎），不要寫「送出」國字佔輸入寬度。
  「+」選貼圖、表情或檔案，先預覽，可只附檔案送出，
  附件上限 8MB。
- 基本功能：留言、引用回覆、表情反應、刪自己的留言、
  未讀分隔線、附件與貼圖、影片留言內直接播放（捲入靜音
  自動播放、保留控制項、手動暫停後不硬播）、Muse 代貼
  標明轉達。不做留言編輯。
- 留言顯示暱稱、Muse 頭像、本地時間；Host／co-host 有
  身分標記。
- 在線以開啟或近期活動判定，逾時離線。有人進入不通知。
- 被移除後不能再進入或留言，舊留言、暱稱與頭像保留；
  Host 重新邀請才可回來。
- Host 刪除空間或停止分享，聊天室即結束。

## 通知

每位 Member 自選通知方式，由 Member 自己的 Muse 檢查
房間並傳達。這是非即時通知，不是即時推播；不要宣稱即時。
判斷規則見 `assets/chatroom-core.js` 的 `shouldNotify`。

## 平台限制（照實說明，不可假裝已支援）

- 空間只有一位擁有者（Host）。co-host 不是共同擁有者，
  不能取代 Host 分享空間，也不能指定新 co-host。
- 平台不支援轉移 Host 時，建置前就告訴 Host：Host 刪除
  空間或停止分享，聊天室即結束，無法轉交。
- 沒有即時推播；通知靠 Member 的 Muse 檢查傳達。
- Member Muse 原圖不一定拿得到；拿不到用暱稱首字，
  不可重繪一張冒充原圖。
- 參考實作的狀態層是示範用 localStorage；正式房間必須
  接 Space 共享狀態，否則各 Member 看到的不是同一房間。

## 範例

`assets/demo-data.json` 是三位虛構成員（老鼠、牛、羊）的
示範資料。公開包與測試只能用虛構範例，不可放入任何真實
成員暱稱、頭像、留言或身分資料。

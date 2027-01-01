# 狀態模型（State Model）

聊天室共享狀態的形狀。參考實作 `assets/chatroom-core.js`
的所有函式都操作這個結構；正式 Space 把它存進共享狀態即可。

```json
{
  "name": "聊天室名稱",
  "hostId": "member-id",
  "colorMode": "fixed | random",
  "newMembersSeeHistory": true,
  "members": [
    {
      "id": "綁 Muse 帳號／連線的穩定 id",
      "nickname": "暱稱（不可重複）",
      "role": "member | cohost",
      "status": "active | removed",
      "color": "#e05252",
      "avatar": "Muse 原始形象圖 URL／data URI，拿不到為 null（顯示暱稱首字）",
      "notify": "all | mentions | none",
      "joinedAt": 0,
      "lastSeenAt": 0
    }
  ],
  "messages": [
    {
      "id": "msg-id",
      "authorId": "member-id",
      "body": "留言文字（刪除後清空）",
      "attachments": [{"name": "檔名", "size": 0, "type": "image/png", "url": "..."}],
      "quoteId": "被引用留言 id 或 null",
      "reactions": {"❤️": ["member-id"]},
      "viaMuse": false,
      "createdAt": 0,
      "deleted": null
    }
  ]
}
```

## 規則摘要

- `deleted` 為 `{"by": memberId, "kind": "author" | "admin"}`。
  自己刪（包含 Host／co-host 刪自己的）kind 為 `author`，
  顯示「此留言已由留言者刪除」；管理員刪他人 kind 為
  `admin`，顯示「此留言已被管理員刪除」。刪除時清空
  `body` 與 `attachments`，原文不保留在共享狀態裡。
- 暱稱只存一份在 member 上，留言渲染時查目前暱稱，
  所以改名後舊留言自動顯示新暱稱。
- 被移除的 member 保留在 `members` 裡（status=removed），
  舊留言、暱稱、頭像因此保留；重新邀請改回 active。
- 在線判定：`now - lastSeenAt <= 90 秒`。多裝置共用同一
  member 記錄，只更新 `lastSeenAt`，因此只有一個標籤與
  一隻形象。
- 附件上限 8MB，寫入前驗證。影片附件以 `type: video/*`
  標示，前端留言內播放。
- 不做留言編輯：message 沒有 edited 欄位。
- 個人配色與深／淺模式是個人設定，不進共享狀態，
  各 Member 本機保存；調整單位是色票（同一個顏色），
  見 chatroom-core.js 的 `remapSwatch`。

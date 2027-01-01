import assert from "node:assert";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import test from "node:test";

const require = createRequire(import.meta.url);
const core = require("../muse-shared-chatroom/assets/chatroom-core.js");
const demo = JSON.parse(readFileSync(
  new URL("../muse-shared-chatroom/assets/demo-data.json", import.meta.url)));

function fresh() {
  const state = JSON.parse(JSON.stringify(demo));
  const now = Date.now();
  state.members.forEach((m) => { m.lastSeenAt = now; });
  return { state, now };
}

test("online tags: self first with 我是 label", () => {
  const { state, now } = fresh();
  const tags = core.onlineTags(state, "member-cow", now);
  assert.equal(tags[0].label, "我是阿牛");
  assert.deepEqual(tags.map((t) => t.id),
    ["member-cow", "member-mouse", "member-sheep"]);
});

test("presence timeout hides offline members", () => {
  const { state, now } = fresh();
  state.members[2].lastSeenAt = now - core.PRESENCE_TIMEOUT_MS - 1;
  const tags = core.onlineTags(state, "member-mouse", now);
  assert.equal(tags.length, 2);
});

test("nickname must be unique; rename applies to old messages", () => {
  const { state } = fresh();
  assert.throws(() => core.setNickname(state, "member-cow", "小羊"));
  core.setNickname(state, "member-cow", "牛牛");
  const author = core.memberById(state, state.messages[1].authorId);
  assert.equal(author.nickname, "牛牛");
});

test("deletion labels: author vs admin, admin deleting own is author", () => {
  const { state } = fresh();
  const own = core.deleteMessage(state, "member-sheep", "msg-3");
  assert.equal(core.deletionLabel(own), "此留言已由留言者刪除");
  assert.equal(own.body, "");
  const byAdmin = core.deleteMessage(state, "member-cow", "msg-1");
  assert.equal(core.deletionLabel(byAdmin), "此留言已被管理員刪除");
  // quote of a deleted message shows only the label
  const preview = core.quotePreview(state, state.messages[1]);
  assert.equal(preview.deletedLabel, "此留言已被管理員刪除");
  // co-host deleting their own message counts as author deletion
  const coOwn = core.deleteMessage(state, "member-cow", "msg-2");
  assert.equal(core.deletionLabel(coOwn), "此留言已由留言者刪除");
});

test("permissions: remove, rename, co-host designation", () => {
  const { state } = fresh();
  assert.equal(core.canRemoveMember(state, "member-sheep", "member-cow"), false);
  assert.equal(core.canRemoveMember(state, "member-cow", "member-sheep"), true);
  assert.equal(core.canRemoveMember(state, "member-cow", "member-mouse"), false);
  assert.throws(() => core.setCoHost(state, "member-cow", "member-sheep", true));
  assert.throws(() => core.renameRoom(state, "member-sheep", "x"));
  core.setCoHost(state, "member-mouse", "member-sheep", true);
  assert.equal(core.isCoHost(state, "member-sheep"), true);
  core.renameRoom(state, "member-cow", "新名字");
  assert.equal(state.name, "新名字");
});

test("removed member cannot post; history and messages are kept", () => {
  const { state } = fresh();
  core.removeMember(state, "member-mouse", "member-sheep");
  assert.throws(() => core.postMessage(state, "member-sheep",
    { id: "m9", body: "hi", createdAt: 9000 }));
  assert.equal(state.messages.length, 3);
  assert.equal(core.memberById(state, "member-sheep").nickname, "小羊");
  assert.throws(() => core.reinviteMember(state, "member-cow", "member-sheep"));
  core.reinviteMember(state, "member-mouse", "member-sheep");
  assert.equal(core.canPost(state, "member-sheep"), true);
});

test("history visibility for new members", () => {
  const { state } = fresh();
  assert.equal(core.visibleHistory(state, "member-sheep").length, 3);
  state.newMembersSeeHistory = false;
  const visible = core.visibleHistory(state, "member-sheep");
  assert.ok(visible.every((m) => m.createdAt >= 3000));
});

test("member colors: no repeats within palette, fixed keeps color", () => {
  const { state } = fresh();
  const assigned = core.assignColors(state, "random", Math.random);
  const colors = assigned.map((a) => a.color);
  assert.equal(new Set(colors).size, colors.length);
  const before = state.members.map((m) => m.color);
  core.assignColors(state, "fixed");
  assert.deepEqual(state.members.map((m) => m.color), before);
});

test("theme remap is per color value, light/dark paired", () => {
  const theme = core.remapSwatch({}, "deep-blue", "plum");
  const light = core.resolveTheme(theme, "light");
  const dark = core.resolveTheme(theme, "dark");
  assert.equal(light.headerFooter, "#6c3fa0");
  assert.equal(dark.headerFooter, "#c3a6e8");
  // sky blue is a different swatch and does not change with deep blue
  assert.equal(light.accent, "#dceeff");
  assert.throws(() => core.remapSwatch({}, "deep-blue", "#123456"));
  const usage = core.themeUsage(theme);
  assert.deepEqual(usage.plum, ["headerFooter"]);
});

test("notifications follow each member preference, joins never notify", () => {
  const { state } = fresh();
  const mention = state.messages[1]; // @小羊, by cow
  assert.equal(core.shouldNotify(core.memberById(state, "member-sheep"),
    mention, state), false); // pref none
  const sheep = core.memberById(state, "member-sheep");
  sheep.notify = "mentions";
  assert.equal(core.shouldNotify(sheep, mention, state), true);
  assert.equal(core.shouldNotify(core.memberById(state, "member-mouse"),
    mention, state), true); // pref all
  assert.equal(core.shouldNotify(core.memberById(state, "member-cow"),
    mention, state), false); // own message
});

test("attachment limit 8MB and file-only message allowed", () => {
  const { state } = fresh();
  assert.throws(() => core.postMessage(state, "member-mouse", {
    id: "big", body: "", createdAt: 9000,
    attachments: [{ name: "x.mp4", size: core.MAX_ATTACHMENT_BYTES + 1 }]
  }));
  const ok = core.postMessage(state, "member-mouse", {
    id: "file-only", body: "", createdAt: 9001,
    attachments: [{ name: "x.png", size: 1024 }]
  });
  assert.equal(ok.attachments.length, 1);
});

test("reactions toggle and unread divider", () => {
  const { state } = fresh();
  core.toggleReaction(state, "member-sheep", "msg-1", "👋");
  assert.deepEqual(state.messages[0].reactions["👋"],
    ["member-cow", "member-sheep"]);
  core.toggleReaction(state, "member-sheep", "msg-1", "👋");
  assert.deepEqual(state.messages[0].reactions["👋"], ["member-cow"]);
  assert.equal(core.unreadDividerIndex(state.messages, "msg-1"), 1);
  assert.equal(core.unreadDividerIndex(state.messages, "msg-3"), -1);
});

test("animation placement is truly random, not a fixed cycle", () => {
  const N = 2000;
  const xs = [];
  const pairs = new Set();
  const poses = new Set();
  for (let i = 0; i < N; i++) {
    const p = core.randomPlacement(undefined, 3);
    xs.push(p.x);
    pairs.add(p.x.toFixed(4) + "," + p.y.toFixed(4));
    poses.add(p.pose);
    assert.ok(p.x >= 0 && p.x < 1 && p.y >= 0 && p.y < 1);
    assert.ok(p.nextDelayMs >= 1200 && p.nextDelayMs < 5000);
  }
  // Nearly every sample is a distinct position: not a small preset cycle.
  assert.ok(pairs.size > N * 0.95, `distinct positions ${pairs.size}/${N}`);
  // Spread across the whole area: each decile gets a fair share.
  const deciles = new Array(10).fill(0);
  xs.forEach((x) => { deciles[Math.min(9, Math.floor(x * 10))]++; });
  deciles.forEach((count) => {
    assert.ok(count > N * 0.05 && count < N * 0.15,
      `decile count ${count}`);
  });
  assert.equal(poses.size, 3);
});

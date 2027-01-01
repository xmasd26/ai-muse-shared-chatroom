/* Muse Shared Chatroom — core logic (reference implementation).
 * Pure functions, no DOM. Works in browsers and Node >= 18.
 * State shape is documented in references/state-model.md.
 */
(function (global) {
  "use strict";

  var MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;
  var PRESENCE_TIMEOUT_MS = 90 * 1000;

  /* Fixed member color palette. Assigned without repetition until the
   * palette is exhausted, then it cycles. */
  var MEMBER_PALETTE = [
    "#e05252", "#e07b39", "#d9a514", "#5da244", "#2a9d8f",
    "#3a7bd5", "#6c5ce7", "#b052c0", "#d6528a", "#7a5c3e"
  ];

  /* Personal theme palettes: fixed swatches only, no arbitrary codes.
   * Each swatch is a light/dark pair; remapping works per color value,
   * so every place using that exact color changes together. */
  var THEME_SWATCHES = [
    { id: "ink",    light: "#22252b", dark: "#f2f3f5" },
    { id: "paper",  light: "#ffffff", dark: "#17191d" },
    { id: "mist",   light: "#eef1f5", dark: "#23262c" },
    { id: "deep-blue", light: "#1d4e89", dark: "#7fb2e5" },
    { id: "sky-blue",  light: "#dceeff", dark: "#274b73" },
    { id: "leaf",   light: "#2e7d4f", dark: "#8fd0a8" },
    { id: "plum",   light: "#6c3fa0", dark: "#c3a6e8" },
    { id: "amber",  light: "#b97a12", dark: "#f0c169" },
    { id: "rose",   light: "#c2437a", dark: "#f0a6c4" },
    { id: "slate",  light: "#5a6472", dark: "#a7b0bc" }
  ];

  /* Default theme: maps a semantic slot to a swatch id. Header and
   * footer share the same swatch by default, so they change together. */
  var DEFAULT_THEME = {
    text: "ink", background: "paper", surface: "mist",
    headerFooter: "deep-blue", accent: "sky-blue", muted: "slate"
  };

  function fail(msg) { throw new Error(msg); }

  function memberById(state, id) {
    return state.members.find(function (m) { return m.id === id; }) || null;
  }

  function isHost(state, id) { return state.hostId === id; }
  function isCoHost(state, id) {
    var m = memberById(state, id);
    return !!(m && m.role === "cohost");
  }
  function isAdmin(state, id) { return isHost(state, id) || isCoHost(state, id); }

  function activeMembers(state) {
    return state.members.filter(function (m) { return m.status === "active"; });
  }

  /* ---- permissions -------------------------------------------------- */

  function canPost(state, id) {
    var m = memberById(state, id);
    return !!(m && m.status === "active");
  }

  function canDeleteMessage(state, actorId, message) {
    if (!canPost(state, actorId) || message.deleted) return false;
    return message.authorId === actorId || isAdmin(state, actorId);
  }

  /* Deletion label depends on who deleted, not on their role alone:
   * deleting your own message is always "by the author", even for
   * host/co-host. */
  function deleteMessage(state, actorId, messageId) {
    var message = state.messages.find(function (m) { return m.id === messageId; });
    if (!message) fail("message not found");
    if (!canDeleteMessage(state, actorId, message)) fail("not allowed to delete");
    message.deleted = {
      by: actorId,
      kind: message.authorId === actorId ? "author" : "admin"
    };
    message.body = "";
    message.attachments = [];
    return message;
  }

  function deletionLabel(message) {
    if (!message.deleted) return null;
    return message.deleted.kind === "author"
      ? "此留言已由留言者刪除"
      : "此留言已被管理員刪除";
  }

  function canRemoveMember(state, actorId, targetId) {
    if (!isAdmin(state, actorId)) return false;
    if (targetId === state.hostId) return false;      // host cannot be removed
    if (actorId === targetId) return false;
    if (isCoHost(state, targetId) && !isHost(state, actorId)) return false;
    return true;
  }

  function removeMember(state, actorId, targetId) {
    if (!canRemoveMember(state, actorId, targetId)) fail("not allowed to remove");
    var m = memberById(state, targetId);
    m.status = "removed";   // old messages, nickname and avatar are kept
    return m;
  }

  function reinviteMember(state, actorId, targetId) {
    if (!isHost(state, actorId)) fail("only the host can re-invite");
    var m = memberById(state, targetId);
    if (!m) fail("member not found");
    m.status = "active";
    return m;
  }

  function renameRoom(state, actorId, name) {
    if (!isAdmin(state, actorId)) fail("only host/co-host can rename the room");
    if (!name || !name.trim()) fail("room name must not be empty");
    state.name = name.trim();
    return state.name;
  }

  /* Only the host designates co-hosts. A co-host cannot appoint
   * another co-host or take over sharing the space. */
  function setCoHost(state, actorId, targetId, enabled) {
    if (!isHost(state, actorId)) fail("only the host can designate co-hosts");
    var m = memberById(state, targetId);
    if (!m || targetId === state.hostId) fail("invalid co-host target");
    m.role = enabled ? "cohost" : "member";
    return m;
  }

  /* ---- nicknames ---------------------------------------------------- */

  function setNickname(state, memberId, nickname) {
    var name = (nickname || "").trim();
    if (!name) fail("nickname must not be empty");
    var clash = state.members.some(function (m) {
      return m.id !== memberId && m.nickname === name;
    });
    if (clash) fail("nickname already in use");
    var m = memberById(state, memberId);
    if (!m) fail("member not found");
    m.nickname = name;  // old messages render the current nickname
    return m;
  }

  /* Online tags: self first, labelled "我是<nickname>"; others plain. */
  function onlineTags(state, selfId, now) {
    var online = activeMembers(state).filter(function (m) {
      return isOnline(m, now);
    });
    online.sort(function (a, b) {
      if (a.id === selfId) return -1;
      if (b.id === selfId) return 1;
      return a.joinedAt - b.joinedAt;
    });
    return online.map(function (m) {
      return {
        id: m.id,
        label: m.id === selfId ? "我是" + m.nickname : m.nickname,
        color: m.color,
        role: m.id === state.hostId ? "host" : (m.role || "member")
      };
    });
  }

  /* ---- presence ----------------------------------------------------- */

  function isOnline(member, now) {
    return member.status === "active" &&
      typeof member.lastSeenAt === "number" &&
      (now - member.lastSeenAt) <= PRESENCE_TIMEOUT_MS;
  }

  /* One identity per Muse account/connection: multiple devices update
   * the same member record, so there is one tag and one figure. */
  function touchPresence(state, memberId, now) {
    var m = memberById(state, memberId);
    if (m && m.status === "active") m.lastSeenAt = now;
    return m;
  }

  /* ---- member colors ------------------------------------------------ */

  /* mode "fixed": keep the color already assigned to the member.
   * mode "random": reassign on each entry. Within one assignment round
   * colors do not repeat until the palette is exhausted. */
  function assignColors(state, mode, rng) {
    rng = rng || Math.random;
    var members = activeMembers(state);
    if (mode === "fixed") {
      var used = {};
      members.forEach(function (m) { if (m.color) used[m.color] = true; });
      members.forEach(function (m) {
        if (!m.color) {
          m.color = MEMBER_PALETTE.find(function (c) { return !used[c]; }) ||
            MEMBER_PALETTE[members.indexOf(m) % MEMBER_PALETTE.length];
          used[m.color] = true;
        }
      });
    } else if (mode === "random") {
      var pool = MEMBER_PALETTE.slice();
      for (var i = pool.length - 1; i > 0; i--) {  // Fisher-Yates
        var j = Math.floor(rng() * (i + 1));
        var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
      }
      members.forEach(function (m, idx) {
        m.color = pool[idx % pool.length];
      });
    } else {
      fail("unknown color mode: " + mode);
    }
    return members.map(function (m) { return { id: m.id, color: m.color }; });
  }

  /* ---- personal theme ----------------------------------------------- */

  function swatchById(id) {
    return THEME_SWATCHES.find(function (s) { return s.id === id; }) || null;
  }

  /* Resolve a member's theme to concrete colors for a mode.
   * Remapping is per swatch (per color value): every slot using the
   * same swatch changes together; deep blue and sky blue are separate
   * swatches and change separately. Light/dark are paired. */
  function resolveTheme(theme, mode) {
    var merged = Object.assign({}, DEFAULT_THEME, theme || {});
    var out = {};
    Object.keys(merged).forEach(function (slot) {
      var sw = swatchById(merged[slot]);
      if (!sw) fail("unknown swatch: " + merged[slot]);
      out[slot] = mode === "dark" ? sw.dark : sw.light;
    });
    return out;
  }

  function remapSwatch(theme, fromSwatchId, toSwatchId) {
    if (!swatchById(toSwatchId)) fail("only fixed swatches can be chosen");
    var merged = Object.assign({}, DEFAULT_THEME, theme || {});
    Object.keys(merged).forEach(function (slot) {
      if (merged[slot] === fromSwatchId) merged[slot] = toSwatchId;
    });
    return merged;
  }

  /* Where each swatch is roughly used, for the settings UI. */
  function themeUsage(theme) {
    var merged = Object.assign({}, DEFAULT_THEME, theme || {});
    var usage = {};
    Object.keys(merged).forEach(function (slot) {
      (usage[merged[slot]] = usage[merged[slot]] || []).push(slot);
    });
    return usage;
  }

  /* ---- random animation --------------------------------------------- */

  /* True randomness per figure: independent timers, independent draws
   * for position and image/pose. No fixed rotation, no small cycle of
   * preset positions. rng must return [0,1); default uses
   * crypto.getRandomValues when available. */
  function defaultRng() {
    if (global.crypto && global.crypto.getRandomValues) {
      var buf = new Uint32Array(1);
      global.crypto.getRandomValues(buf);
      return buf[0] / 4294967296;
    }
    return Math.random();
  }

  function randomPlacement(rng, poseCount) {
    rng = rng || defaultRng;
    return {
      x: rng(),                    // 0..1 across the animation area
      y: rng(),                    // 0..1 down the animation area
      pose: Math.floor(rng() * Math.max(1, poseCount || 1)),
      flip: rng() < 0.5,
      nextDelayMs: 1200 + Math.floor(rng() * 3800)  // own timer per figure
    };
  }

  /* ---- messages ----------------------------------------------------- */

  function validateAttachment(file) {
    if (file.size > MAX_ATTACHMENT_BYTES) {
      fail("attachment exceeds 8MB limit");
    }
    return true;
  }

  function postMessage(state, authorId, input) {
    if (!canPost(state, authorId)) fail("not an active member");
    var attachments = input.attachments || [];
    attachments.forEach(validateAttachment);
    if (!input.body && attachments.length === 0) fail("empty message");
    var message = {
      id: input.id,
      authorId: authorId,
      body: input.body || "",
      attachments: attachments,
      quoteId: input.quoteId || null,
      reactions: {},
      viaMuse: !!input.viaMuse,       // posted by the member's Muse
      createdAt: input.createdAt,
      deleted: null
      // No edit support by design.
    };
    state.messages.push(message);
    return message;
  }

  function toggleReaction(state, memberId, messageId, emoji) {
    if (!canPost(state, memberId)) fail("not an active member");
    var message = state.messages.find(function (m) { return m.id === messageId; });
    if (!message || message.deleted) fail("message not available");
    var list = message.reactions[emoji] || (message.reactions[emoji] = []);
    var idx = list.indexOf(memberId);
    if (idx >= 0) list.splice(idx, 1); else list.push(memberId);
    if (list.length === 0) delete message.reactions[emoji];
    return message.reactions;
  }

  /* Quote rendering: a deleted quoted message shows only its label. */
  function quotePreview(state, message) {
    if (!message.quoteId) return null;
    var quoted = state.messages.find(function (m) { return m.id === message.quoteId; });
    if (!quoted) return { deletedLabel: "此留言已不存在" };
    if (quoted.deleted) return { deletedLabel: deletionLabel(quoted) };
    var author = memberById(state, quoted.authorId);
    return { authorNickname: author ? author.nickname : "",
             body: quoted.body };
  }

  function visibleHistory(state, memberId) {
    var m = memberById(state, memberId);
    if (!m) return [];
    if (state.newMembersSeeHistory || memberId === state.hostId) {
      return state.messages.slice();
    }
    return state.messages.filter(function (msg) {
      return msg.createdAt >= m.joinedAt;
    });
  }

  function unreadDividerIndex(messages, lastReadMessageId) {
    if (!lastReadMessageId) return messages.length ? 0 : -1;
    var idx = messages.findIndex(function (m) { return m.id === lastReadMessageId; });
    if (idx < 0 || idx === messages.length - 1) return -1;
    return idx + 1;
  }

  /* ---- notifications -------------------------------------------------- */

  /* Decided by each member's own Muse checking the room; this is not
   * real-time push. Joining the room never notifies. */
  function shouldNotify(member, message, state) {
    if (!member || member.status !== "active") return false;
    if (message.authorId === member.id) return false;
    var pref = member.notify || "mentions";
    if (pref === "none") return false;
    if (pref === "all") return true;
    if (pref === "mentions") {
      return (message.body || "").indexOf("@" + member.nickname) >= 0;
    }
    return false;
  }

  var api = {
    MAX_ATTACHMENT_BYTES: MAX_ATTACHMENT_BYTES,
    PRESENCE_TIMEOUT_MS: PRESENCE_TIMEOUT_MS,
    MEMBER_PALETTE: MEMBER_PALETTE,
    THEME_SWATCHES: THEME_SWATCHES,
    DEFAULT_THEME: DEFAULT_THEME,
    memberById: memberById, isHost: isHost, isCoHost: isCoHost,
    isAdmin: isAdmin, activeMembers: activeMembers,
    canPost: canPost, canDeleteMessage: canDeleteMessage,
    deleteMessage: deleteMessage, deletionLabel: deletionLabel,
    canRemoveMember: canRemoveMember, removeMember: removeMember,
    reinviteMember: reinviteMember, renameRoom: renameRoom,
    setCoHost: setCoHost, setNickname: setNickname,
    onlineTags: onlineTags, isOnline: isOnline,
    touchPresence: touchPresence, assignColors: assignColors,
    resolveTheme: resolveTheme, remapSwatch: remapSwatch,
    themeUsage: themeUsage, randomPlacement: randomPlacement,
    validateAttachment: validateAttachment, postMessage: postMessage,
    toggleReaction: toggleReaction, quotePreview: quotePreview,
    visibleHistory: visibleHistory,
    unreadDividerIndex: unreadDividerIndex, shouldNotify: shouldNotify
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.ChatroomCore = api;
})(typeof window !== "undefined" ? window : globalThis);

import { EMO_LIST, JOURNAL_BGS } from './data.js';
import { sound } from './audio.js';

// Serverless Friend SNS powered by PeerJS WebRTC P2P (zero backend server required!)
export class HeartTalkSNS {
  constructor({ state, saveState, onCoinsChange, onToast, onBadgeUpdate, t }) {
    this.state = state;
    this.saveState = saveState;
    this.onCoinsChange = onCoinsChange;
    this.onToast = onToast;
    this.onBadgeUpdate = onBadgeUpdate;
    this.t = t;

    this.peer = null;
    this.connections = {}; // peerId -> DataConnection
    this.subTab = 'feed'; // 'feed' | 'chat' | 'friends'
    this.activeFriend = this.state.friends[0] || null;
    this.showEmoPicker = false;
    this.unread = 0;
    this.root = null;
  }

  initPeer() {
    if (typeof window.Peer === 'undefined') {
      // PeerJS still loading — retry briefly
      setTimeout(() => this.initPeer(), 800);
      return;
    }
    if (this.peer) return;

    try {
      const peer = new window.Peer(this.state.friendCode, { debug: 0 });
      this.peer = peer;

      peer.on('open', () => {
        // Check URL ?friend=HB-XXXX auto-connect
        const params = new URLSearchParams(location.search);
        const f = params.get('friend');
        if (f && f.toUpperCase() !== this.state.friendCode) {
          this.connectFriend(f.toUpperCase());
        }
        // Reconnect saved friends silently
        this.state.friends.slice(0, 5).forEach((code) => {
          if (code !== this.state.friendCode) this.connectFriend(code, true);
        });
      });

      peer.on('connection', (conn) => {
        this.setupConnection(conn, false);
      });

      peer.on('error', () => {
        // Silent fallback if PeerJS signaling server is unreachable; local feed & offline links still work
      });
    } catch {
      // Ignore P2P init errors gracefully
    }
  }

  setupConnection(conn, silent = false) {
    const id = (conn.peer || '').toUpperCase();
    this.connections[id] = conn;
    if (!this.state.friends.includes(id)) {
      this.state.friends.unshift(id);
      this.saveState();
    }
    if (!this.activeFriend) this.activeFriend = id;

    conn.on('open', () => {
      if (!silent) {
        sound.playChime();
        this.onToast(this.t('toastConnected', { id }));
      }
      // Exchange profile & recent feed items
      conn.send({
        type: 'hello',
        nickname: this.state.nickname,
        code: this.state.friendCode,
        recentPosts: this.state.feed.filter((p) => p.authorCode === this.state.friendCode).slice(0, 5)
      });
      this.rerenderIfOpen();
    });

    conn.on('data', (data) => this.handleIncoming(id, data));

    conn.on('close', () => {
      delete this.connections[id];
      this.rerenderIfOpen();
    });
  }

  connectFriend(rawCode, silent = false) {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code || code === this.state.friendCode) return;
    if (!this.state.friends.includes(code)) {
      this.state.friends.unshift(code);
      this.saveState();
    }
    this.activeFriend = code;
    if (this.peer && !this.connections[code]?.open) {
      try {
        const conn = this.peer.connect(code);
        this.setupConnection(conn, silent);
      } catch {
        // Offline friend stays saved in list
      }
    }
    this.rerenderIfOpen();
  }

  broadcast(payload) {
    Object.values(this.connections).forEach((conn) => {
      if (conn && conn.open) {
        try { conn.send(payload); } catch {}
      }
    });
  }

  handleIncoming(peerId, data) {
    if (!data || !data.type) return;

    if (data.type === 'hello') {
      if (data.nickname) {
        this.state.friendNames[peerId] = data.nickname;
      }
      if (Array.isArray(data.recentPosts)) {
        data.recentPosts.forEach((p) => this.mergePost(p));
      }
      this.saveState();
    } else if (data.type === 'chat') {
      this.pushMessage(peerId, {
        sender: peerId,
        senderName: data.nickname || this.state.friendNames[peerId] || peerId,
        text: data.text || '',
        emo: data.emo || null,
        ts: data.ts || Date.now()
      });
      sound.playChime();
      this.unread++;
      this.onBadgeUpdate(this.unread);
    } else if (data.type === 'gift') {
      this.state.coins += 15;
      this.onCoinsChange();
      this.pushMessage(peerId, {
        sender: peerId,
        senderName: data.nickname || peerId,
        text: '💗 +15 Heart Gift!',
        emo: './assets/emo/gift.png',
        ts: Date.now()
      });
      sound.playSetComplete();
      this.onToast(this.t('toastGiftGot', { name: data.nickname || peerId }));
    } else if (data.type === 'post') {
      this.mergePost(data.post);
      sound.playChime();
      this.unread++;
      this.onBadgeUpdate(this.unread);
    } else if (data.type === 'like') {
      const post = this.state.feed.find((p) => p.id === data.postId);
      if (post && !post.likes.includes(peerId)) {
        post.likes.push(peerId);
        this.saveState();
      }
    } else if (data.type === 'comment') {
      const post = this.state.feed.find((p) => p.id === data.postId);
      if (post) {
        post.comments.push(data.comment);
        this.saveState();
      }
    }
    this.rerenderIfOpen();
  }

  mergePost(post) {
    if (!post || !post.id) return;
    if (this.state.feed.some((p) => p.id === post.id)) return;
    this.state.feed.unshift(post);
    if (this.state.feed.length > 40) this.state.feed.pop();
    this.saveState();
  }

  publishLetterPost(letterPayload) {
    const post = {
      id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ...letterPayload,
      likes: [],
      comments: []
    };
    this.mergePost(post);
    this.broadcast({ type: 'post', post });
    sound.playChime();
    this.onToast(this.t('toastPosted'));
    this.rerenderIfOpen();
  }

  receiveOfflineLetter(letterPayload) {
    const post = {
      id: `off_${letterPayload.createdAt || Date.now()}`,
      ...letterPayload,
      likes: [],
      comments: []
    };
    this.mergePost(post);
    this.subTab = 'feed';
    this.onToast(this.t('toastLetterOpened'));
  }

  pushMessage(friendId, msg) {
    if (!this.state.chats[friendId]) this.state.chats[friendId] = [];
    this.state.chats[friendId].push(msg);
    if (this.state.chats[friendId].length > 80) this.state.chats[friendId].shift();
    this.saveState();
  }

  sendChat(text, emoFile = null) {
    if (!this.activeFriend) return;
    const msg = {
      sender: this.state.friendCode,
      senderName: this.state.nickname,
      text: text || '',
      emo: emoFile,
      ts: Date.now()
    };
    this.pushMessage(this.activeFriend, msg);
    const conn = this.connections[this.activeFriend];
    if (conn && conn.open) {
      conn.send({ type: 'chat', nickname: this.state.nickname, text, emo: emoFile, ts: msg.ts });
    }
    sound.playPop();
    this.rerenderIfOpen();
  }

  sendGift() {
    if (!this.activeFriend) return;
    this.state.coins += 15;
    this.onCoinsChange();
    const conn = this.connections[this.activeFriend];
    if (conn && conn.open) {
      conn.send({ type: 'gift', nickname: this.state.nickname });
    }
    this.pushMessage(this.activeFriend, {
      sender: this.state.friendCode,
      senderName: this.state.nickname,
      text: '💗 +15 Heart Gift!',
      emo: './assets/emo/gift.png',
      ts: Date.now()
    });
    sound.playSetComplete();
    this.onToast(this.t('toastGiftSent'));
    this.rerenderIfOpen();
  }

  toggleLike(postId) {
    const post = this.state.feed.find((p) => p.id === postId);
    if (!post) return;
    const me = this.state.friendCode;
    if (post.likes.includes(me)) {
      post.likes = post.likes.filter((x) => x !== me);
    } else {
      post.likes.push(me);
      sound.playPop();
      this.broadcast({ type: 'like', postId });
    }
    this.saveState();
    this.rerenderIfOpen();
  }

  addComment(postId, text) {
    const clean = (text || '').trim();
    if (!clean) return;
    const post = this.state.feed.find((p) => p.id === postId);
    if (!post) return;
    const comment = { author: this.state.nickname, text: clean.slice(0, 60), ts: Date.now() };
    post.comments.push(comment);
    this.saveState();
    this.broadcast({ type: 'comment', postId, comment });
    sound.playPop();
    this.rerenderIfOpen();
  }

  rerenderIfOpen() {
    if (this.root && this.root.offsetParent !== null) {
      this.render(this.root);
    }
  }

  render(root) {
    this.root = root;
    this.unread = 0;
    this.onBadgeUpdate(0);

    const onlineCount = Object.values(this.connections).filter((c) => c && c.open).length;

    root.innerHTML = `
      <div class="subtab-bar">
        <button type="button" class="subtab-btn ${this.subTab === 'feed' ? 'active' : ''}" data-sub="feed">💌 ${this.t('snsFeedTab')}</button>
        <button type="button" class="subtab-btn ${this.subTab === 'chat' ? 'active' : ''}" data-sub="chat">💬 ${this.t('snsChatTab')}</button>
        <button type="button" class="subtab-btn ${this.subTab === 'friends' ? 'active' : ''}" data-sub="friends">👯 ${this.t('snsFriendsTab')} (${onlineCount})</button>
      </div>
      <div id="sns-body"></div>
    `;

    root.querySelectorAll('.subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPop();
        this.subTab = btn.dataset.sub;
        this.render(root);
      });
    });

    const body = root.querySelector('#sns-body');
    if (this.subTab === 'feed') this.renderFeed(body);
    else if (this.subTab === 'chat') this.renderChat(body);
    else this.renderFriends(body);
  }

  renderFeed(body) {
    const bgMap = Object.fromEntries(JOURNAL_BGS.map((b) => [b.id, b.file]));
    const emoMap = Object.fromEntries(EMO_LIST.map((e) => [e.id, e.file]));

    body.innerHTML = this.state.feed
      .map((post) => {
        const bgFile = bgMap[post.bgId] || JOURNAL_BGS[0].file;
        const liked = post.likes.includes(this.state.friendCode);
        const stickersHtml = (post.placed || [])
          .map(
            (st) => `
          <img class="feed-sticker" src="${emoMap[st.id] || './assets/emo/love1.png'}" alt="${st.id}"
            style="left:${st.x}%; top:${st.y}%; transform:translate(-50%,-50%) scale(${(st.scale || 1) * 0.72});" />
        `
          )
          .join('');

        const commentsHtml = (post.comments || [])
          .map((c) => `<div class="feed-comment"><strong>${this.esc(c.author)}</strong> ${this.esc(c.text)}</div>`)
          .join('');

        return `
          <article class="glass-card feed-card">
            <div class="feed-head">
              <div class="feed-author">
                <img src="./assets/emo/love1.png" class="feed-avatar" alt="" />
                <div>
                  <strong>${this.esc(post.author)}</strong>
                  <span class="feed-code">${this.esc(post.authorCode || 'HEARTBEAR')}</span>
                </div>
              </div>
              <span class="feed-time">${new Date(post.createdAt).toLocaleDateString()}</span>
            </div>
            <div class="feed-letter" style="background-image:url('${bgFile}')">
              ${stickersHtml}
              <div class="feed-letter-msg">${this.esc(post.message)}</div>
            </div>
            <div class="feed-actions">
              <button type="button" class="like-btn ${liked ? 'liked' : ''}" data-like="${post.id}">
                ${liked ? '💗' : '🤍'} ${this.t('likeBtn')} ${post.likes.length}
              </button>
            </div>
            ${commentsHtml ? `<div class="feed-comments">${commentsHtml}</div>` : ''}
            <form class="feed-comment-form" data-cform="${post.id}">
              <input type="text" class="pink-input small" placeholder="${this.t('commentPlaceholder')}" maxlength="60" />
              <button type="submit" class="btn-soft small">${this.t('sendBtn')}</button>
            </form>
          </article>
        `;
      })
      .join('');

    body.querySelectorAll('[data-like]').forEach((btn) => {
      btn.addEventListener('click', () => this.toggleLike(btn.dataset.like));
    });

    body.querySelectorAll('[data-cform]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input');
        this.addComment(form.dataset.cform, input.value);
        input.value = '';
      });
    });
  }

  renderChat(body) {
    if (!this.activeFriend) {
      body.innerHTML = `
        <div class="glass-card empty-sns">
          <img src="./assets/emo/tel.png" alt="Heartbear" class="empty-emo" />
          <p>${this.t('noFriendsHint')}</p>
          <button type="button" class="btn-primary" id="go-add-friend">👯 ${this.t('snsFriendsTab')}</button>
        </div>
      `;
      body.querySelector('#go-add-friend').addEventListener('click', () => {
        this.subTab = 'friends';
        this.render(this.root);
      });
      return;
    }

    const isOnline = !!this.connections[this.activeFriend]?.open;
    const msgs = this.state.chats[this.activeFriend] || [];
    const friendName = this.state.friendNames[this.activeFriend] || this.activeFriend;

    body.innerHTML = `
      <div class="glass-card chat-shell">
        <div class="chat-header">
          <div>
            <span class="status-dot ${isOnline ? 'online' : ''}"></span>
            <strong>${this.esc(friendName)}</strong>
            <span class="feed-code">${this.activeFriend}</span>
          </div>
          <button type="button" class="btn-soft small" id="btn-send-gift">${this.t('sendGift')}</button>
        </div>
        <div class="chat-messages" id="chat-messages">
          ${msgs
            .map((m) => {
              const mine = m.sender === this.state.friendCode;
              return `
                <div class="chat-bubble ${mine ? 'mine' : 'theirs'}">
                  ${m.emo ? `<img src="${m.emo}" class="chat-emo" alt="sticker" />` : ''}
                  ${m.text ? `<div>${this.esc(m.text)}</div>` : ''}
                </div>
              `;
            })
            .join('')}
        </div>
        ${
          this.showEmoPicker
            ? `<div class="emo-picker">
                ${EMO_LIST.map(
                  (e) => `<button type="button" class="emo-btn" data-emo="${e.file}"><img src="${e.file}" alt="${e.label}" /></button>`
                ).join('')}
              </div>`
            : ''
        }
        <form class="chat-input-row" id="chat-form">
          <button type="button" class="btn-soft small" id="btn-toggle-emo">🐻</button>
          <input type="text" class="pink-input small" id="chat-input" placeholder="${this.t('chatPlaceholder')}" maxlength="120" />
          <button type="submit" class="btn-primary small">${this.t('sendBtn')}</button>
        </form>
      </div>
    `;

    const msgBox = body.querySelector('#chat-messages');
    msgBox.scrollTop = msgBox.scrollHeight;

    body.querySelector('#btn-send-gift').addEventListener('click', () => this.sendGift());
    body.querySelector('#btn-toggle-emo').addEventListener('click', () => {
      this.showEmoPicker = !this.showEmoPicker;
      this.renderChat(body);
    });
    body.querySelectorAll('[data-emo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.showEmoPicker = false;
        this.sendChat('', btn.dataset.emo);
      });
    });
    body.querySelector('#chat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = body.querySelector('#chat-input');
      if (input.value.trim()) {
        this.sendChat(input.value.trim());
        input.value = '';
      }
    });
  }

  renderFriends(body) {
    body.innerHTML = `
      <div class="glass-card my-code-card">
        <div class="studio-section-label">${this.t('nicknameLabel')}</div>
        <input type="text" id="nick-input" class="pink-input small" maxlength="16" value="${this.esc(this.state.nickname)}" />
        <div class="studio-section-label" style="margin-top:10px">${this.t('myCodeLabel')}</div>
        <div class="code-display">${this.state.friendCode}</div>
        <div class="code-actions">
          <button type="button" class="btn-soft small" id="btn-copy-code">📋 ${this.t('copyCode')}</button>
          <button type="button" class="btn-primary small" id="btn-copy-invite">💌 ${this.t('copyInvite')}</button>
        </div>
      </div>

      <div class="glass-card connect-card">
        <form id="connect-form" class="connect-row">
          <input type="text" id="friend-code-input" class="pink-input small" placeholder="${this.t('friendPlaceholder')}" />
          <button type="submit" class="btn-primary small">${this.t('connectBtn')}</button>
        </form>
        <p class="hint-text">${this.t('noFriendsHint')}</p>
        <div class="friend-list">
          ${this.state.friends
            .map((code) => {
              const on = !!this.connections[code]?.open;
              return `
                <div class="friend-row">
                  <div>
                    <span class="status-dot ${on ? 'online' : ''}"></span>
                    <strong>${this.esc(this.state.friendNames[code] || code)}</strong>
                    <span class="feed-code">${code}</span>
                  </div>
                  <button type="button" class="btn-soft small" data-open-chat="${code}">💬</button>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    body.querySelector('#nick-input').addEventListener('change', (e) => {
      this.state.nickname = e.target.value.trim() || this.t('defaultNick');
      this.saveState();
    });

    body.querySelector('#btn-copy-code').addEventListener('click', () => {
      navigator.clipboard?.writeText(this.state.friendCode).catch(() => {});
      sound.playPop();
      this.onToast(this.t('toastCopied'));
    });

    body.querySelector('#btn-copy-invite').addEventListener('click', () => {
      const link = `${location.origin}${location.pathname}?friend=${this.state.friendCode}`;
      navigator.clipboard?.writeText(link).catch(() => {});
      sound.playChime();
      this.onToast(this.t('toastCopied'));
    });

    body.querySelector('#connect-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = body.querySelector('#friend-code-input').value;
      this.connectFriend(val);
    });

    body.querySelectorAll('[data-open-chat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeFriend = btn.dataset.openChat;
        this.connectFriend(this.activeFriend, true);
        this.subTab = 'chat';
        this.render(this.root);
      });
    });
  }

  esc(s) {
    return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
}

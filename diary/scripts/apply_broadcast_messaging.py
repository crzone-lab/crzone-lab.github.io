#!/usr/bin/env python3
"""
Fruit Rabbit Days - Broadcast Messaging Implementation
Adds multi-recipient direct broadcast messaging for Rabbit Chat (토끼톡).
"""

import sys
import os

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(BASE_DIR, "index.html")

def apply():
    with open(INDEX_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    # =========================================================================
    # 1. State & Recipient Management Helpers
    # =========================================================================
    old_state = '''      // 🌟 기억되어 있는 친구 코드 목록 (로컬스토리지 보관)
      const [recentFriendCodes, setRecentFriendCodes] = useState(() => {
        const saved = localStorage.getItem('fr_recent_friends');
        if (saved) {
          try { return JSON.parse(saved); } catch(e) {}
        }
        const lastFriend = localStorage.getItem('fr_last_connected_friend');
        return lastFriend ? [lastFriend] : [];
      });

      const saveFriendCodeToRecent = (code) => {
        if (!code) return;
        const normalized = code.trim().toUpperCase();
        setRecentFriendCodes(prev => {
          const filtered = prev.filter(c => c !== normalized);
          const next = [normalized, ...filtered].slice(0, 5);
          try {
            localStorage.setItem('fr_recent_friends', JSON.stringify(next));
            localStorage.setItem('fr_last_connected_friend', normalized);
          } catch(e) {}
          return next;
        });
      };

      const removeRecentFriendCode = (code) => {
        setRecentFriendCodes(prev => {
          const next = prev.filter(c => c !== code);
          try { localStorage.setItem('fr_recent_friends', JSON.stringify(next)); } catch(e) {}
          return next;
        });
      };'''

    new_state = '''      // 🌟 기억되어 있는 친구 코드 목록 (로컬스토리지 보관)
      const [recentFriendCodes, setRecentFriendCodes] = useState(() => {
        const saved = localStorage.getItem('fr_recent_friends');
        if (saved) {
          try { return JSON.parse(saved); } catch(e) {}
        }
        const lastFriend = localStorage.getItem('fr_last_connected_friend');
        return lastFriend ? [lastFriend] : [];
      });

      const saveFriendCodeToRecent = (code) => {
        if (!code) return;
        const normalized = code.trim().toUpperCase();
        setRecentFriendCodes(prev => {
          const filtered = prev.filter(c => c !== normalized);
          const next = [normalized, ...filtered].slice(0, 8);
          try {
            localStorage.setItem('fr_recent_friends', JSON.stringify(next));
            localStorage.setItem('fr_last_connected_friend', normalized);
          } catch(e) {}
          return next;
        });
      };

      const removeRecentFriendCode = (code) => {
        setRecentFriendCodes(prev => {
          const next = prev.filter(c => c !== code);
          try { localStorage.setItem('fr_recent_friends', JSON.stringify(next)); } catch(e) {}
          return next;
        });
      };

      // 👥 단체 문자(동보 발송) 관리 상태
      const [chatTab, setChatTab] = useState('direct'); // 'direct' (1:1 톡) | 'broadcast' (단체 문자)
      const [broadcastRecipients, setBroadcastRecipients] = useState(() => {
        const saved = localStorage.getItem('fr_broadcast_recipients');
        if (saved) {
          try { return JSON.parse(saved); } catch(e) {}
        }
        return [];
      });
      const [broadcastInput, setBroadcastInput] = useState('');
      const connectionsMapRef = useRef({});

      const addBroadcastRecipient = (codeRaw) => {
        if (!codeRaw) return;
        const parts = codeRaw.split(/[\s,;]+/).map(s => s.trim().toUpperCase()).filter(Boolean);
        if (parts.length === 0) return;

        setBroadcastRecipients(prev => {
          const set = new Set(prev);
          parts.forEach(p => {
            let code = p;
            if (!code.startsWith('FR-') && /^\d+$/.test(code)) {
              code = 'FR-' + code;
            }
            if (code !== myFriendCode) {
              set.add(code);
              saveFriendCodeToRecent(code);
              if (typeof getOrConnectPeer === 'function') {
                getOrConnectPeer(code);
              }
            }
          });
          const next = Array.from(set);
          try { localStorage.setItem('fr_broadcast_recipients', JSON.stringify(next)); } catch(e) {}
          return next;
        });
        setBroadcastInput('');
      };

      const removeBroadcastRecipient = (code) => {
        setBroadcastRecipients(prev => {
          const next = prev.filter(c => c !== code);
          try { localStorage.setItem('fr_broadcast_recipients', JSON.stringify(next)); } catch(e) {}
          return next;
        });
      };

      const toggleBroadcastRecipient = (code) => {
        const norm = code.trim().toUpperCase();
        if (norm === myFriendCode) return;
        setBroadcastRecipients(prev => {
          let next;
          if (prev.includes(norm)) {
            next = prev.filter(c => c !== norm);
          } else {
            saveFriendCodeToRecent(norm);
            if (typeof getOrConnectPeer === 'function') {
              getOrConnectPeer(norm);
            }
            next = [...prev, norm];
          }
          try { localStorage.setItem('fr_broadcast_recipients', JSON.stringify(next)); } catch(e) {}
          return next;
        });
      };

      const selectAllRecentForBroadcast = () => {
        const valid = recentFriendCodes.filter(c => c !== myFriendCode);
        setBroadcastRecipients(valid);
        try { localStorage.setItem('fr_broadcast_recipients', JSON.stringify(valid)); } catch(e) {}
        valid.forEach(c => {
          if (typeof getOrConnectPeer === 'function') {
            getOrConnectPeer(c);
          }
        });
      };

      const clearAllBroadcastRecipients = () => {
        setBroadcastRecipients([]);
        try { localStorage.removeItem('fr_broadcast_recipients'); } catch(e) {}
      };'''

    if old_state not in content:
        print("❌ Error: old_state block not found!")
        return False
    content = content.replace(old_state, new_state)

    # =========================================================================
    # 2. PeerJS connection mapping on incoming connection
    # =========================================================================
    old_incoming_peer = '''          // 상대방이 나에게 연결을 시도했을 때 (카톡처럼 소리 + 진동 + 시스템 푸시 알림)
          peer.on('connection', (conn) => {
            connRef.current = conn;
            setConnectedFriendId(conn.peer);
            setIsChatConnected(true);
            saveFriendCodeToRecent(conn.peer);
            
            // 띵동 차임벨 소리 & 진동
            SoundEngine.playChime();
            try {
              if ('vibrate' in navigator) {
                navigator.vibrate([200, 100, 200, 100, 400]);
              }
            } catch(e) {}

            // 카톡 스타일 시스템 알림창 (화면 꺼짐/다른 앱 사용 시)
            try {
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('🐰 [후르티데이] 1:1 토끼톡 연결!', {
                  body: `${conn.peer}님이 나와 1:1 토끼톡으로 연결되었습니다! 💬`,
                  icon: './assets/stickers/fr-01.png'
                });
              }
            } catch(e) {}

            // 인앱 상단 호출 배너
            setActiveAlarmNotification({
              title: '1:1 토끼톡 연결 알림 💬',
              time: '지금',
              memo: `${conn.peer}님과 실시간 연결되었습니다!`
            });

            conn.on('data', (data) => {
              handleReceiveP2PData(data);
            });

            conn.on('close', () => {
              setIsChatConnected(false);
              setConnectedFriendId(null);
            });
          });'''

    new_incoming_peer = '''          // 상대방이 나에게 연결을 시도했을 때 (카톡처럼 소리 + 진동 + 시스템 푸시 알림)
          peer.on('connection', (conn) => {
            connectionsMapRef.current[conn.peer] = conn;
            connRef.current = conn;
            setConnectedFriendId(conn.peer);
            setIsChatConnected(true);
            saveFriendCodeToRecent(conn.peer);
            
            // 띵동 차임벨 소리 & 진동
            SoundEngine.playChime();
            try {
              if ('vibrate' in navigator) {
                navigator.vibrate([200, 100, 200, 100, 400]);
              }
            } catch(e) {}

            // 카톡 스타일 시스템 알림창 (화면 꺼짐/다른 앱 사용 시)
            try {
              if ('Notification' in window && Notification.permission === 'granted') {
                new Notification('🐰 [후르티데이] 토끼톡 연결!', {
                  body: `${conn.peer}님이 나와 토끼톡으로 연결되었습니다! 💬`,
                  icon: './assets/stickers/fr-01.png'
                });
              }
            } catch(e) {}

            // 인앱 상단 호출 배너
            setActiveAlarmNotification({
              title: '토끼톡 연결 알림 💬',
              time: '지금',
              memo: `${conn.peer}님과 실시간 연결되었습니다!`
            });

            conn.on('data', (data) => {
              handleReceiveP2PData(data);
            });

            conn.on('close', () => {
              delete connectionsMapRef.current[conn.peer];
              if (connectedFriendId === conn.peer) {
                setIsChatConnected(false);
                setConnectedFriendId(null);
              }
            });
          });'''

    if old_incoming_peer not in content:
        print("❌ Error: old_incoming_peer block not found!")
        return False
    content = content.replace(old_incoming_peer, new_incoming_peer)

    # =========================================================================
    # 3. getOrConnectPeer, connectToFriend, sendChatMessage, sendNudge
    # =========================================================================
    old_p2p_methods = '''      // 친구에게 연결하기 (onConnectedCallback 지원)
      const connectToFriend = (codeOverride = null, onConnectedCallback = null) => {
        const target = (codeOverride || targetPeerId).trim().toUpperCase();
        if (!target) {
          alert('연결할 친구 코드를 입력해주세요!');
          return;
        }
        if (target === myFriendCode) {
          alert('자신의 친구 코드입니다. 다른 친구의 코드를 입력해주세요!');
          return;
        }
        if (!peerRef.current) {
          alert('P2P 연결 엔진이 준비 중입니다. 잠시 후 다시 시도해주세요.');
          return;
        }

        saveFriendCodeToRecent(target);
        SoundEngine.playPop();
        try {
          const conn = peerRef.current.connect(target);
          connRef.current = conn;

          conn.on('open', () => {
            setIsChatConnected(true);
            setConnectedFriendId(target);
            SoundEngine.playChime();
            try { Haptics.trigger('success'); } catch(e) {}
            // 첫 연결 알림 전송
            const nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
            conn.send({
              type: 'system',
              text: `🐰 [${myFriendCode}] 님과 1:1 토끼톡이 연결되었습니다!`,
              sender: myFriendCode,
              time: nowTime
            });

            // 콜백이 있으면 콜백 실행, 없으면 직관적 3가지 선택창 팝업 열기!
            if (onConnectedCallback) {
              onConnectedCallback(conn);
            } else {
              setIsActionChoiceModalOpen(true);
            }
          });

          conn.on('data', (data) => {
            handleReceiveP2PData(data);
          });

          conn.on('close', () => {
            setIsChatConnected(false);
            setConnectedFriendId(null);
          });
        } catch (err) {
          console.error('Connection error:', err);
          alert('친구 연결에 실패했습니다. 상대방이 접속해 있는지 확인해주세요.');
        }
      };

      // P2P 메시지 전송 (텍스트, 스티커 또는 감성 엽서)
      const sendChatMessage = (text = null, stickerFile = null, postcardImg = null) => {
        const content = text !== null ? text.trim() : null;
        if (!content && !stickerFile && !postcardImg) return;

        const nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
        const msgObj = {
          id: Date.now(),
          sender: myFriendCode,
          text: content,
          sticker: stickerFile,
          postcard: postcardImg,
          time: nowTime
        };

        setChatMessages(prev => {
          const next = [...prev, msgObj];
          try { localStorage.setItem('fr_chat_messages', JSON.stringify(next.slice(-50))); } catch(e) {}
          return next;
        });
        setChatInputText('');
        setChatStickerPickerOpen(false);
        SoundEngine.playPop();

        if (connRef.current && isChatConnected) {
          try {
            connRef.current.send(msgObj);
          } catch (e) {
            console.error('Send error:', e);
          }
        }
      };

      // 상대방으로부터 P2P 데이터 수신
      // 카톡 찌르기처럼 상대방 폰을 딩동~ 울리게 하는 호출(노크) 기능
      const sendNudge = () => {
        if (!connRef.current || !isChatConnected) {
          alert('상대방과 먼저 연결되어야 호출할 수 있습니다!');
          return;
        }
        const nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
        const nudgeObj = {
          id: Date.now(),
          type: 'nudge',
          sender: myFriendCode,
          text: '🔔 [띵동~!] 친구를 똑똑 호출했어요!',
          time: nowTime
        };
        try {
          connRef.current.send(nudgeObj);
          setChatMessages(prev => [...prev, nudgeObj]);
          SoundEngine.playPop();
          try { Haptics.trigger('medium'); } catch(e) {}
        } catch(e) {
          console.error('Nudge error:', e);
        }
      };'''

    new_p2p_methods = '''      // 다중 피어 연결 관리 (단체 문자 및 동보 발송 지원)
      const getOrConnectPeer = (code, onOpenCallback = null) => {
        const target = (code || '').trim().toUpperCase();
        if (!target || target === myFriendCode || !peerRef.current) return null;
        
        const existing = connectionsMapRef.current[target];
        if (existing && existing.open) {
          if (onOpenCallback) onOpenCallback(existing);
          return existing;
        }

        try {
          const conn = peerRef.current.connect(target);
          connectionsMapRef.current[target] = conn;

          conn.on('open', () => {
            saveFriendCodeToRecent(target);
            if (onOpenCallback) onOpenCallback(conn);
          });
          conn.on('data', (data) => {
            handleReceiveP2PData(data);
          });
          conn.on('close', () => {
            delete connectionsMapRef.current[target];
            if (connectedFriendId === target) {
              setIsChatConnected(false);
              setConnectedFriendId(null);
            }
          });
          conn.on('error', (e) => {
            console.warn('P2P peer connection error with', target, e);
          });
          return conn;
        } catch (err) {
          console.error('getOrConnectPeer error:', err);
          return null;
        }
      };

      // 친구에게 연결하기 (onConnectedCallback 지원)
      const connectToFriend = (codeOverride = null, onConnectedCallback = null) => {
        const target = (codeOverride || targetPeerId).trim().toUpperCase();
        if (!target) {
          alert('연결할 친구 코드를 입력해주세요!');
          return;
        }
        if (target === myFriendCode) {
          alert('자신의 친구 코드입니다. 다른 친구의 코드를 입력해주세요!');
          return;
        }
        if (!peerRef.current) {
          alert('P2P 연결 엔진이 준비 중입니다. 잠시 후 다시 시도해주세요.');
          return;
        }

        saveFriendCodeToRecent(target);
        SoundEngine.playPop();
        try {
          const conn = peerRef.current.connect(target);
          connRef.current = conn;
          connectionsMapRef.current[target] = conn;

          conn.on('open', () => {
            setIsChatConnected(true);
            setConnectedFriendId(target);
            SoundEngine.playChime();
            try { Haptics.trigger('success'); } catch(e) {}
            // 첫 연결 알림 전송
            const nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
            conn.send({
              type: 'system',
              text: `🐰 [${myFriendCode}] 님과 1:1 토끼톡이 연결되었습니다!`,
              sender: myFriendCode,
              time: nowTime
            });

            // 콜백이 있으면 콜백 실행, 없으면 직관적 3가지 선택창 팝업 열기!
            if (onConnectedCallback) {
              onConnectedCallback(conn);
            } else {
              setIsActionChoiceModalOpen(true);
            }
          });

          conn.on('data', (data) => {
            handleReceiveP2PData(data);
          });

          conn.on('close', () => {
            delete connectionsMapRef.current[target];
            setIsChatConnected(false);
            setConnectedFriendId(null);
          });
        } catch (err) {
          console.error('Connection error:', err);
          alert('친구 연결에 실패했습니다. 상대방이 접속해 있는지 확인해주세요.');
        }
      };

      // P2P 메시지 전송 (텍스트, 스티커 또는 감성 엽서 - 1:1 및 단체 문자 동보 발송 지원)
      const sendChatMessage = (text = null, stickerFile = null, postcardImg = null) => {
        const content = text !== null ? text.trim() : null;
        if (!content && !stickerFile && !postcardImg) return;

        const isBroadcast = chatTab === 'broadcast';
        if (isBroadcast && broadcastRecipients.length === 0) {
          alert('문자를 보낼 친구 코드를 1명 이상 추가해주세요!');
          return;
        }

        const nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
        const recipientsList = isBroadcast 
          ? [...broadcastRecipients] 
          : (connectedFriendId ? [connectedFriendId] : (targetPeerId ? [targetPeerId] : []));

        const msgObj = {
          id: Date.now(),
          sender: myFriendCode,
          text: content,
          sticker: stickerFile,
          postcard: postcardImg,
          time: nowTime,
          isBroadcast: isBroadcast,
          recipients: recipientsList
        };

        setChatMessages(prev => {
          const next = [...prev, msgObj];
          try { localStorage.setItem('fr_chat_messages', JSON.stringify(next.slice(-50))); } catch(e) {}
          return next;
        });
        setChatInputText('');
        setChatStickerPickerOpen(false);
        SoundEngine.playPop();

        if (isBroadcast) {
          // 👥 단체 문자 동보 전송: 등록된 모든 친구에게 동시 전송
          let sentCount = 0;
          broadcastRecipients.forEach(targetCode => {
            saveFriendCodeToRecent(targetCode);
            const conn = connectionsMapRef.current[targetCode];
            if (conn && conn.open) {
              try { 
                conn.send(msgObj); 
                sentCount++;
              } catch(e) { 
                console.error('Broadcast send error to', targetCode, e); 
              }
            } else {
              getOrConnectPeer(targetCode, (openedConn) => {
                try { 
                  openedConn.send(msgObj); 
                } catch(e) { 
                  console.error('Broadcast delayed send error to', targetCode, e); 
                }
              });
            }
          });

          setActiveAlarmNotification({
            title: `👥 단체 문자 발송 완료! (${broadcastRecipients.length}명)`,
            time: '방금',
            memo: `${broadcastRecipients.join(', ')} 님에게 메시지를 동시 전송했습니다.`
          });
        } else {
          // 1:1 토끼톡 전송
          if (connRef.current && isChatConnected) {
            try {
              connRef.current.send(msgObj);
            } catch (e) {
              console.error('Send error:', e);
            }
          }
        }
      };

      // 상대방으로부터 P2P 데이터 수신
      // 카톡 찌르기처럼 상대방 폰을 딩동~ 울리게 하는 호출(노크) 기능 (단체 모드도 지원)
      const sendNudge = () => {
        const isBroadcast = chatTab === 'broadcast';
        if (isBroadcast) {
          if (broadcastRecipients.length === 0) {
            alert('호출할 친구 코드를 먼저 추가해주세요!');
            return;
          }
          const nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
          const nudgeObj = {
            id: Date.now(),
            type: 'nudge',
            sender: myFriendCode,
            text: `🔔 [띵동~!] ${broadcastRecipients.length}명의 친구들에게 똑똑 단체 호출을 보냈어요!`,
            time: nowTime,
            isBroadcast: true,
            recipients: [...broadcastRecipients]
          };
          broadcastRecipients.forEach(targetCode => {
            const conn = connectionsMapRef.current[targetCode];
            if (conn && conn.open) {
              try { conn.send(nudgeObj); } catch(e) {}
            } else {
              getOrConnectPeer(targetCode, (openedConn) => {
                try { openedConn.send(nudgeObj); } catch(e) {}
              });
            }
          });
          setChatMessages(prev => [...prev, nudgeObj]);
          SoundEngine.playPop();
          try { Haptics.trigger('medium'); } catch(e) {}
          return;
        }

        if (!connRef.current || !isChatConnected) {
          alert('상대방과 먼저 연결되어야 호출할 수 있습니다!');
          return;
        }
        const nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
        const nudgeObj = {
          id: Date.now(),
          type: 'nudge',
          sender: myFriendCode,
          text: '🔔 [띵동~!] 친구를 똑똑 호출했어요!',
          time: nowTime
        };
        try {
          connRef.current.send(nudgeObj);
          setChatMessages(prev => [...prev, nudgeObj]);
          SoundEngine.playPop();
          try { Haptics.trigger('medium'); } catch(e) {}
        } catch(e) {
          console.error('Nudge error:', e);
        }
      };'''

    if old_p2p_methods not in content:
        print("❌ Error: old_p2p_methods block not found!")
        return False
    content = content.replace(old_p2p_methods, new_p2p_methods)

    # =========================================================================
    # 4. Chat modal UI header & Mode Tabs & Broadcast Recipient Card
    # =========================================================================
    old_chat_modal_top = '''                {/* 모달 상단 헤더 */}
                <div className="flex items-center justify-between pb-3 border-b border-stone-200 shrink-0">
                  <div className="flex items-center gap-2">
                    <img src="./assets/stickers/fr-01.png" alt="토끼톡" className="w-7 h-7 object-contain drop-shadow" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-base font-black text-stone-800">1:1 토끼톡</h3>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                          P2P 다이렉트
                        </span>
                      </div>
                      {/* 둘만의 D-Day 표시 */}
                      <p className="text-[10px] text-stone-500 flex items-center gap-1">
                        <span>💖 {dDayEvent.title}</span>
                        <span className="font-extrabold text-rose-600">{getDDayText(dDayEvent.date)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* 1:1 무료 통화 버튼 (보이스톡 / 페이스톡) */}
                    {isChatConnected && (
                      <div className="flex items-center gap-1 mr-1">
                        <button
                          type="button"
                          onClick={() => startCall(false)}
                          title="1:1 무료 음성통화 (보이스톡)"
                          className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-extrabold text-[11px] rounded-xl shadow-xs cursor-pointer transition-all flex items-center gap-1"
                        >
                          <span>📞</span>
                          <span className="hidden sm:inline">보이스톡</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => startCall(true)}
                          title="1:1 실시간 영상통화 (페이스톡)"
                          className="px-2 py-1 bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-extrabold text-[11px] rounded-xl shadow-xs cursor-pointer transition-all flex items-center gap-1"
                        >
                          <span>📹</span>
                          <span className="hidden sm:inline">페이스톡</span>
                        </button>
                      </div>
                    )}

                    {/* 연결 상태 표시 뱃지 */}
                    <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border ${
                      isChatConnected 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                        : 'bg-amber-50 text-amber-700 border-amber-300'
                    }`}>
                      <span className={`w-2 h-2 rounded-full ${isChatConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`}></span>
                      <span>{isChatConnected ? '1:1 연결됨' : '대기 중'}</span>
                    </div>

                    <button 
                      onClick={() => setIsChatOpen(false)}
                      className="text-stone-400 hover:text-stone-700 p-1 rounded-full cursor-pointer ml-1"
                    >
                      <Icon name="x" className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* 내 친구 코드 및 공유 안내 카드 */}
                <div className="mt-2.5 p-2.5 bg-gradient-to-r from-rose-50 to-amber-50 rounded-2xl border border-rose-200 shrink-0">'''

    new_chat_modal_top = '''                {/* 모달 상단 헤더 */}
                <div className="flex items-center justify-between pb-2.5 border-b border-stone-200 shrink-0">
                  <div className="flex items-center gap-2">
                    <img src="./assets/stickers/fr-01.png" alt="토끼톡" className="w-7 h-7 object-contain drop-shadow" />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-base font-black text-stone-800">
                          {chatTab === 'broadcast' ? '👥 단체 문자 동보' : '1:1 토끼톡'}
                        </h3>
                        <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full border ${
                          chatTab === 'broadcast' 
                            ? 'bg-pink-100 text-pink-700 border-pink-200' 
                            : 'bg-rose-100 text-rose-700 border-rose-200'
                        }`}>
                          {chatTab === 'broadcast' ? `${broadcastRecipients.length}명 수신` : 'P2P 다이렉트'}
                        </span>
                      </div>
                      {/* 둘만의 D-Day 표시 */}
                      <p className="text-[10px] text-stone-500 flex items-center gap-1">
                        <span>💖 {dDayEvent.title}</span>
                        <span className="font-extrabold text-rose-600">{getDDayText(dDayEvent.date)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* 1:1 무료 통화 버튼 (보이스톡 / 페이스톡) - 1:1 모드일 때만 제공 */}
                    {chatTab === 'direct' && isChatConnected && (
                      <div className="flex items-center gap-1 mr-1">
                        <button
                          type="button"
                          onClick={() => startCall(false)}
                          title="1:1 무료 음성통화 (보이스톡)"
                          className="px-2 py-1 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-extrabold text-[11px] rounded-xl shadow-xs cursor-pointer transition-all flex items-center gap-1"
                        >
                          <span>📞</span>
                          <span className="hidden sm:inline">보이스톡</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => startCall(true)}
                          title="1:1 실시간 영상통화 (페이스톡)"
                          className="px-2 py-1 bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-extrabold text-[11px] rounded-xl shadow-xs cursor-pointer transition-all flex items-center gap-1"
                        >
                          <span>📹</span>
                          <span className="hidden sm:inline">페이스톡</span>
                        </button>
                      </div>
                    )}

                    {/* 연결 상태 표시 뱃지 */}
                    {chatTab === 'direct' ? (
                      <div className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border ${
                        isChatConnected 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                          : 'bg-amber-50 text-amber-700 border-amber-300'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${isChatConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`}></span>
                        <span>{isChatConnected ? '1:1 연결됨' : '대기 중'}</span>
                      </div>
                    ) : (
                      <div className="px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border bg-pink-50 text-pink-700 border-pink-300">
                        <span className="w-2 h-2 rounded-full bg-pink-500"></span>
                        <span>{broadcastRecipients.length}명 선택됨</span>
                      </div>
                    )}

                    <button 
                      onClick={() => setIsChatOpen(false)}
                      className="text-stone-400 hover:text-stone-700 p-1 rounded-full cursor-pointer ml-1"
                    >
                      <Icon name="x" className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* 1:1 토끼톡 vs 👥 단체 문자 모드 전환 탭 */}
                <div className="flex items-center gap-1.5 mt-2 bg-stone-200/70 p-1 rounded-2xl shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setChatTab('direct');
                      SoundEngine.playPop();
                    }}
                    className={`flex-1 py-1.5 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      chatTab === 'direct'
                        ? 'bg-white text-rose-600 shadow-sm border border-stone-200/80 scale-[1.01]'
                        : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    <span>💬 1:1 토끼톡</span>
                    {isChatConnected && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChatTab('broadcast');
                      SoundEngine.playPop();
                    }}
                    className={`flex-1 py-1.5 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      chatTab === 'broadcast'
                        ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-sm scale-[1.01]'
                        : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    <span>👥 단체 문자 (동보 발송)</span>
                    <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                      chatTab === 'broadcast' ? 'bg-white text-rose-600' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {broadcastRecipients.length}명
                    </span>
                  </button>
                </div>

                {/* 👥 단체 문자 모드: 수신자 관리 카드 */}
                {chatTab === 'broadcast' && (
                  <div className="mt-2 p-2.5 bg-gradient-to-r from-rose-50 via-pink-50 to-amber-50 rounded-2xl border border-rose-200 shrink-0 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-rose-800">
                          👥 수신 친구 목록 ({broadcastRecipients.length}명)
                        </span>
                        <span className="text-[10px] text-stone-500 font-medium hidden sm:inline">
                          동일한 문자·스티커·엽서 동시 전송
                        </span>
                      </div>
                      {broadcastRecipients.length > 0 && (
                        <button
                          type="button"
                          onClick={clearAllBroadcastRecipients}
                          className="text-[10px] text-rose-600 hover:text-rose-800 font-bold underline cursor-pointer"
                        >
                          전체 해제
                        </button>
                      )}
                    </div>

                    {/* 선택된 수신자 칩 태그 */}
                    {broadcastRecipients.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 max-h-16 overflow-y-auto p-1.5 bg-white/90 rounded-xl border border-rose-100">
                        {broadcastRecipients.map(code => (
                          <span
                            key={code}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-100 text-rose-800 border border-rose-300 font-mono text-[11px] font-bold shadow-xs"
                          >
                            <span>{code}</span>
                            <button
                              type="button"
                              onClick={() => removeBroadcastRecipient(code)}
                              className="hover:text-red-700 cursor-pointer font-black text-xs ml-0.5"
                              title="수신자 제거"
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div className="text-[11px] text-stone-500 bg-white/70 p-2 rounded-xl border border-dashed border-rose-200 text-center">
                        아래에 친구 코드를 입력하거나 기억된 친구를 터치해 수신자를 추가하세요 🐰
                      </div>
                    )}

                    {/* 여러 명 코드 직접 입력 (쉼표, 공백, 줄바꿈 다중 입력 지원) */}
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={broadcastInput}
                        onChange={(e) => setBroadcastInput(e.target.value.toUpperCase())}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            addBroadcastRecipient(broadcastInput);
                          }
                        }}
                        placeholder="친구 코드 입력 (쉼표로 여러 명 가능: FR-1234, FR-5678)"
                        className="flex-1 px-3 py-1.5 bg-white text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-400 font-mono font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => addBroadcastRecipient(broadcastInput)}
                        className="px-3.5 py-1.5 bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-black text-xs rounded-xl shadow cursor-pointer transition-all whitespace-nowrap"
                      >
                        추가 ＋
                      </button>
                    </div>

                    {/* 최근 기억된 친구 빠른 다중 선택 */}
                    {recentFriendCodes.length > 0 && (
                      <div className="pt-1.5 border-t border-rose-200/60 flex items-center justify-between text-[11px] flex-wrap gap-1">
                        <span className="font-bold text-stone-600 text-[10px]">기억된 친구 빠른 선택:</span>
                        <div className="flex items-center gap-1 flex-wrap">
                          {recentFriendCodes.filter(c => c !== myFriendCode).map(code => {
                            const isSelected = broadcastRecipients.includes(code);
                            return (
                              <button
                                key={code}
                                type="button"
                                onClick={() => toggleBroadcastRecipient(code)}
                                className={`px-2 py-0.5 rounded-lg font-mono text-[10px] font-bold border transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-rose-500 text-white border-rose-600 shadow-xs'
                                    : 'bg-white text-stone-700 border-stone-300 hover:bg-rose-50'
                                }`}
                              >
                                {isSelected ? '✓ ' : '+ '}{code}
                              </button>
                            );
                          })}
                          <button
                            type="button"
                            onClick={selectAllRecentForBroadcast}
                            className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 cursor-pointer"
                          >
                            모두 선택
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 내 친구 코드 및 공유 안내 카드 (1:1 모드일 때 표시) */}
                {chatTab === 'direct' && (
                <div className="mt-2 p-2.5 bg-gradient-to-r from-rose-50 to-amber-50 rounded-2xl border border-rose-200 shrink-0">'''

    if old_chat_modal_top not in content:
        print("❌ Error: old_chat_modal_top block not found!")
        return False
    content = content.replace(old_chat_modal_top, new_chat_modal_top)

    # Close the condition for chatTab === 'direct' wrapping the old card
    old_card_end = '''                  {/* 상대방과 아직 연결되지 않은 경우: 상대 코드 입력창 */}
                  {!isChatConnected && (
                    <div className="mt-2 pt-2 border-t border-rose-100 flex items-center gap-1.5">
                      <input
                        type="text"
                        value={targetPeerId}
                        onChange={(e) => setTargetPeerId(e.target.value.toUpperCase())}
                        onKeyDown={(e) => { if (e.key === 'Enter') connectToFriend(); }}
                        placeholder="상대방 코드 입력 (예: FR-1234)"
                        className="flex-1 px-3 py-1.5 bg-white text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-400 font-mono font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => connectToFriend()}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-xs rounded-xl shadow cursor-pointer transition-all whitespace-nowrap"
                      >
                        연결하기 ⚡
                      </button>
                    </div>
                  )}
                </div>'''

    new_card_end = '''                  {/* 상대방과 아직 연결되지 않은 경우: 상대 코드 입력창 */}
                  {!isChatConnected && (
                    <div className="mt-2 pt-2 border-t border-rose-100 flex items-center gap-1.5">
                      <input
                        type="text"
                        value={targetPeerId}
                        onChange={(e) => setTargetPeerId(e.target.value.toUpperCase())}
                        onKeyDown={(e) => { if (e.key === 'Enter') connectToFriend(); }}
                        placeholder="상대방 코드 입력 (예: FR-1234)"
                        className="flex-1 px-3 py-1.5 bg-white text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-400 font-mono font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => connectToFriend()}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-black text-xs rounded-xl shadow cursor-pointer transition-all whitespace-nowrap"
                      >
                        연결하기 ⚡
                      </button>
                    </div>
                  )}
                </div>
                )}'''

    if old_card_end not in content:
        print("❌ Error: old_card_end block not found!")
        return False
    content = content.replace(old_card_end, new_card_end)

    # =========================================================================
    # 5. Message rendering: show broadcast badge
    # =========================================================================
    old_msg_render = '''                        <div className={`max-w-[78%] rounded-2xl px-3 py-2 text-xs shadow-xs ${
                          isMe 
                            ? 'bg-rose-500 text-white rounded-br-none' 
                            : 'bg-white border border-stone-200 text-stone-800 rounded-bl-none'
                        }`}>'''

    new_msg_render = '''                        {msg.isBroadcast && (
                          <div className={`mb-1 text-[10px] font-black px-2 py-0.5 rounded-lg border inline-flex items-center gap-1 shadow-2xs ${
                            isMe ? 'text-rose-600 bg-rose-50 border-rose-200' : 'text-stone-600 bg-stone-100 border-stone-200'
                          }`}>
                            <span>👥 단체 발송</span>
                            {msg.recipients && msg.recipients.length > 0 && (
                              <span className="font-mono text-[9px] text-rose-700 font-bold">({msg.recipients.length}명)</span>
                            )}
                          </div>
                        )}
                        <div className={`max-w-[78%] rounded-2xl px-3 py-2 text-xs shadow-xs ${
                          isMe 
                            ? 'bg-rose-500 text-white rounded-br-none' 
                            : 'bg-white border border-stone-200 text-stone-800 rounded-bl-none'
                        }`}>'''

    if old_msg_render not in content:
        print("❌ Error: old_msg_render block not found!")
        return False
    content = content.replace(old_msg_render, new_msg_render, 1)

    # =========================================================================
    # 6. Bottom input placeholder & send button
    # =========================================================================
    old_bottom_bar = '''                  <input
                    type="text"
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        sendChatMessage(chatInputText);
                      }
                    }}
                    placeholder={isChatConnected ? "메시지를 입력하세요..." : "메시지 입력 (상대방 연결 시 전송)"}
                    className="flex-1 px-3.5 py-2 bg-white text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                  />

                  <button
                    type="button"
                    onClick={() => sendChatMessage(chatInputText)}
                    disabled={!chatInputText.trim()}
                    className="px-4 py-2 bg-rose-500 hover:bg-rose-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-xs rounded-xl shadow active:scale-95 cursor-pointer transition-all"
                  >
                    전송
                  </button>'''

    new_bottom_bar = '''                  <input
                    type="text"
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        sendChatMessage(chatInputText);
                      }
                    }}
                    placeholder={
                      chatTab === 'broadcast'
                        ? (broadcastRecipients.length > 0 
                            ? `${broadcastRecipients.length}명에게 단체 문자 입력...` 
                            : "친구 코드를 먼저 추가해주세요")
                        : (isChatConnected 
                            ? "메시지를 입력하세요..." 
                            : "메시지 입력 (상대방 연결 시 전송)")
                    }
                    className="flex-1 px-3.5 py-2 bg-white text-xs rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                  />

                  <button
                    type="button"
                    onClick={() => sendChatMessage(chatInputText)}
                    disabled={!chatInputText.trim() || (chatTab === 'broadcast' && broadcastRecipients.length === 0)}
                    className="px-3.5 py-2 bg-rose-500 hover:bg-rose-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-black text-xs rounded-xl shadow active:scale-95 cursor-pointer transition-all whitespace-nowrap"
                  >
                    {chatTab === 'broadcast' ? `단체전송 (${broadcastRecipients.length})` : '전송'}
                  </button>'''

    if old_bottom_bar not in content:
        print("❌ Error: old_bottom_bar block not found!")
        return False
    content = content.replace(old_bottom_bar, new_bottom_bar)

    # =========================================================================
    # 7. Quick Contact Modal (isQuickContactModalOpen) shortcut for broadcast
    # =========================================================================
    old_quick_modal = '''                {/* 헤더 */}
                <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">
                      {quickTargetAction === 'chat' ? '💬' : quickTargetAction === 'voice' ? '📞' : '📹'}
                    </span>
                    <div>
                      <h3 className="text-sm font-black text-stone-800">
                        {quickTargetAction === 'chat' ? '1:1 문자 보내기' : quickTargetAction === 'voice' ? '1:1 보이스톡 걸기' : '1:1 페이스톡 걸기'}
                      </h3>
                      <p className="text-[10px] text-stone-500 font-medium">
                        대화할 친구 코드를 선택하거나 입력하세요
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsQuickContactModalOpen(false)}
                    className="text-stone-400 hover:text-stone-700 p-1 rounded-full cursor-pointer"
                  >
                    <Icon name="x" className="w-5 h-5" />
                  </button>
                </div>

                {/* 기억되어 있는 친구 코드 목록 */}'''

    new_quick_modal = '''                {/* 헤더 */}
                <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">
                      {quickTargetAction === 'chat' ? '💬' : quickTargetAction === 'voice' ? '📞' : '📹'}
                    </span>
                    <div>
                      <h3 className="text-sm font-black text-stone-800">
                        {quickTargetAction === 'chat' ? '1:1 문자 보내기' : quickTargetAction === 'voice' ? '1:1 보이스톡 걸기' : '1:1 페이스톡 걸기'}
                      </h3>
                      <p className="text-[10px] text-stone-500 font-medium">
                        대화할 친구 코드를 선택하거나 입력하세요
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsQuickContactModalOpen(false)}
                    className="text-stone-400 hover:text-stone-700 p-1 rounded-full cursor-pointer"
                  >
                    <Icon name="x" className="w-5 h-5" />
                  </button>
                </div>

                {/* 문자(톡)일 때 여러 명 동시 발송 바로가기 안내 */}
                {quickTargetAction === 'chat' && (
                  <div className="my-2.5 p-2.5 bg-gradient-to-r from-rose-50 to-pink-50 rounded-2xl border border-rose-200 flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-1.5">
                      <span className="text-lg">👥</span>
                      <div>
                        <p className="text-xs font-black text-rose-800">여러 친구에게 동시 발송</p>
                        <p className="text-[10px] text-stone-500">한 번에 단체 문자를 보낼 수 있어요</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsQuickContactModalOpen(false);
                        setHasStarted(true);
                        setChatTab('broadcast');
                        setIsChatOpen(true);
                        SoundEngine.playPop();
                      }}
                      className="px-2.5 py-1.5 bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-black text-[11px] rounded-xl shadow-xs cursor-pointer transition-all whitespace-nowrap"
                    >
                      단체 문자 🚀
                    </button>
                  </div>
                )}

                {/* 기억되어 있는 친구 코드 목록 */}'''

    if old_quick_modal not in content:
        print("❌ Error: old_quick_modal block not found!")
        return False
    content = content.replace(old_quick_modal, new_quick_modal)

    # Write out
    with open(INDEX_PATH, "w", encoding="utf-8") as f:
        f.write(content)

    print("🎉 Successfully applied broadcast messaging feature to index.html!")
    return True

if __name__ == "__main__":
    success = apply()
    if not success:
        sys.exit(1)

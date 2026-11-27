#!/usr/bin/env python3
"""
Fruit Rabbit Days - Samsung & Apple Notes Feature Integration
Adds:
1. Samsung Notes Audio Bookmark: 30-sec Voice Memo & Retro Cassette Tape Player Sticker
2. Apple Notes Interactive Checklist: To-Do with animated Rabbit Stamp (🐰 참 잘했어요!) & Haptics
Zero additional icons on the top bar - clean, intuitive inline notebook experience.
"""

import os
import sys

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INDEX_PATH = os.path.join(BASE_DIR, "index.html")

def apply():
    with open(INDEX_PATH, "r", encoding="utf-8") as f:
        content = f.read()

    # 1. Add stamp animation to <style>
    old_style_anchor = '''    /* 🏷️ 리얼 감성 마스킹 테이프 찢어진 단면 (Torn Sawtooth Edge) */'''
    new_style_anchor = '''    /* 🐰 토끼 도장 (참 잘했어요!) 쾅 애니메이션 */
    @keyframes stampBounce {
      0% {
        transform: scale(2.5) rotate(-14deg);
        opacity: 0;
      }
      60% {
        transform: scale(0.92) rotate(3deg);
        opacity: 1;
      }
      100% {
        transform: scale(1) rotate(0deg);
        opacity: 1;
      }
    }
    .stamp-bounce {
      animation: stampBounce 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
    }

    /* 🏷️ 리얼 감성 마스킹 테이프 찢어진 단면 (Torn Sawtooth Edge) */'''

    if old_style_anchor not in content:
        print("❌ Error: old_style_anchor not found")
        return False
    content = content.replace(old_style_anchor, new_style_anchor)

    # 2. Add Voice Memo States and Refs
    old_states = '''      // 작은 목표(TO-DO) 사용자 편집 및 추가 상태
      const [editingTodoIdx, setEditingTodoIdx] = useState(null);
      const [editingTodoText, setEditingTodoText] = useState('');
      const [newTodoInput, setNewTodoInput] = useState('');
      const [isAddingTodo, setIsAddingTodo] = useState(false);'''

    new_states = '''      // 작은 목표(TO-DO) 사용자 편집 및 추가 상태
      const [editingTodoIdx, setEditingTodoIdx] = useState(null);
      const [editingTodoText, setEditingTodoText] = useState('');
      const [newTodoInput, setNewTodoInput] = useState('');
      const [isAddingTodo, setIsAddingTodo] = useState(false);

      // 🎙️ [삼성노트 벤치마킹] 음성 메모(보이스 일기 & 레트로 카세트) 상태
      const [isRecordingVoice, setIsRecordingVoice] = useState(false);
      const [recordingSecs, setRecordingSecs] = useState(0);
      const [isPlayingVoice, setIsPlayingVoice] = useState(false);
      const mediaRecorderRef = useRef(null);
      const audioChunksRef = useRef([]);
      const recordingTimerRef = useRef(null);
      const recordingSecsRef = useRef(0);
      const voiceAudioRef = useRef(null);'''

    if old_states not in content:
        print("❌ Error: old_states not found")
        return False
    content = content.replace(old_states, new_states)

    # 3. Update loadDateEntry to support voiceMemo
    old_load_entry = '''          const existing = (entries && entries[targetDate]) || null;
          if (existing) {
            setDiaryEntry({
              date: targetDate,
              dateDisplay: existing.dateDisplay || displayStr,
              mood: existing.mood || 'happy',
              activities: Array.isArray(existing.activities) ? existing.activities : [],
              photo: existing.photo || null,
              note: existing.note || '',
              todos: Array.isArray(existing.todos) ? existing.todos : [],
              placedStickers: Array.isArray(existing.placedStickers) ? existing.placedStickers : []
            });
          } else {
            const newEntry = {
              date: targetDate,
              dateDisplay: displayStr,
              mood: 'happy',
              activities: ['study'],
              photo: null,
              note: `${displayStr}의 소중한 하루를 기록해보세요! 귀여운 스티커로 꾸밀 수 있어요 🍓✨`,
              todos: [
                { text: '오늘의 할 일 적기', done: false }
              ],
              placedStickers: []
            };'''

    new_load_entry = '''          const existing = (entries && entries[targetDate]) || null;
          if (existing) {
            setDiaryEntry({
              date: targetDate,
              dateDisplay: existing.dateDisplay || displayStr,
              mood: existing.mood || 'happy',
              activities: Array.isArray(existing.activities) ? existing.activities : [],
              photo: existing.photo || null,
              note: existing.note || '',
              todos: Array.isArray(existing.todos) ? existing.todos : [],
              placedStickers: Array.isArray(existing.placedStickers) ? existing.placedStickers : [],
              voiceMemo: existing.voiceMemo || null
            });
          } else {
            const newEntry = {
              date: targetDate,
              dateDisplay: displayStr,
              mood: 'happy',
              activities: ['study'],
              photo: null,
              note: `${displayStr}의 소중한 하루를 기록해보세요! 귀여운 스티커로 꾸밀 수 있어요 🍓✨`,
              todos: [
                { text: '오늘의 할 일 적기', done: false }
              ],
              placedStickers: [],
              voiceMemo: null
            };'''

    if old_load_entry not in content:
        print("❌ Error: old_load_entry not found")
        return False
    content = content.replace(old_load_entry, new_load_entry)

    # 4. Add Voice Memo Handlers (save, delete, record, play)
    old_todo_handlers = '''      // 새 작은 목표 추가
      const handleAddTodo = () => {
        if (!newTodoInput.trim()) return;
        const newTodos = [...(diaryEntry.todos || []), { text: newTodoInput.trim(), done: false }];
        const updatedEntry = { ...diaryEntry, todos: newTodos };
        setDiaryEntry(updatedEntry);
        setAllDiaryEntries(prev => {
          const updated = { ...(prev || {}), [diaryEntry.date]: updatedEntry };
          try { localStorage.setItem('fr_all_diary_entries', JSON.stringify(updated)); } catch(e) {}
          return updated;
        });
        setNewTodoInput('');
        setIsAddingTodo(false);
        SoundEngine.playPop();
      };'''

    new_todo_handlers = '''      // 새 작은 목표 추가
      const handleAddTodo = () => {
        if (!newTodoInput.trim()) return;
        const newTodos = [...(diaryEntry.todos || []), { text: newTodoInput.trim(), done: false }];
        const updatedEntry = { ...diaryEntry, todos: newTodos };
        setDiaryEntry(updatedEntry);
        setAllDiaryEntries(prev => {
          const updated = { ...(prev || {}), [diaryEntry.date]: updatedEntry };
          try { localStorage.setItem('fr_all_diary_entries', JSON.stringify(updated)); } catch(e) {}
          return updated;
        });
        setNewTodoInput('');
        setIsAddingTodo(false);
        SoundEngine.playPop();
        try { Haptics.trigger('light'); } catch(e) {}
      };

      // 🎙️ 음성 메모 저장 & 삭제 헬퍼
      const saveVoiceMemo = (audioDataUrl, duration) => {
        const nowTime = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
        const updatedVoice = {
          audioData: audioDataUrl,
          duration: duration || 1,
          recordedAt: nowTime
        };
        const updatedEntry = {
          ...diaryEntry,
          voiceMemo: updatedVoice
        };
        setDiaryEntry(updatedEntry);
        setAllDiaryEntries(prev => {
          const updated = { ...(prev || {}), [diaryEntry.date]: updatedEntry };
          try { localStorage.setItem('fr_all_diary_entries', JSON.stringify(updated)); } catch(e) {}
          return updated;
        });
        SoundEngine.playChime();
        try { Haptics.trigger('success'); } catch(e) {}
        setRibbonToast({
          color: 'pink',
          date: diaryEntry.date,
          text: `🎙️ ${duration || 1}초 보이스 일기가 저장되었습니다!`
        });
        setTimeout(() => setRibbonToast(null), 2500);
      };

      const deleteVoiceMemo = () => {
        if (voiceAudioRef.current) {
          try { voiceAudioRef.current.pause(); } catch(e) {}
          voiceAudioRef.current = null;
        }
        setIsPlayingVoice(false);
        const updatedEntry = { ...diaryEntry, voiceMemo: null };
        setDiaryEntry(updatedEntry);
        setAllDiaryEntries(prev => {
          const updated = { ...(prev || {}), [diaryEntry.date]: updatedEntry };
          try { localStorage.setItem('fr_all_diary_entries', JSON.stringify(updated)); } catch(e) {}
          return updated;
        });
        SoundEngine.playPop();
      };

      const startVoiceRecording = async () => {
        if (isRecordingVoice) return;
        try {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            alert('현재 브라우저 환경에서 마이크 녹음을 지원하지 않습니다.');
            return;
          }
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          audioChunksRef.current = [];
          
          let options = {};
          if (typeof MediaRecorder !== 'undefined') {
            if (MediaRecorder.isTypeSupported('audio/webm')) {
              options = { mimeType: 'audio/webm' };
            } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
              options = { mimeType: 'audio/mp4' };
            }
          }

          const recorder = new MediaRecorder(stream, options);
          mediaRecorderRef.current = recorder;

          recorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) {
              audioChunksRef.current.push(e.data);
            }
          };

          recorder.onstop = () => {
            try {
              stream.getTracks().forEach(track => track.stop());
            } catch(e) {}
            const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
            const reader = new FileReader();
            reader.onloadend = () => {
              const base64Data = reader.result;
              saveVoiceMemo(base64Data, recordingSecsRef.current);
            };
            reader.readAsDataURL(blob);
            setIsRecordingVoice(false);
            clearInterval(recordingTimerRef.current);
          };

          recorder.start();
          setIsRecordingVoice(true);
          setRecordingSecs(0);
          recordingSecsRef.current = 0;
          SoundEngine.playPop();
          try { Haptics.trigger('medium'); } catch(e) {}

          recordingTimerRef.current = setInterval(() => {
            setRecordingSecs(s => {
              const next = s + 1;
              recordingSecsRef.current = next;
              if (next >= 30) {
                stopVoiceRecording();
              }
              return next;
            });
          }, 1000);
        } catch (err) {
          console.error("Mic error:", err);
          alert("마이크 사용 권한을 허용해주세요!");
          setIsRecordingVoice(false);
          clearInterval(recordingTimerRef.current);
        }
      };

      const stopVoiceRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
          SoundEngine.playPop();
        }
        clearInterval(recordingTimerRef.current);
      };

      const togglePlayVoice = (audioData) => {
        if (!audioData) return;
        if (isPlayingVoice && voiceAudioRef.current) {
          try { voiceAudioRef.current.pause(); } catch(e) {}
          setIsPlayingVoice(false);
          return;
        }
        if (voiceAudioRef.current) {
          try { voiceAudioRef.current.pause(); } catch(e) {}
        }
        const audio = new Audio(audioData);
        voiceAudioRef.current = audio;
        audio.onended = () => setIsPlayingVoice(false);
        audio.onerror = () => setIsPlayingVoice(false);
        audio.play().then(() => {
          setIsPlayingVoice(true);
        }).catch(err => {
          console.error("Audio playback error:", err);
          setIsPlayingVoice(false);
        });
      };'''

    if old_todo_handlers not in content:
        print("❌ Error: old_todo_handlers not found")
        return False
    content = content.replace(old_todo_handlers, new_todo_handlers)

    # 5. Insert Voice Memo & Interactive Checklist into Page 1 (Daily View)
    old_page1_record = '''                              {/* 1. 오늘 기록 (심플한 박스 폼, 누르면 팝업) */}
                              <div className="mb-2.5">
                                <button 
                                  type="button"
                                  onClick={() => setIsModalOpen(true)}
                                  className="w-full py-2.5 px-3.5 bg-white/70 hover:bg-white/90 active:scale-[0.99] border border-stone-200 rounded-xl shadow-xs transition-all flex items-center justify-between text-left cursor-pointer group"
                                >
                                  <div className="flex items-center gap-2">
                                    <span className="text-base">📝</span>
                                    <span className="text-xs md:text-sm font-bold text-stone-800 group-hover:text-teal-700 transition-colors">
                                      {t("today_record")}
                                    </span>
                                  </div>
                                  <span className="text-[11px] text-stone-400 group-hover:text-stone-600 transition-colors font-medium">
                                    {diaryEntry.note ? t("edit") : t("write")}
                                  </span>
                                </button>
                              </div>'''

    new_page1_record = '''                              {/* 1. 오늘 기록 (심플한 박스 폼, 누르면 팝업) */}
                              <div className="mb-2.5">
                                <button 
                                  type="button"
                                  onClick={() => setIsModalOpen(true)}
                                  className="w-full py-2.5 px-3.5 bg-white/70 hover:bg-white/90 active:scale-[0.99] border border-stone-200 rounded-xl shadow-xs transition-all flex items-center justify-between text-left cursor-pointer group"
                                >
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="text-base shrink-0">📝</span>
                                    <div className="min-w-0">
                                      <span className="text-xs md:text-sm font-bold text-stone-800 group-hover:text-teal-700 transition-colors block">
                                        {t("today_record")}
                                      </span>
                                      {diaryEntry.note && (
                                        <p className="text-[11px] text-stone-500 truncate font-hand">
                                          “{diaryEntry.note}”
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <span className="text-[11px] text-stone-400 group-hover:text-stone-600 transition-colors font-medium shrink-0 ml-2">
                                    {diaryEntry.note ? t("edit") : t("write")}
                                  </span>
                                </button>
                              </div>

                              {/* 🎙️ [삼성노트 벤치마킹] 음성 메모 & 레트로 보이스 카세트 플레이어 */}
                              <div className="mb-2.5">
                                {isRecordingVoice ? (
                                  <div className="p-2.5 bg-rose-50 rounded-xl border-2 border-dashed border-rose-400 flex items-center justify-between gap-2 shadow-xs">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping shrink-0"></span>
                                      <span className="text-xs font-black text-rose-800 truncate">
                                        목소리 녹음 중...
                                      </span>
                                      <span className="text-xs font-mono font-black text-red-600 bg-white px-2 py-0.5 rounded-lg border border-red-200 shrink-0">
                                        00:{recordingSecs.toString().padStart(2, '0')}/00:30
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={stopVoiceRecording}
                                      className="px-3 py-1 bg-red-500 hover:bg-red-600 active:scale-95 text-white font-black text-xs rounded-xl shadow cursor-pointer transition-transform whitespace-nowrap"
                                    >
                                      ■ 완료
                                    </button>
                                  </div>
                                ) : diaryEntry.voiceMemo ? (
                                  <div className="p-2.5 bg-gradient-to-r from-pink-100 via-rose-50 to-amber-100 rounded-xl border-2 border-rose-300 shadow-xs flex items-center justify-between gap-2 relative overflow-hidden">
                                    {/* 카세트 테이프 릴 (회전 바퀴 2개) */}
                                    <div className="flex items-center gap-1 pl-1 shrink-0">
                                      <div className={`w-5 h-5 rounded-full border border-stone-600 bg-stone-100 flex items-center justify-center text-[8px] shadow-inner ${isPlayingVoice ? 'animate-spin' : ''}`}>
                                        ⚙️
                                      </div>
                                      <div className="w-3 h-1 bg-stone-700/60 rounded-full"></div>
                                      <div className={`w-5 h-5 rounded-full border border-stone-600 bg-stone-100 flex items-center justify-center text-[8px] shadow-inner ${isPlayingVoice ? 'animate-spin' : ''}`}>
                                        ⚙️
                                      </div>
                                    </div>

                                    {/* 카세트 라벨 */}
                                    <div className="flex-1 min-w-0 px-1">
                                      <div className="flex items-center gap-1">
                                        <span className="text-xs font-black text-rose-900 truncate">
                                          📼 보이스 일기
                                        </span>
                                        <span className="text-[10px] font-mono font-bold text-stone-600 bg-white/90 px-1.5 py-0.2 rounded border border-rose-200">
                                          {diaryEntry.voiceMemo.duration || 0}초
                                        </span>
                                      </div>
                                      <span className="text-[9px] text-stone-500 block truncate">
                                        {diaryEntry.voiceMemo.recordedAt ? `${diaryEntry.voiceMemo.recordedAt} 녹음됨` : '하루의 소리'}
                                      </span>
                                    </div>

                                    {/* 재생/정지 & 삭제 버튼 */}
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => togglePlayVoice(diaryEntry.voiceMemo.audioData)}
                                        className="px-2.5 py-1 bg-rose-500 hover:bg-rose-600 active:scale-95 text-white font-extrabold text-xs rounded-xl shadow-xs cursor-pointer transition-transform flex items-center gap-1 whitespace-nowrap"
                                      >
                                        <span>{isPlayingVoice ? '⏸' : '▶'}</span>
                                        <span>{isPlayingVoice ? '정지' : '듣기'}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={deleteVoiceMemo}
                                        title="음성 메모 삭제"
                                        className="p-1 text-stone-400 hover:text-rose-600 cursor-pointer transition-colors"
                                      >
                                        ✕
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={startVoiceRecording}
                                    title="30초 목소리 일기 녹음하기"
                                    className="w-full py-2 px-3 bg-gradient-to-r from-rose-50/80 via-pink-50/80 to-amber-50/80 hover:from-rose-100 hover:to-amber-100 active:scale-[0.99] border border-rose-200/80 rounded-xl shadow-2xs transition-all flex items-center justify-between text-left cursor-pointer group"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className="text-base group-hover:scale-110 transition-transform">🎙️</span>
                                      <div>
                                        <span className="text-xs font-bold text-rose-900 block">
                                          목소리 일기 녹음 (30초)
                                        </span>
                                        <span className="text-[10px] text-stone-400 block">
                                          터치하여 하루의 소리나 목소리를 남겨보세요
                                        </span>
                                      </div>
                                    </div>
                                    <span className="px-2.5 py-1 bg-rose-500 group-hover:bg-rose-600 text-white text-[10px] font-black rounded-lg shadow-xs whitespace-nowrap">
                                      녹음 🎤
                                    </span>
                                  </button>
                                )}
                              </div>

                              {/* 📋 [애플메모 벤치마킹] 오늘의 체크리스트 & 토끼 도장 */}
                              <div className="mb-2.5 p-3 bg-white/75 rounded-2xl border border-stone-200/90 shadow-xs">
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-sm">📋</span>
                                    <span className="text-xs md:text-sm font-bold text-stone-800">
                                      오늘의 체크리스트
                                    </span>
                                    {(() => {
                                      const todos = diaryEntry.todos || [];
                                      const doneCount = todos.filter(t => t.done).length;
                                      return (
                                        <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.2 rounded-full border border-rose-200 font-mono">
                                          {doneCount}/{todos.length}
                                        </span>
                                      );
                                    })()}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setIsAddingTodo(prev => !prev)}
                                    className="text-[11px] font-bold text-rose-600 hover:text-rose-800 flex items-center gap-0.5 cursor-pointer"
                                  >
                                    <span>{isAddingTodo ? '✕ 닫기' : '＋ 추가'}</span>
                                  </button>
                                </div>

                                {/* 할 일 인라인 추가 입력창 */}
                                {isAddingTodo && (
                                  <div className="flex items-center gap-1.5 mb-2.5 animate-in fade-in duration-150">
                                    <input
                                      type="text"
                                      value={newTodoInput}
                                      onChange={(e) => setNewTodoInput(e.target.value)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleAddTodo();
                                      }}
                                      placeholder="오늘 꼭 할 일을 적어보세요..."
                                      className="flex-1 px-3 py-1.5 bg-white text-xs rounded-xl border border-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-400 font-medium"
                                      autoFocus
                                    />
                                    <button
                                      type="button"
                                      onClick={handleAddTodo}
                                      disabled={!newTodoInput.trim()}
                                      className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white font-black text-xs rounded-xl shadow cursor-pointer transition-all whitespace-nowrap"
                                    >
                                      추가
                                    </button>
                                  </div>
                                )}

                                {/* 체크리스트 목록 */}
                                <div className="space-y-1.5">
                                  {(!diaryEntry.todos || diaryEntry.todos.length === 0) ? (
                                    <div className="p-2 text-center text-[11px] text-stone-400 bg-stone-50/60 rounded-xl border border-dashed border-stone-200">
                                      오늘 할 일을 추가하고 귀여운 토끼 도장을 받아보세요 🥕
                                    </div>
                                  ) : (
                                    diaryEntry.todos.map((todo, idx) => {
                                      const isDone = todo.done;
                                      return (
                                        <div
                                          key={idx}
                                          className={`group p-2 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                                            isDone 
                                              ? 'bg-rose-50/40 border-rose-200/60' 
                                              : 'bg-white border-stone-200/80 hover:border-amber-300 hover:bg-amber-50/30'
                                          }`}
                                        >
                                          {/* 체크 버튼 & 텍스트 */}
                                          <div 
                                            onClick={() => handleToggleTodo(idx)}
                                            className="flex-1 flex items-center gap-2 cursor-pointer select-none min-w-0"
                                          >
                                            <button
                                              type="button"
                                              className={`w-5 h-5 rounded-lg flex items-center justify-center text-xs font-black transition-all shrink-0 ${
                                                isDone 
                                                  ? 'bg-rose-500 text-white shadow-xs scale-105' 
                                                  : 'border-2 border-stone-300 hover:border-rose-400 bg-stone-50'
                                              }`}
                                            >
                                              {isDone ? '✓' : ''}
                                            </button>

                                            <span className={`text-xs font-medium truncate ${
                                              isDone ? 'line-through text-stone-400' : 'text-stone-800'
                                            }`}>
                                              {todo.text}
                                            </span>

                                            {/* 완료 시 토끼 도장 쾅! */}
                                            {isDone && (
                                              <span className="stamp-bounce shrink-0 px-1.5 py-0.2 rounded-md bg-rose-100 text-rose-700 border border-rose-300 text-[10px] font-black inline-flex items-center gap-0.5 shadow-2xs">
                                                <span>🐰</span>
                                                <span>참 잘했어요!</span>
                                              </span>
                                            )}
                                          </div>

                                          {/* 삭제 버튼 */}
                                          <button
                                            type="button"
                                            onClick={(e) => {
                                              e.stopPropagation();
                                              handleDeleteTodo(idx);
                                            }}
                                            className="text-stone-300 hover:text-red-500 p-1 text-xs cursor-pointer opacity-70 hover:opacity-100 transition-opacity"
                                            title="삭제"
                                          >
                                            ✕
                                          </button>
                                        </div>
                                      );
                                    })
                                  )}
                                </div>
                              </div>'''

    if old_page1_record not in content:
        print("❌ Error: old_page1_record not found")
        return False
    content = content.replace(old_page1_record, new_page1_record)

    # 6. Insert Voice Cassette Sticker into Page 2 (Right Page under photo)
    old_page2_photo = '''<p className="font-pen text-sm mt-1.5 transition-colors" style={{ color: diaryFontColor }}>{diaryEntry.dateDisplay} 추억</p>
                                </div>
                              </div>

                              <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200/70 shadow-sm mb-3">'''

    new_page2_photo = '''<p className="font-pen text-sm mt-1.5 transition-colors" style={{ color: diaryFontColor }}>{diaryEntry.dateDisplay} 추억</p>
                                </div>
                              </div>

                              {/* 🎙️ 2페이지 보이스 카세트 테이프 스티커 (녹음된 음성이 있을 때 표시) */}
                              {diaryEntry.voiceMemo && (
                                <div 
                                  onClick={() => togglePlayVoice(diaryEntry.voiceMemo.audioData)}
                                  title="터치하여 보이스 일기 재생/정지"
                                  className="relative my-2.5 px-3.5 py-2 bg-gradient-to-r from-pink-100 via-rose-100 to-amber-100 border-2 border-rose-300 rounded-2xl shadow-md cursor-pointer hover:scale-102 active:scale-95 transition-all max-w-[220px] select-none mx-auto group"
                                >
                                  {/* 상단 마스킹 테이프 장식 */}
                                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-16 h-3 bg-amber-200/90 -rotate-1 border-y border-dashed border-amber-300 shadow-xs z-10 pointer-events-none"></div>
                                  <div className="flex items-center justify-between gap-2 mt-0.5">
                                    <div className="flex items-center gap-1.5">
                                      <div className={`w-5 h-5 rounded-full border border-stone-600 bg-stone-100 flex items-center justify-center text-[8px] ${isPlayingVoice ? 'animate-spin' : ''}`}>
                                        ⚙️
                                      </div>
                                      <div className={`w-5 h-5 rounded-full border border-stone-600 bg-stone-100 flex items-center justify-center text-[8px] ${isPlayingVoice ? 'animate-spin' : ''}`}>
                                        ⚙️
                                      </div>
                                      <span className="text-[11px] font-black text-rose-900 group-hover:text-rose-700">
                                        📼 {isPlayingVoice ? '목소리 재생 중...' : '보이스 일기'}
                                      </span>
                                    </div>
                                    <span className="text-xs font-black text-rose-600">{isPlayingVoice ? '⏸' : '▶'}</span>
                                  </div>
                                </div>
                              )}

                              <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-200/70 shadow-sm mb-3">'''

    if old_page2_photo not in content:
        print("❌ Error: old_page2_photo not found")
        return False
    content = content.replace(old_page2_photo, new_page2_photo)

    # 7. Add Voice Recording button inside "오늘 기록 모달 (isModalOpen)"
    old_modal_note = '''                <div className="mb-4">
                  <label className="text-xs font-bold text-stone-700 mb-1 block">한 줄 메모 (선택)</label>
                  <textarea
                    rows="2"
                    placeholder="오늘 나에게 있었던 작은 일이나 기분을 적어보세요..."
                    value={modalNote}
                    onChange={(e) => setModalNote(e.target.value)}
                    className="w-full p-2.5 bg-white/90 border border-stone-300 rounded-xl text-xs focus:outline-none focus:border-teal-500 font-hand text-base"
                  ></textarea>
                </div>'''

    new_modal_note = '''                <div className="mb-3">
                  <label className="text-xs font-bold text-stone-700 mb-1 block">한 줄 메모 (선택)</label>
                  <textarea
                    rows="2"
                    placeholder="오늘 나에게 있었던 작은 일이나 기분을 적어보세요..."
                    value={modalNote}
                    onChange={(e) => setModalNote(e.target.value)}
                    className="w-full p-2.5 bg-white/90 border border-stone-300 rounded-xl text-xs focus:outline-none focus:border-teal-500 font-hand text-base"
                  ></textarea>
                </div>

                {/* 모달 내 🎙️ 목소리 일기 녹음 / 카세트 뷰 */}
                <div className="mb-4 p-2.5 bg-rose-50/70 rounded-2xl border border-rose-200">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-black text-rose-800 flex items-center gap-1">
                      <span>🎙️</span> 오늘의 목소리 녹음 (30초)
                    </span>
                    {diaryEntry.voiceMemo && (
                      <span className="text-[10px] text-stone-500 font-mono">
                        {diaryEntry.voiceMemo.duration || 0}초 녹음됨
                      </span>
                    )}
                  </div>
                  {isRecordingVoice ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-red-600 animate-pulse">
                        🔴 녹음 중... (00:{recordingSecs.toString().padStart(2, '0')}/30초)
                      </span>
                      <button
                        type="button"
                        onClick={stopVoiceRecording}
                        className="px-2.5 py-1 bg-red-500 text-white font-black text-xs rounded-xl shadow"
                      >
                        ■ 완료
                      </button>
                    </div>
                  ) : diaryEntry.voiceMemo ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-stone-700 truncate">
                        📼 저장된 보이스 일기 ({diaryEntry.voiceMemo.duration}초)
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => togglePlayVoice(diaryEntry.voiceMemo.audioData)}
                          className="px-2.5 py-1 bg-rose-500 text-white font-bold text-xs rounded-xl"
                        >
                          {isPlayingVoice ? '⏸ 정지' : '▶ 듣기'}
                        </button>
                        <button
                          type="button"
                          onClick={deleteVoiceMemo}
                          className="p-1 text-stone-400 hover:text-red-500 text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={startVoiceRecording}
                      className="w-full py-1.5 px-2.5 bg-white hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>🎤 목소리 일기 녹음 시작</span>
                    </button>
                  )}
                </div>'''

    if old_modal_note not in content:
        print("❌ Error: old_modal_note not found")
        return False
    content = content.replace(old_modal_note, new_modal_note)

    with open(INDEX_PATH, "w", encoding="utf-8") as f:
        f.write(content)

    print("🎉 Successfully integrated Samsung Audio Bookmark & Apple Interactive Checklist!")
    return True

if __name__ == "__main__":
    if not apply():
        sys.exit(1)

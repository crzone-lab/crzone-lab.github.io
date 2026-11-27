import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Daily Page 1 Question Banner Update
old_daily_banner = '''                              {/* 💌 [썸원 벤치마킹] 오늘의 과일토끼 1일 1질문 배너 카드 */}
                              {(() => {
                                const curDate = diaryEntry.date || getTodayDateStr();
                                const qObj = getRabbitQuestionForDate(curDate);
                                const qState = rabbitAnswersMap[curDate];
                                const hasMy = qState && qState.myAnswer;
                                const hasPartner = qState && qState.partnerAnswer;

                                return (
                                  <div className="mb-3">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMyAnswerInput(hasMy || '');
                                        setIsRabbitQuestionModalOpen(true);
                                        SoundEngine.playPop();
                                      }}
                                      className="w-full text-left p-3 rounded-2xl bg-gradient-to-r from-amber-50/90 via-rose-50/90 to-pink-50/90 hover:from-amber-100/90 hover:to-pink-100/90 border-2 border-amber-300/80 shadow-sm hover:shadow transition-all cursor-pointer group active:scale-[0.99] relative overflow-hidden"
                                    >
                                      <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                          <span className="text-sm shrink-0">💌</span>
                                          <span className="text-xs font-black text-rose-800 tracking-tight truncate">
                                            {t("question_title")} #{qObj.dayNum}
                                          </span>
                                          <span className="px-1.5 py-0.2 bg-white/90 text-stone-700 text-[10px] font-bold rounded-full border border-amber-200 shrink-0">
                                            {qObj.fruit}
                                          </span>
                                        </div>
                                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs transition-colors flex items-center gap-1 shrink-0 ml-1">
                                          {hasMy && hasPartner ? (
                                            <span className="text-emerald-700 bg-emerald-100 border border-emerald-300">{t("question_opened")}</span>
                                          ) : hasMy ? (
                                            <span className="text-amber-800 bg-amber-100 border border-amber-300">{t("question_waiting")}</span>
                                          ) : (
                                            <span className="text-rose-600 bg-white border border-rose-200 animate-bounce">{t("write")}</span>
                                          )}
                                        </span>
                                      </div>
                                      <p className="text-xs font-bold text-stone-800 line-clamp-1 group-hover:text-rose-900 transition-colors">
                                        "{qObj.q}"
                                      </p>
                                    </button>
                                  </div>
                                );
                              })()}'''

new_daily_banner = '''                              {/* 💌 [썸원 벤치마킹] 오늘의 과일토끼 1일 1질문 배너 카드 (밤 9시 자동 배달 연동) */}
                              {(() => {
                                const curDate = diaryEntry.date || getTodayDateStr();
                                const qObj = getRabbitQuestionForDate(curDate);
                                const qState = rabbitAnswersMap[curDate];
                                const hasMy = qState && qState.myAnswer;
                                const hasPartner = qState && qState.partnerAnswer;
                                const isUnlocked = isQuestionUnlockedForDate(curDate);

                                if (!isUnlocked) {
                                  return (
                                    <div className="mb-3">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setMyAnswerInput(hasMy || '');
                                          setIsRabbitQuestionModalOpen(true);
                                          SoundEngine.playPop();
                                        }}
                                        className="w-full text-left p-3 rounded-2xl bg-gradient-to-r from-stone-50 via-amber-50/60 to-stone-100 hover:from-amber-50 hover:to-rose-50 border-2 border-amber-200/90 shadow-xs hover:shadow transition-all cursor-pointer group active:scale-[0.99] relative overflow-hidden"
                                      >
                                        <div className="flex items-center justify-between mb-1">
                                          <div className="flex items-center gap-1.5 min-w-0">
                                            <span className="text-sm shrink-0">🔒</span>
                                            <span className="text-xs font-black text-stone-700 tracking-tight truncate">
                                              {t("question_title")} #{qObj.dayNum}
                                            </span>
                                            <span className="px-1.5 py-0.2 bg-white/90 text-stone-600 text-[10px] font-bold rounded-full border border-stone-200 shrink-0">
                                              {rabbitQuestionDeliveryTime} 도착
                                            </span>
                                          </div>
                                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1 shrink-0 ml-1">
                                            <span>⏳</span> {t("question_locked_badge")}
                                          </span>
                                        </div>
                                        <p className="text-xs font-bold text-stone-600 line-clamp-1 group-hover:text-rose-900 transition-colors">
                                          {t("question_locked_desc").replace("{time}", rabbitQuestionDeliveryTime)}
                                        </p>
                                      </button>
                                    </div>
                                  );
                                }

                                return (
                                  <div className="mb-3">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMyAnswerInput(hasMy || '');
                                        setIsRabbitQuestionModalOpen(true);
                                        SoundEngine.playPop();
                                      }}
                                      className="w-full text-left p-3 rounded-2xl bg-gradient-to-r from-amber-50/90 via-rose-50/90 to-pink-50/90 hover:from-amber-100/90 hover:to-pink-100/90 border-2 border-amber-300/80 shadow-sm hover:shadow transition-all cursor-pointer group active:scale-[0.99] relative overflow-hidden"
                                    >
                                      <div className="flex items-center justify-between mb-1">
                                        <div className="flex items-center gap-1.5 min-w-0">
                                          <span className="text-sm shrink-0">💌</span>
                                          <span className="text-xs font-black text-rose-800 tracking-tight truncate">
                                            {t("question_title")} #{qObj.dayNum}
                                          </span>
                                          <span className="px-1.5 py-0.2 bg-white/90 text-stone-700 text-[10px] font-bold rounded-full border border-amber-200 shrink-0">
                                            {qObj.fruit}
                                          </span>
                                        </div>
                                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full shadow-xs transition-colors flex items-center gap-1 shrink-0 ml-1">
                                          {hasMy && hasPartner ? (
                                            <span className="text-emerald-700 bg-emerald-100 border border-emerald-300">{t("question_opened")}</span>
                                          ) : hasMy ? (
                                            <span className="text-amber-800 bg-amber-100 border border-amber-300">{t("question_waiting")}</span>
                                          ) : (
                                            <span className="text-rose-600 bg-white border border-rose-200 animate-bounce">{t("write")}</span>
                                          )}
                                        </span>
                                      </div>
                                      <p className="text-xs font-bold text-stone-800 line-clamp-1 group-hover:text-rose-900 transition-colors">
                                        "{qObj.q}"
                                      </p>
                                    </button>
                                  </div>
                                );
                              })()}'''

if old_daily_banner in content:
    content = content.replace(old_daily_banner, new_daily_banner)
    print("Daily banner updated successfully!")
else:
    print("WARNING: old_daily_banner not found!")

# 2. Add Delivery Time card in Settings Tab right above Paper selection
settings_delivery_card = '''                          {/* 💌 매일 질문 배달 시간 설정 카드 (기본 밤 9시 21:00) */}
                          <div className="mb-5 bg-white/90 rounded-2xl p-4 border border-stone-200 shadow-sm">
                            <div className="flex items-center justify-between mb-2">
                              <h3 className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                                <span>💌</span> {t("settings_rabbit_delivery")}
                              </h3>
                              <span className="text-[10px] text-amber-800 font-bold bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                                {rabbitQuestionDeliveryTime === '21:00' ? '🌙 밤 9시 (기본값)' : `⏰ ${rabbitQuestionDeliveryTime}`}
                              </span>
                            </div>
                            <p className="text-[11px] text-stone-500 mb-3">
                              {t("settings_rabbit_delivery_desc")}
                            </p>
                            <div className="flex flex-wrap items-center gap-3">
                              <div className="flex items-center gap-2 bg-stone-50 px-3 py-1.5 rounded-xl border border-stone-200">
                                <span className="text-xs font-bold text-stone-600">배달 시간:</span>
                                <input
                                  type="time"
                                  value={rabbitQuestionDeliveryTime}
                                  onChange={(e) => {
                                    const val = e.target.value || '21:00';
                                    setRabbitQuestionDeliveryTime(val);
                                    localStorage.setItem('fr_rabbit_question_time', val);
                                    SoundEngine.playPop();
                                  }}
                                  className="bg-transparent text-xs font-black text-stone-800 focus:outline-none cursor-pointer"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  SoundEngine.playBell();
                                  try { Haptics.trigger('success'); } catch(e) {}
                                  setActiveAlarmNotification({
                                    title: '💌 [후르티데이] 밤 9시 토끼 질문 도착!',
                                    time: rabbitQuestionDeliveryTime,
                                    memo: '오늘의 과일토끼 질문이 도착했어요! 둘만의 속마음을 확인해보세요 🍓'
                                  });
                                }}
                                className="text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-2 rounded-xl border border-amber-300 transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 shadow-xs"
                              >
                                {t("settings_rabbit_test_btn")}
                              </button>
                            </div>
                          </div>

                          {/* 다이어리 바닥 종이(속지) 선택 카드 */}'''

content = content.replace('                          {/* 다이어리 바닥 종이(속지) 선택 카드 */}', settings_delivery_card)
print("Settings delivery card inserted!")

# 3. Inside Modal, if !isUnlocked, show early answer guidance
modal_target = '''                  {/* 질문 카드 본문 */}
                  <div className="my-4 p-4 rounded-2xl bg-gradient-to-br from-amber-50 via-rose-50 to-pink-50 border-2 border-amber-200/90 shadow-inner text-center">'''

modal_replacement = '''                  {/* 배달 시간 대기 중 안내 배너 */}
                  {!isQuestionUnlockedForDate(curDate) && (
                    <div className="mb-3 p-2.5 rounded-2xl bg-amber-100/90 border border-amber-300 text-stone-800 text-xs flex items-center justify-between gap-2 shadow-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-base shrink-0">⏳</span>
                        <span className="text-[11px] font-bold text-amber-950">
                          {t("question_locked_desc").replace("{time}", rabbitQuestionDeliveryTime)}
                        </span>
                      </div>
                      <span className="text-[10px] bg-white px-2 py-0.5 rounded-full font-black text-amber-800 border border-amber-200 shrink-0">
                        {t("question_early_btn")}
                      </span>
                    </div>
                  )}

                  {/* 질문 카드 본문 */}
                  <div className="my-4 p-4 rounded-2xl bg-gradient-to-br from-amber-50 via-rose-50 to-pink-50 border-2 border-amber-200/90 shadow-inner text-center">'''

content = content.replace(modal_target, modal_replacement)
print("Modal early banner inserted!")

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("All applied successfully!")

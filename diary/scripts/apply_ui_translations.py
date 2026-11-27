with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Binder header title replacement
text = text.replace(
    '<span className="tracking-tight font-black text-xs md:text-sm drop-shadow">후르티데이 다이어리</span>',
    '<span className="tracking-tight font-black text-xs md:text-sm drop-shadow truncate max-w-[160px] md:max-w-none">{t("app_title")}</span>'
)

# 2. Cover bottom bar buttons
text = text.replace(
    '<span>🎨 커버 편집</span>',
    '<span>🎨 {t("cover_edit_btn")}</span>'
)
text = text.replace(
    '>기본 복원<',
    '>{t("cover_restore_btn")}<'
)
text = text.replace(
    '>비우기<',
    '>{t("cover_clear_btn")}<'
)
text = text.replace(
    '<span>다이어리 펼치기</span>',
    '<span>{t("open_diary_btn")}</span>'
)

# 3. Top tabs
text = text.replace(
    '<span className="hidden sm:inline">처음으로</span>',
    '<span className="hidden sm:inline">{t("tab_home")}</span>'
)
text = text.replace(
    '<span>스티커편집</span>',
    '<span>{t("tab_deco_mode")}</span>'
)
text = text.replace(
    '<span>💌 오늘의 질문</span>',
    '<span>{t("tab_question")}</span>'
)
text = text.replace(
    '<span>💬 1:1 토끼톡</span>',
    '<span>{t("tab_chat")}</span>'
)
text = text.replace(
    '<span>💬 토끼톡</span>',
    '<span>{t("tab_chat")}</span>'
)
text = text.replace(
    '<span>🎨 폰트 컬러</span>',
    '<span>🎨 {t("font_color_btn")}</span>'
)
text = text.replace(
    '<span>스티커 팔레트 열기</span>',
    '<span>{t("palette_btn")}</span>'
)

# 4. Tab labels in loop
tab_defs_old = """                  [
                    { id: 'daily', label: '📖 데일리', color: 'bg-emerald-500' },
                    { id: 'monthly', label: '🗓️ 먼슬리', color: 'bg-amber-500' },
                    { id: 'salad', label: '🥗 감정 샐러드', color: 'bg-rose-500' },
                    { id: 'shop', label: '🛍️ 스티커샵', color: 'bg-purple-500' },
                    { id: 'settings', label: '⚙️ 설정', color: 'bg-stone-500' }
                  ]"""

tab_defs_new = """                  [
                    { id: 'daily', label: t('tab_daily'), color: 'bg-emerald-500' },
                    { id: 'monthly', label: t('tab_monthly'), color: 'bg-amber-500' },
                    { id: 'salad', label: t('tab_salad'), color: 'bg-rose-500' },
                    { id: 'shop', label: t('tab_shop'), color: 'bg-purple-500' },
                    { id: 'settings', label: t('tab_settings'), color: 'bg-stone-500' }
                  ]"""
text = text.replace(tab_defs_old, tab_defs_new)

# 5. Page 1 Date and Today Record / Schedule
text = text.replace(
    '{parseInt(((diaryEntry && diaryEntry.date) || getTodayDateStr()).split(\'-\')[1] || \'1\', 10)}월 {parseInt(((diaryEntry && diaryEntry.date) || getTodayDateStr()).split(\'-\')[2] || \'1\', 10)}일',
    '{formatDateDisplay((diaryEntry && diaryEntry.date) || getTodayDateStr(), currentLang)}'
)
text = text.replace(
    '오늘 기록\n                                    </span>',
    '{t("today_record")}\n                                    </span>'
)
text = text.replace(
    '오늘 약속\n',
    '{t("today_schedule")}\n'
)
text = text.replace(
    '{diaryEntry.note ? \'수정하기 ›\' : \'작성하기 ›\'}',
    '{diaryEntry.note ? t("edit") : t("write")}'
)

# 6. Settings tab title and options
text = text.replace(
    '<h2 className="text-xl md:text-2xl font-black text-stone-800">다이어리 설정 ⚙️</h2>',
    '<h2 className="text-xl md:text-2xl font-black text-stone-800">{t("settings_title")}</h2>'
)
text = text.replace(
    '<span>🔊</span> 효과음 & 진동 햅틱 설정',
    '<span>🔊</span> {t("settings_sound_haptic")}'
)
text = text.replace(
    '<p className="text-xs font-bold text-stone-800">효과음 (ASMR 사운드)</p>',
    '<p className="text-xs font-bold text-stone-800">{t("settings_sound_title")}</p>'
)
text = text.replace(
    '<p className="text-[11px] text-stone-500">페이지 넘김, 스티커 부착, 팝 효과음</p>',
    '<p className="text-[11px] text-stone-500">{t("settings_sound_desc")}</p>'
)
text = text.replace(
    '<p className="text-xs font-bold text-stone-800">진동 피드백 (햅틱)</p>',
    '<p className="text-xs font-bold text-stone-800">{t("settings_vibe_title")}</p>'
)
text = text.replace(
    '<p className="text-[11px] text-stone-500">모바일 터치 및 인터랙션 시 진동</p>',
    '<p className="text-[11px] text-stone-500">{t("settings_vibe_desc")}</p>'
)
text = text.replace(
    '<span>📜</span> 다이어리 바닥 종이(속지) 선택',
    '<span>📜</span> {t("settings_paper_title")}'
)

# 7. Document title sync on language change
text = text.replace(
    'document.body.setAttribute(\'data-lang\', currentLang);',
    'document.body.setAttribute(\'data-lang\', currentLang);\n      document.title = `${t("app_title")} — ${t("intro_subtitle_badge")}`;'
)

# Add document.body.setAttribute('data-lang', currentLang); in useEffect
hook_effect = """      // 🌐 언어 변경 시 html/body 속성 및 문서 타이틀 자동 갱신
      useEffect(() => {
        document.body.setAttribute('data-lang', currentLang);
        document.documentElement.lang = currentLang;
        document.title = `${t("app_title")} — ${t("intro_subtitle_badge")}`;
      }, [currentLang]);
"""
text = text.replace('const [isOpen, setIsOpen] = useState(false);', hook_effect + '      const [isOpen, setIsOpen] = useState(false);')

# 8. Add Language Selector Card in Settings Tab
settings_lang_card = """                          {/* 🌐 전세계 5개국 언어 설정 카드 */}
                          <div className="mb-5 bg-white/90 rounded-2xl p-4 border border-stone-200 shadow-sm">
                            <div className="flex items-center justify-between mb-3">
                              <h3 className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                                <span>🌐</span> {t('settings_lang')}
                              </h3>
                              <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                Global i18n
                              </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                              {SUPPORTED_LANGUAGES.map(lang => (
                                <button
                                  key={lang.code}
                                  type="button"
                                  onClick={() => changeLanguage(lang.code)}
                                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 text-center transition-all cursor-pointer ${
                                    currentLang === lang.code
                                      ? 'border-emerald-500 bg-emerald-50 text-emerald-900 font-black shadow-xs ring-2 ring-emerald-200 scale-105'
                                      : 'border-stone-200 hover:border-stone-400 bg-white text-stone-700 hover:bg-stone-50'
                                  }`}
                                >
                                  <span className="text-xl">{lang.flag}</span>
                                  <span className="text-xs font-bold">{lang.label}</span>
                                </button>
                              ))}
                            </div>
                          </div>
"""
text = text.replace('{/* 사운드 및 진동 설정 카드 */}', settings_lang_card + '\n                          {/* 사운드 및 진동 설정 카드 */}')

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Applied full UI translations successfully!")

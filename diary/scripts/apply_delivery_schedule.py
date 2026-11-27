import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update I18N dictionary
# KO
ko_add = '''        settings_paper_title: "📜 다이어리 바닥 종이(속지) 선택",
        settings_lang: "🌐 언어 설정 (Language)",
        settings_rabbit_delivery: "💌 질문 배달 시간 설정 (기본 밤 9시)",
        settings_rabbit_delivery_desc: "매일 지정한 시간(기본 밤 9시)에 새로운 토끼 질문이 띵동 도착하고 알림과 벨소리가 울려요.",
        settings_rabbit_test_btn: "🔔 알림 & 종소리 테스트",
        question_locked_badge: "밤 9시 도착 ⏳",
        question_locked_title: "오늘의 질문 배달 대기 중 🔒",
        question_locked_desc: "매일 밤 9시({time})에 오늘의 새로운 질문이 띵동 배달돼요!",
        question_early_btn: "✨ 미리 열어서 답변 작성하기",'''

content = content.replace('''        settings_paper_title: "📜 다이어리 바닥 종이(속지) 선택",
        settings_lang: "🌐 언어 설정 (Language)"''', ko_add)

# EN
en_add = '''        settings_paper_title: "📜 Diary Paper Texture Selection",
        settings_lang: "🌐 Language Settings",
        settings_rabbit_delivery: "💌 Daily Q&A Delivery Time (Default 9 PM)",
        settings_rabbit_delivery_desc: "A new question arrives every day at the scheduled time (default 9:00 PM) with chime and notification.",
        settings_rabbit_test_btn: "🔔 Test Chime & Alert",
        question_locked_badge: "9 PM Arrival ⏳",
        question_locked_title: "Waiting for Today's Q&A 🔒",
        question_locked_desc: "Today's Fruit Rabbit question will arrive at 9:00 PM ({time})!",
        question_early_btn: "✨ Open & Answer in Advance",'''

content = content.replace('''        settings_paper_title: "📜 Diary Paper Texture Selection",
        settings_lang: "🌐 Language Settings"''', en_add)

# JA
ja_add = '''        settings_paper_title: "📜 日記の用紙テクスチャ選択",
        settings_lang: "🌐 言語設定 (Language)",
        settings_rabbit_delivery: "💌 質問のお届け時間設定 (初期値 夜9時)",
        settings_rabbit_delivery_desc: "毎日設定された時間（初期値 夜9時）に新しい質問が届き、チャイムと通知でお知らせします。",
        settings_rabbit_test_btn: "🔔 チャイム＆通知テスト",
        question_locked_badge: "夜9時にお届け ⏳",
        question_locked_title: "今日の質問はお届け待機中 🔒",
        question_locked_desc: "毎晩9時（{time}）に今日の新しい質問が届きます！",
        question_early_btn: "✨ 先に開いて回答を書く",'''

content = content.replace('''        settings_paper_title: "📜 日記の用紙テクスチャ選択",
        settings_lang: "🌐 言語設定 (Language)"''', ja_add)

# ZH
zh_add = '''        settings_paper_title: "📜 手帐纸张底纹材质选择",
        settings_lang: "🌐 语言设置 (Language)",
        settings_rabbit_delivery: "💌 问答送达时间设置 (默认 晚上9点)",
        settings_rabbit_delivery_desc: "每天在设定时间（默认晚上9点）准时送达新问答，并伴随铃声与通知提醒。",
        settings_rabbit_test_btn: "🔔 测试提示音与通知",
        question_locked_badge: "今晚9点送达 ⏳",
        question_locked_title: "今日问答等待送达 🔒",
        question_locked_desc: "每晚9点（{time}）准时送达今日兔子新问答！",
        question_early_btn: "✨ 提前解锁并回答",'''

content = content.replace('''        settings_paper_title: "📜 手帐纸张底纹材质选择",
        settings_lang: "🌐 语言设置 (Language)"''', zh_add)

# VI
vi_add = '''        settings_paper_title: "📜 Chọn chất liệu giấy nhật ký",
        settings_lang: "🌐 Cài đặt ngôn ngữ",
        settings_rabbit_delivery: "💌 Cài đặt giờ gửi câu hỏi (Mặc định 9h tối)",
        settings_rabbit_delivery_desc: "Câu hỏi mới sẽ được gửi mỗi ngày vào giờ đã cài đặt (mặc định 9h tối) cùng chuông và thông báo.",
        settings_rabbit_test_btn: "🔔 Thử chuông & thông báo",
        question_locked_badge: "9h tối gửi đến ⏳",
        question_locked_title: "Đang chờ gửi câu hỏi hôm nay 🔒",
        question_locked_desc: "Câu hỏi hôm nay sẽ được giao vào lúc 9 giờ tối ({time})!",
        question_early_btn: "✨ Mở trước để trả lời",'''

content = content.replace('''        settings_paper_title: "📜 Chọn chất liệu giấy nhật ký",
        settings_lang: "🌐 Cài đặt ngôn ngữ"''', vi_add)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(content)

print("I18N updated successfully!")

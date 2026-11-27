with open('index.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Replace modal texts with i18n
text = text.replace(
    '오늘의 토끼 문답 #{qObj.dayNum}',
    '{t("question_title")} #{qObj.dayNum}'
)
text = text.replace(
    '{curDate} • 둘 다 답변을 작성해야 서로의 속마음이 열려요 💖',
    '{curDate} • {t("both_unlock_notice")}'
)
text = text.replace(
    '<span>🐰 나의 달콤한 답변:</span>',
    '<span>{t("my_answer")}:</span>'
)
text = text.replace(
    'placeholder="상대방을 떠올리며 솔직하고 다정한 생각을 적어보세요..."',
    'placeholder={t("answer_placeholder")}'
)
text = text.replace(
    '<span>{hasMy ? \'답변 수정하기\' : \'답변 제출 & 스티커 받기\'}</span>',
    '<span>{hasMy ? t("edit") : t("submit_answer")}</span>'
)
text = text.replace(
    '<span>💌 상대방(파트너)의 속마음:</span>',
    '<span>{t("partner_answer")}:</span>'
)
text = text.replace(
    '>닫기<',
    '>{t("close")}<'
)
text = text.replace(
    '토끼의 과일 지식 노트 ({qObj.fruit})',
    '{t("fruit_note")} ({qObj.fruit})'
)
text = text.replace(
    '{hasMy ? \'상대방의 답변을 기다리는 중이에요 ⏳\' : \'내가 먼저 답변을 작성해야 열려요!\'}',
    '{hasMy ? t("question_waiting") + " ⏳" : t("both_unlock_notice")}'
)

with open('index.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Applied modal i18n successfully!")

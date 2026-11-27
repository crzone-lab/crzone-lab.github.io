const i18nData = {
    'ko': {
        'nickname_placeholder': '닉네임 입력',
        'game_start': '게임 시작',
        'photozone': '포토존',
        'ranking': '랭킹',
        'settings': '설정',
        'sound_fx': '메뉴 효과음',
        'vibration': '진동',
        'close': '닫기',
        'terms': '이용약관',
        'privacy': '개인정보처리방침',
        'congrats': '축하합니다!',
        'gacha_open': '원형 가챠팡이 열립니다!',
        'new_sticker': '새로운 스티커 획득!',
        'next_stage': '다음 스테이지!',
        'save_photo': '저장하기',
        'retake_photo': '다시찍기',
        'sound_on': 'Sound: ON',
        'sound_off': 'Sound: OFF',
        'vib_on': 'Vib: ON',
        'vib_off': 'Vib: OFF'
    },
    'en': {
        'nickname_placeholder': 'Nickname',
        'game_start': 'Start Game',
        'photozone': 'Photo Zone',
        'ranking': 'Ranking',
        'settings': 'Settings',
        'close': 'Close',
        'terms': 'Terms',
        'privacy': 'Privacy',
        'congrats': 'Congrats!',
        'gacha_open': 'Opening!',
        'new_sticker': 'Sticker Found!',
        'next_stage': 'Next Stage!',
        'save_photo': 'Save',
        'retake_photo': 'Retake',
        'sound_on': 'Sound: ON',
        'vib_on': 'Vib: ON'
    }
};

function applyTranslations() {
    let lang = navigator.language.split('-')[0];
    if (!i18nData[lang]) lang = 'en';

    const dic = i18nData[lang];

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dic[key]) {
            if (el.tagName === 'INPUT' && el.type === 'text') {
                el.placeholder = dic[key];
            } else {
                // JUST UPDATE THE TEXT, DON'T OVERWRITE CHILDREN
                el.textContent = dic[key];
            }
        }
    });

    window.currentLangCode = lang;
}

window.addEventListener('DOMContentLoaded', applyTranslations);

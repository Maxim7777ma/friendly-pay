from django.conf import settings

SUPPORTED_LANGS = ['uk', 'en', 'ru', 'de', 'es', 'fr']

def i18n_get(i18n_dict: dict, lang: str, fallback: str = 'en') -> str:
    if not isinstance(i18n_dict, dict):
        return ''
    lang = (lang or getattr(settings, 'LANGUAGE_CODE', 'en'))[:2]
    return i18n_dict.get(lang) or i18n_dict.get(fallback) or next(iter(i18n_dict.values()), '')

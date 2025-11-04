from django.shortcuts import render, get_object_or_404
from django.http import Http404
from api.models import ParticipantLink
import json  # <-- НОВОЕ: понадобится для json.dumps

# простая утилита для i18n JSON
def pick_i18n(dct, lang, fallback='en'):
    if not isinstance(dct, dict):
        return ''
    lang = (lang or fallback)[:2]
    return dct.get(lang) or dct.get(fallback) or next(iter(dct.values()), '')

def home(request):
    return render(request, 'web/index.html')

def test(request):
    return render(request, 'web/test.html')


def participant_public(request, token):
    link = get_object_or_404(
        ParticipantLink.objects.select_related('participant','session','session__category'),
        token=token
    )
    p = link.participant
    s = link.session
    c = s.category
    lang = (s.lang or 'en')[:2]

    # Небольшой словарик переводов для этой страницы (минимально нужное)
    I18N = {
        'en': {
            'title': 'Payment details',
            'your_share': 'Your amount',
            'pay_to': 'Pay to',
            'method': 'Payment method',
            'card': 'Card',
            'cash': 'Cash',
            'other': 'Other',
            'session': 'Session',
            'category': 'Category',
            'total': 'Total cost',
            'distance': 'Distance',
            'km': 'km',
            'participants': 'Participants',
            'copy_link': 'Copy link',
            'copied': 'Copied!',
            # необязательно для сервера (переводится в app.js), оставляю на случай серверного рендера:
            'total_liters': 'Total liters',
        },
        'uk': {
            'title': 'Дані для оплати',
            'your_share': 'Ваша сума',
            'pay_to': 'Сплатити',
            'method': 'Метод оплати',
            'card': 'Картка',
            'cash': 'Готівка',
            'other': 'Інше',
            'session': 'Сесія',
            'category': 'Категорія',
            'total': 'Загальна вартість',
            'distance': 'Відстань',
            'km': 'км',
            'participants': 'Учасники',
            'copy_link': 'Скопіювати посилання',
            'copied': 'Скопійовано!',
            'total_liters': 'Всього літрів',
        },
        'ru': {
            'title': 'Данные для оплаты',
            'your_share': 'Ваша сумма',
            'pay_to': 'Оплатить',
            'method': 'Способ оплаты',
            'card': 'Карта',
            'cash': 'Наличные',
            'other': 'Другое',
            'session': 'Сессия',
            'category': 'Категория',
            'total': 'Итоговая стоимость',
            'distance': 'Расстояние',
            'km': 'км',
            'participants': 'Участники',
            'copy_link': 'Скопировать ссылку',
            'copied': 'Скопировано!',
            'total_liters': 'Всего литров',
        },
        'de': {
            'title': 'Zahlungsdetails',
            'your_share': 'Ihr Anteil',
            'pay_to': 'Zahlen an',
            'method': 'Zahlungsmethode',
            'card': 'Karte',
            'cash': 'Bar',
            'other': 'Sonstiges',
            'session': 'Sitzung',
            'category': 'Kategorie',
            'total': 'Gesamtkosten',
            'distance': 'Entfernung',
            'km': 'km',
            'participants': 'Teilnehmer',
            'copy_link': 'Link kopieren',
            'copied': 'Kopiert!',
            'total_liters': 'Liter gesamt',
        },
        'es': {
            'title': 'Detalles de pago',
            'your_share': 'Tu importe',
            'pay_to': 'Pagar a',
            'method': 'Método de pago',
            'card': 'Tarjeta',
            'cash': 'Efectivo',
            'other': 'Otro',
            'session': 'Sesión',
            'category': 'Categoría',
            'total': 'Costo total',
            'distance': 'Distancia',
            'km': 'km',
            'participants': 'Participantes',
            'copy_link': 'Copiar enlace',
            'copied': '¡Copiado!',
            'total_liters': 'Litros totales',
        },
        'fr': {
            'title': 'Détails de paiement',
            'your_share': 'Votre montant',
            'pay_to': 'Payer à',
            'method': 'Méthode de paiement',
            'card': 'Carte',
            'cash': 'Espèces',
            'other': 'Autre',
            'session': 'Session',
            'category': 'Catégorie',
            'total': 'Coût total',
            'distance': 'Distance',
            'km': 'km',
            'participants': 'Participants',
            'copy_link': 'Copier le lien',
            'copied': 'Copié !',
            'total_liters': 'Litres totaux',
        },
    }
    T = I18N.get(lang, I18N['en'])

    ctx = {
        'lang': lang,
        'title': T['title'],
        'your_share': T['your_share'],
        'pay_to': T['pay_to'],
        'method': T['method'],
        'method_val': {
            'card': T['card'], 'cash': T['cash'], 'other': T['other']
        }.get(p.payment_method, p.payment_method),
        'session_label': T['session'],
        'category_label': T['category'],
        'total_label': T['total'],
        'distance_label': T['distance'],
        'km_label': T['km'],
        'participants_label': T['participants'],
        'copy_link': T['copy_link'],
        'copied': T['copied'],

        'participant': p,
        'session': s,
        'category_title': pick_i18n(getattr(c, 'title_i18n', {}) or {}, lang),
        # ВАЖНО: отдаём JSON-СТРОКУ, чтобы JS мог подставлять локализованное имя категории
        'category_title_i18n': json.dumps(getattr(c, 'title_i18n', {}) or {}),  # <-- НОВОЕ
        'result': s.result or {},
        'public_url': request.build_absolute_uri(),
    }
    return render(request, 'web/share.html', ctx)

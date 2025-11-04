from decimal import Decimal, ROUND_HALF_UP


class ComputeError(Exception):
    pass


# helpers
def D(val, default='0'):
    """Безопасно превращает значение в Decimal."""
    return Decimal(str(val if val is not None and val != '' else default))


def q2(x: Decimal) -> Decimal:
    """Округление до 0.01 с HALF_UP."""
    return (x or Decimal('0')).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)


class RideEngine:
    @staticmethod
    def _geocode_distance_km(origin: str, destination: str) -> Decimal:
        # Заглушка: позже подключим реальный провайдер
        return Decimal('0')

    @classmethod
    def compute(cls, session, participants):
        d = session.data or {}
        cons = D(d.get('consumption_per_100km', '0'))
        price = D(d.get('fuel_price', '0'))
        if cons <= 0 or price < 0:
            raise ComputeError('Invalid consumption or price')

        manual_dist = D(d.get('distance_km', '0'))
        if manual_dist > 0:
            distance_km = manual_dist
        elif d.get('origin') and d.get('destination'):
            distance_km = cls._geocode_distance_km(d['origin'], d['destination'])
        else:
            distance_km = Decimal('0')

        total_liters = (distance_km * cons) / Decimal('100')
        total_cost = q2(total_liters * price)

        # распределение: по долям, если сумма долей > 0; иначе поровну
        parts = list(participants)
        shares_sum = sum(D(p.share_percent or 0) for p in parts)
        per = {}

        if parts:
            amounts = []
            if shares_sum > 0:
                for p in parts:
                    sp = D(p.share_percent or 0)
                    amt = q2(total_cost * sp / shares_sum)
                    amounts.append(amt)
            else:
                eq = q2(total_cost / Decimal(len(parts)))
                amounts = [eq for _ in parts]

            # выравнивание из-за округления
            diff = q2(total_cost - sum(amounts))
            if amounts:
                amounts[-1] = q2(amounts[-1] + diff)

            for p, amt in zip(parts, amounts):
                per[p.id] = float(amt)

        return {
            'engine': 'ride',
            'currency': (session.data or {}).get('currency', ''),
            'distance_km': float(distance_km),
            'total_liters': float(q2(total_liters)),
            'total_cost': float(total_cost),
            'per_participant': {str(k): v for k, v in per.items()},
        }


class RestaurantEngine:
    """
    Делим ресторанный счёт:
      subtotal + tax% + service% + tip% - discount
    Если есть доли у участников -> делим пропорционально; иначе поровну.
    """
    @classmethod
    def compute(cls, session, participants):
        d = session.data or {}

        subtotal = q2(D(d.get('subtotal', '0')))
        tax_p = D(d.get('tax_percent', '0'))
        service_p = D(d.get('service_percent', '0'))
        tip_p = D(d.get('tip_percent', '0'))
        discount = q2(D(d.get('discount', '0')))

        if subtotal < 0 or tax_p < 0 or service_p < 0 or tip_p < 0 or discount < 0:
            raise ComputeError('Invalid restaurant inputs')

        tax = q2(subtotal * tax_p / Decimal('100'))
        service = q2(subtotal * service_p / Decimal('100'))
        tip = q2(subtotal * tip_p / Decimal('100'))

        total = q2(subtotal + tax + service + tip - discount)
        if total < 0:
            total = Decimal('0.00')

        parts = list(participants)
        per = {}
        if parts:
            shares_sum = sum(D(p.share_percent or 0) for p in parts)
            amounts = []
            if shares_sum > 0:
                for p in parts:
                    sp = D(p.share_percent or 0)
                    amt = q2(total * sp / shares_sum)
                    amounts.append(amt)
            else:
                eq = q2(total / Decimal(len(parts)))
                amounts = [eq for _ in parts]

            # выравнивание округления
            diff = q2(total - sum(amounts))
            if amounts:
                amounts[-1] = q2(amounts[-1] + diff)

            for p, amt in zip(parts, amounts):
                per[p.id] = float(amt)

        return {
            'engine': 'restaurant',
            'currency': (session.data or {}).get('currency', ''),
            'subtotal': float(subtotal),
            'tax': float(tax),
            'service': float(service),
            'tip': float(tip),
            'discount': float(discount),
            'total_cost': float(total),
            'per_participant': {str(k): v for k, v in per.items()},
        }

class ItemsEngine:
    """
    Суммируем session.data['items'] (массив объектов {"label": str, "amount": number}),
    допускаем отрицательные строки (скидки). Если total < 0 -> 0.00.
    Делим по долям, если они заданы; иначе поровну.
    """
    @classmethod
    def compute(cls, session, participants):
        def D(x, default='0'):
            return Decimal(str(x if x is not None and x != '' else default))
        def q2(x: Decimal) -> Decimal:
            return (x or Decimal('0')).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

        data = session.data or {}
        items = data.get('items') or []
        # суммируем только валидные числовые amount
        total = Decimal('0')
        safe_items = []
        for it in items:
            if not isinstance(it, dict):
                continue
            label = str(it.get('label') or '').strip()
            amount = D(it.get('amount', '0'))
            if label == '' and amount == 0:
                continue
            safe_items.append({'label': label, 'amount': float(q2(amount))})
            total += amount

        total = q2(total)
        if total < 0:
            total = Decimal('0.00')

        parts = list(participants)
        per = {}
        if parts:
            shares_sum = sum(Decimal(str(p.share_percent or 0)) for p in parts)
            amounts = []
            if shares_sum > 0:
                for p in parts:
                    sp = Decimal(str(p.share_percent or 0))
                    amt = q2(total * sp / shares_sum)
                    amounts.append(amt)
            else:
                eq = q2(total / Decimal(len(parts)))
                amounts = [eq for _ in parts]

            # выравниваем округление
            diff = q2(total - sum(amounts))
            if amounts:
                amounts[-1] = q2(amounts[-1] + diff)

            for p, amt in zip(parts, amounts):
                per[p.id] = float(amt)

        # можно вернуть валюту для удобства фронта
        currency = (data.get('currency') or '').strip()

        return {
            'engine': 'items',
            'items': safe_items, 
            'items_count': len(safe_items),
            'items_sum': float(total),
            'currency': currency,
            'total_cost': float(total),
            'per_participant': {str(k): v for k, v in per.items()},
        }

class UtilitiesEngine:
    """
    Комуналка:
      - electricity / water / gas считаются как (curr - prev, не ниже 0) * tariff
      - internet_amount — это уже сумма в валюте
      - other_amount — опциональная доп. сумма в валюте
    Делим по долям (share_percent), если заданы, иначе поровну.
    Возвращаем breakdown (плоский: label->money) и details (подробности для объяснений).
    """
    METERED = (
        ('electricity', 'kWh'),
        ('water', 'm³'),
        ('gas', 'm³'),
    )
    DIRECT = ('internet_amount', 'other_amount')  # уже деньги

    @classmethod
    def _safe_num(cls, d, key):
        # безопасная цифра (Decimal) или 0
        return q2(D(d.get(key, '0')))

    @classmethod
    def compute(cls, session, participants):
        d = session.data or {}
        currency = (d.get('currency') or '').strip()

        total = Decimal('0')
        breakdown = {}   # плоский: {"electricity": 123.45, ...}
        details = {}     # подробности: {"electricity": {prev, curr, cons, tariff, unit, cost}, ...}

        # --- счётчики ---
        for name, unit in cls.METERED:
            prev   = cls._safe_num(d, f'{name}_prev')
            curr   = cls._safe_num(d, f'{name}_curr')
            tariff = cls._safe_num(d, f'{name}_tariff')

            # потребление = max(curr - prev, 0)
            cons = curr - prev
            if cons < 0:
                cons = Decimal('0.00')

            cost = q2(cons * tariff)
            if cost < 0:
                cost = Decimal('0.00')

            breakdown[name] = float(cost)
            details[name] = {
                'prev': float(prev),
                'curr': float(curr),
                'consumption': float(q2(cons)),
                'tariff': float(tariff),
                'unit': unit,
                'cost': float(cost),
            }
            total += cost

        # --- прямые суммы (интернет и опционально "прочее") ---
        for direct_key in cls.DIRECT:
            amt = cls._safe_num(d, direct_key)
            if amt < 0:
                amt = Decimal('0.00')
            # для фронта красиво назовём ключ без "_amount"
            label = direct_key.replace('_amount', '')
            breakdown[label] = float(amt)
            details[label] = {
                'cost': float(amt),
                'unit': '',
                'is_direct': True
            }
            total += amt

        if total < 0:
            total = Decimal('0.00')

        # --- раздача по участникам ---
        parts = list(participants)
        per = {}
        if parts:
            shares_sum = sum(D(p.share_percent or 0) for p in parts)
            amounts = []
            if shares_sum > 0:
                for p in parts:
                    sp = D(p.share_percent or 0)
                    amounts.append(q2(total * sp / shares_sum))
            else:
                eq = q2(total / Decimal(len(parts)))
                amounts = [eq for _ in parts]

            # выравнивание округления
            diff = q2(total - sum(amounts))
            if amounts:
                amounts[-1] = q2(amounts[-1] + diff)

            for p, amt in zip(parts, amounts):
                per[p.id] = float(amt)

        return {
            'engine': 'utilities',
            'currency': currency,
            'breakdown': breakdown,     # плоская карта денег (для грида)
            'details': details,         # подробности для объяснений
            'total_cost': float(total),
            'per_participant': {str(k): v for k, v in per.items()},
        }


ENGINES = {
    'ride': RideEngine,
    'restaurant': RestaurantEngine,  # <-- добавили
    'items': ItemsEngine, 
    'utilities': UtilitiesEngine,    # <-- добавили
}

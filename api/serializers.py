from rest_framework import serializers
from .models import Category, Session, Participant, ParticipantLink
from .utils.i18n import SUPPORTED_LANGS


# --- i18n dict validator ---
class I18nField(serializers.DictField):
    def to_internal_value(self, data):
        d = super().to_internal_value(data)
        for k in d.keys():
            if k not in SUPPORTED_LANGS:
                raise serializers.ValidationError(f"Unsupported lang key: {k}")
            v = d[k]
            if not isinstance(v, str) or v.strip() == "":
                raise serializers.ValidationError(f"Empty or invalid text for lang: {k}")
        return d


# --- input_schema validator ---
class InputSchemaField(serializers.JSONField):
    """
    Ожидаем словарь вида:
      {
        "engine": "ride" | "restaurant" | ...,
        "fields": [
            {"name": "subtotal", "type": "number", "label_i18n": {...}},
            ...
        ],
        "allow_manual_distance": true   # (опц.) для ride
      }
    """
    def to_internal_value(self, data):
        obj = super().to_internal_value(data)
        if obj is None:
            return {}

        if not isinstance(obj, dict):
            raise serializers.ValidationError("input_schema must be an object")

        # engine
        eng = obj.get("engine")
        if not isinstance(eng, str) or not eng:
            raise serializers.ValidationError("input_schema.engine is required")

        # fields
        fields = obj.get("fields", [])
        if not isinstance(fields, list):
            raise serializers.ValidationError("input_schema.fields must be a list")

        for idx, f in enumerate(fields):
            if not isinstance(f, dict):
                raise serializers.ValidationError(f"input_schema.fields[{idx}] must be an object")
            if "name" not in f or not isinstance(f["name"], str) or not f["name"].strip():
                raise serializers.ValidationError(f"input_schema.fields[{idx}].name is required")
            # type (text|number) — не строго, но предупредим
            if "type" in f and f["type"] not in ("text", "number"):
                raise serializers.ValidationError(f"input_schema.fields[{idx}].type must be 'text' or 'number'")
            # label_i18n
            li = f.get("label_i18n")
            if li is not None:
                if not isinstance(li, dict):
                    raise serializers.ValidationError(f"input_schema.fields[{idx}].label_i18n must be an object")
                for k, v in li.items():
                    if k not in SUPPORTED_LANGS:
                        raise serializers.ValidationError(f"input_schema.fields[{idx}].label_i18n has unsupported lang: {k}")
                    if not isinstance(v, str) or v.strip() == "":
                        raise serializers.ValidationError(f"input_schema.fields[{idx}].label_i18n[{k}] is empty")

        # allow_manual_distance — просто приводим к bool если есть
        if "allow_manual_distance" in obj:
            obj["allow_manual_distance"] = bool(obj["allow_manual_distance"])

        return obj


# --- serializers ---

class CategorySerializer(serializers.ModelSerializer):
    title_i18n = I18nField(child=serializers.CharField(), required=True)
    description_i18n = I18nField(child=serializers.CharField(), required=False)
    input_schema = InputSchemaField(required=False)

    # ↓↓↓ добавь это
    image_url = serializers.SerializerMethodField(read_only=True)

    class Meta:
        model = Category
        fields = [
            'id', 'slug', 'title_i18n', 'description_i18n',
            'engine', 'input_schema', 'is_active', 'created_at',
            'image_url',   # оставляем в списке — теперь поле объявлено
        ]

    def get_image_url(self, obj):
        """
        Возвращаем абсолютный URL, если у модели есть поле image.
        Если поля нет или файл не загружен — вернём None.
        Это безопасно для фронта.
        """
        request = self.context.get('request')
        # если у Category есть image = models.ImageField(...):
        if getattr(obj, 'image', None) and getattr(obj.image, 'url', None):
            url = obj.image.url
            return request.build_absolute_uri(url) if request else url
        return None


class ParticipantSerializer(serializers.ModelSerializer):
    # amount_due вычисляется сервером — сделаем read_only
    class Meta:
        model = Participant
        fields = ['id', 'name', 'share_percent', 'payment_method', 'card_masked', 'amount_due']
        read_only_fields = ['amount_due']

    def validate_share_percent(self, v):
        if v is None:
            return v
        if v < 0 or v > 100:
            raise serializers.ValidationError("share_percent must be between 0 and 100")
        return v

    def validate_payment_method(self, v):
        allowed = {'card', 'cash', 'other'}
        if v not in allowed:
            raise serializers.ValidationError(f"payment_method must be one of {sorted(allowed)}")
        return v


class SessionSerializer(serializers.ModelSerializer):
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all())
    participants = ParticipantSerializer(many=True, read_only=True)

    # Удобно для публичной страницы и фронта: сразу отдаём переводы категории и схему
    category_title_i18n = serializers.SerializerMethodField()
    category_description_i18n = serializers.SerializerMethodField()
    category_input_schema = serializers.SerializerMethodField()

    class Meta:
        model = Session
        fields = [
            'id', 'category', 'lang', 'data', 'result',
            'participants', 'created_at', 'updated_at',
            'category_title_i18n', 'category_description_i18n', 'category_input_schema'
        ]

    def get_category_title_i18n(self, obj):
        return obj.category.title_i18n

    def get_category_description_i18n(self, obj):
        return obj.category.description_i18n

    def get_category_input_schema(self, obj):
        return obj.category.input_schema or {}


class ParticipantLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParticipantLink
        fields = ['token', 'participant', 'session','status','created_at']
        read_only_fields = ['token', 'created_at']

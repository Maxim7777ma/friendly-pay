# api/models.py
import os
import uuid
from io import BytesIO

from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.core.files.base import ContentFile

from PIL import Image, ImageOps

LANGS = [
    ('uk','Ukrainian'),('en','English'),('ru','Russian'),
    ('de','German'),('es','Spanish'),('fr','French')
]

def cat_upload_to(instance, filename):
    base, _ = os.path.splitext(filename)
    # cохраняем под webp-расширением сразу
    return f'categories/{base}.webp'

class Category(models.Model):
    slug = models.SlugField(max_length=64, unique=True)
    title_i18n = models.JSONField(default=dict)
    description_i18n = models.JSONField(default=dict)

    ENGINE_CHOICES = [
        ('ride', 'Ride (distance, fuel, price)'),
        ('restaurant', 'Restaurant (items, tips, shares)'),
        ('items', 'Items (arbitrary list)'),
        ('utilities', 'Utilities (electricity/water/gas/internet)'),
        ('simple', 'Simple equal split'),
        ('custom', 'Custom (formula-driven)'),
    ]
    engine = models.CharField(max_length=32, choices=ENGINE_CHOICES, default='simple')

    input_schema = models.JSONField(default=dict, blank=True)

    # НОВОЕ: одно поле, сюда же кладём уже конвертированный WebP (квадрат)
    image = models.ImageField(upload_to=cat_upload_to, null=True, blank=True)

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.slug

    # ===== конвертация в webp перед сохранением =====
    def save(self, *args, **kwargs):
        if self.image and not getattr(self.image, '_fp_processed', False):
            try:
                self.image = self._to_square_webp(self.image, size=512, quality=85)
                # помечаем, чтобы избежать повторной конвертации при super().save()
                self.image._fp_processed = True
            except Exception:
                # не валим сохранение из-за ошибок Pillow
                pass
        super().save(*args, **kwargs)

    @staticmethod
    def _to_square_webp(fileobj, size=512, quality=85):
        """
        Берём загруженный файл (любой формат), центр-кроп в квадрат size×size, сохраняем в WebP.
        Возвращаем ContentFile c именем *.webp — можно присвоить прямо в ImageField.
        """
        # Pillow resample (совместимо с Pillow>=9/10)
        RESAMPLE = getattr(Image, 'Resampling', Image).LANCZOS

        img = Image.open(fileobj)
        if img.mode not in ('RGB', 'RGBA'):
            # переводим в RGB/RGBA
            img = img.convert('RGBA' if 'A' in img.getbands() else 'RGB')

        sq = ImageOps.fit(img, (size, size), method=RESAMPLE, centering=(0.5, 0.5))

        buf = BytesIO()
        # сохраняем c альфой, если была
        sq.save(buf, format='WEBP', quality=quality, method=6)
        buf.seek(0)

        base, _ = os.path.splitext(os.path.basename(getattr(fileobj, 'name', 'image')))
        return ContentFile(buf.read(), name=f'{base}.webp')


class Session(models.Model):
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name='sessions')
    lang = models.CharField(max_length=2, choices=LANGS, default='en')
    data = models.JSONField(default=dict, blank=True)
    result = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    def __str__(self):
        return f"Session #{self.id} — {self.category.slug}"


class Participant(models.Model):
    session = models.ForeignKey(Session, on_delete=models.CASCADE, related_name='participants')
    name = models.CharField(max_length=120)
    share_percent = models.DecimalField(
        max_digits=6, decimal_places=2,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        default=0
    )
    PAYMENT_CHOICES = [('card','Card'), ('cash','Cash'), ('other','Other')]
    payment_method = models.CharField(max_length=16, choices=PAYMENT_CHOICES, default='card')
    card_masked = models.CharField(max_length=24, blank=True, default='')
    amount_due = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    def __str__(self):
        return f"{self.name} (S{self.session_id})"


class ParticipantLink(models.Model):
    class PaymentStatus(models.TextChoices):
        PENDING  = 'pending',  'Pending'
        PAID     = 'paid',     'Paid'
        DECLINED = 'declined', 'Declined'
    session = models.ForeignKey(Session, on_delete=models.CASCADE, related_name='links')
    participant = models.OneToOneField(Participant, on_delete=models.CASCADE, related_name='link')
    token = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    status = models.CharField(max_length=16, choices=PaymentStatus.choices,
                              default=PaymentStatus.PENDING, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return f"Link {self.token} → P{self.participant_id}"

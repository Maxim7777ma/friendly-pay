from django.contrib import admin
from .models import Category, Session, Participant, ParticipantLink
from django.utils.safestring import mark_safe

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('slug', 'is_active', 'image_thumb', 'created_at')
    list_filter = ('is_active',)
    readonly_fields = ('image_preview',)

    def image_thumb(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" style="height:40px;border-radius:6px">')
        return '—'
    image_thumb.short_description = 'Image'

    def image_preview(self, obj):
        if obj.image:
            return mark_safe(f'<img src="{obj.image.url}" style="max-width:240px;border-radius:10px">')
        return '—'

@admin.register(Session)
class SessionAdmin(admin.ModelAdmin):
    list_display = ('id','category','lang','created_at')
    list_filter = ('lang','category')

@admin.register(Participant)
class ParticipantAdmin(admin.ModelAdmin):
    list_display = ('id','session','name','share_percent','payment_method','amount_due')
    list_filter = ('payment_method',)
    search_fields = ('name',)

@admin.register(ParticipantLink)
class ParticipantLinkAdmin(admin.ModelAdmin):
    list_display = ('token','participant','session','created_at')
    search_fields = ('token',)

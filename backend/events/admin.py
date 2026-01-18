from django.contrib import admin
from .models import Event, EventRegistration


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'date', 'location', 'virtual', 'price', 'is_free', 'status', 'is_active', 'created_by')
    list_filter = ('category', 'virtual', 'is_free', 'status', 'is_active', 'date')
    search_fields = ('title', 'description', 'speaker', 'location')
    list_editable = ('status', 'is_active')  # Now is_active is in list_display
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'category', 'status')
        }),
        ('Date & Time', {
            'fields': ('date', 'time', 'end_date', 'end_time')
        }),
        ('Location', {
            'fields': ('location', 'virtual', 'virtual_link')
        }),
        ('Speaker', {
            'fields': ('speaker', 'speaker_title')
        }),
        ('Pricing', {
            'fields': ('price', 'is_free')
        }),
        ('Admin', {
            'fields': ('created_by', 'is_active', 'created_at', 'updated_at')
        }),
    )


@admin.register(EventRegistration)
class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = ('user', 'event', 'registered_at', 'attended')
    list_filter = ('attended', 'registered_at')
    search_fields = ('user__username', 'event__title')
    readonly_fields = ('registered_at',)
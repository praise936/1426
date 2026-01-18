from django.contrib import admin
from .models import Program, ProgramEnrollment


@admin.register(Program)
class ProgramAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'level', 'price', 'is_free', 'start_date', 'is_active', 'created_by')
    list_filter = ('category', 'level', 'is_free', 'is_active', 'created_at')
    search_fields = ('title', 'description', 'instructor')
    list_editable = ('is_active',)  # is_active is in list_display
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'category', 'level')
        }),
        ('Details', {
            'fields': ('duration', 'instructor', 'start_date', 'end_date')
        }),
        ('Pricing', {
            'fields': ('price', 'is_free')
        }),
        ('Admin', {
            'fields': ('created_by', 'is_active', 'created_at', 'updated_at')
        }),
    )


@admin.register(ProgramEnrollment)
class ProgramEnrollmentAdmin(admin.ModelAdmin):
    list_display = ('user', 'program', 'enrolled_at', 'completed')
    list_filter = ('completed', 'enrolled_at')
    search_fields = ('user__username', 'program__title')
    readonly_fields = ('enrolled_at',)
from django.db import models
from django.conf import settings
from django.utils.translation import gettext_lazy as _


class Program(models.Model):
    """Model for training programs"""
    
    class Level(models.TextChoices):
        BEGINNER = 'beginner', _('Beginner')
        INTERMEDIATE = 'intermediate', _('Intermediate')
        ADVANCED = 'advanced', _('Advanced')
        ALL_LEVELS = 'all_levels', _('All Levels')
    
    class Category(models.TextChoices):
        PROCESS_CONTROL = 'process_control', _('Process Control')
        REACTOR_DESIGN = 'reactor_design', _('Reactor Design')
        PROCESS_SAFETY = 'process_safety', _('Process Safety')
        SUSTAINABILITY = 'sustainability', _('Sustainability')
        SEPARATION = 'separation', _('Separation Processes')
        SIMULATION = 'simulation', _('Process Simulation')
        OTHER = 'other', _('Other')
    
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(
        max_length=20,
        choices=Category.choices,
        default=Category.OTHER
    )
    
    # Program details
    duration = models.CharField(max_length=50)  # e.g., "8 weeks"
    level = models.CharField(
        max_length=15,
        choices=Level.choices,
        default=Level.ALL_LEVELS
    )
    instructor = models.CharField(max_length=100)
    
    # Pricing
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    is_free = models.BooleanField(default=False)
    
    # Dates
    start_date = models.DateField()
    end_date = models.DateField()
    
    # Admin tracking
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_programs'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = _('program')
        verbose_name_plural = _('programs')
    
    def __str__(self):
        return self.title
    
    def save(self, *args, **kwargs):
        # Automatically set is_free if price is 0
        if self.price == 0:
            self.is_free = True
        super().save(*args, **kwargs)


class ProgramEnrollment(models.Model):
    """Model for program enrollments"""
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='program_enrollments'
    )
    program = models.ForeignKey(
        Program,
        on_delete=models.CASCADE,
        related_name='enrollments'
    )
    enrolled_at = models.DateTimeField(auto_now_add=True)
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        unique_together = ['user', 'program']
        ordering = ['-enrolled_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.program.title}"
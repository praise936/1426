from django.urls import path
from .views import (
    ProgramListView, ProgramDetailView,
    ProgramCreateView, ProgramUpdateView, ProgramDeleteView,
    ProgramEnrollmentListView, ProgramEnrollmentCreateView
)

urlpatterns = [
    # Public endpoints
    path('programs/', ProgramListView.as_view(), name='program_list'),
    path('programs/<int:pk>/', ProgramDetailView.as_view(), name='program_detail'),
    
    # Admin endpoints
    path('admin/programs/create/', ProgramCreateView.as_view(), name='program_create'),
    path('admin/programs/<int:pk>/update/', ProgramUpdateView.as_view(), name='program_update'),
    path('admin/programs/<int:pk>/delete/', ProgramDeleteView.as_view(), name='program_delete'),
    
    # Enrollment endpoints
    path('programs/enrollments/', ProgramEnrollmentListView.as_view(), name='enrollment_list'),
    path('programs/enroll/', ProgramEnrollmentCreateView.as_view(), name='enrollment_create'),
]
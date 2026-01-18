from django.urls import path
from .views import (
    EventListView, EventDetailView,
    EventCreateView, EventUpdateView, EventDeleteView,
    EventRegistrationListView, EventRegistrationCreateView
)

urlpatterns = [
    # Public endpoints
    path('events/', EventListView.as_view(), name='event_list'),
    path('events/<int:pk>/', EventDetailView.as_view(), name='event_detail'),
    
    # Admin endpoints
    path('admin/events/create/', EventCreateView.as_view(), name='event_create'),
    path('admin/events/<int:pk>/update/', EventUpdateView.as_view(), name='event_update'),
    path('admin/events/<int:pk>/delete/', EventDeleteView.as_view(), name='event_delete'),
    
    # Registration endpoints
    path('events/registrations/', EventRegistrationListView.as_view(), name='registration_list'),
    path('events/register/', EventRegistrationCreateView.as_view(), name='registration_create'),
]
from rest_framework import generics, permissions, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from .models import Event, EventRegistration
from .serializers import (
    EventSerializer, EventCreateSerializer,
    EventRegistrationSerializer, EventRegistrationCreateSerializer
)


class EventListView(generics.ListAPIView):
    """View to list all active events"""
    queryset = Event.objects.filter(is_active=True)
    serializer_class = EventSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['title', 'description', 'category', 'speaker']
    filterset_fields = ['category', 'virtual', 'is_free', 'status']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            if status_filter == 'upcoming':
                queryset = queryset.filter(date__gte=timezone.now().date())
            elif status_filter == 'past':
                queryset = queryset.filter(date__lt=timezone.now().date())
        
        # Filter by search query
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                title__icontains=search
            ) | queryset.filter(
                description__icontains=search
            ) | queryset.filter(
                speaker__icontains=search
            )
        
        return queryset.order_by('date', 'time')


class EventDetailView(generics.RetrieveAPIView):
    """View to get event details"""
    queryset = Event.objects.filter(is_active=True)
    serializer_class = EventSerializer
    permission_classes = [permissions.AllowAny]


class EventCreateView(generics.CreateAPIView):
    """View for admins to create events"""
    queryset = Event.objects.all()
    serializer_class = EventCreateSerializer
    permission_classes = [permissions.IsAdminUser]


class EventUpdateView(generics.UpdateAPIView):
    """View for admins to update events"""
    queryset = Event.objects.all()
    serializer_class = EventCreateSerializer
    permission_classes = [permissions.IsAdminUser]


class EventDeleteView(generics.DestroyAPIView):
    """View for admins to delete events"""
    queryset = Event.objects.all()
    permission_classes = [permissions.IsAdminUser]
    
    def perform_destroy(self, instance):
        # Soft delete by setting is_active to False
        instance.is_active = False
        instance.save()


class EventRegistrationListView(generics.ListAPIView):
    """View for users to see their event registrations"""
    serializer_class = EventRegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return EventRegistration.objects.filter(user=self.request.user)


class EventRegistrationCreateView(generics.CreateAPIView):
    """View for users to register for events"""
    serializer_class = EventRegistrationCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        
        return Response({
            'success': True,
            'message': 'Successfully registered for event',
            'registration': serializer.data
        }, status=status.HTTP_201_CREATED)
from rest_framework import generics, permissions, filters, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from .models import Program, ProgramEnrollment
from .serializers import (
    ProgramSerializer, ProgramCreateSerializer,
    ProgramEnrollmentSerializer, ProgramEnrollmentCreateSerializer
)


class ProgramListView(generics.ListAPIView):
    """View to list all active programs"""
    queryset = Program.objects.filter(is_active=True)
    serializer_class = ProgramSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [filters.SearchFilter, DjangoFilterBackend]
    search_fields = ['title', 'description', 'category']
    filterset_fields = ['category', 'level', 'is_free']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by search query
        search = self.request.query_params.get('search', None)
        if search:
            queryset = queryset.filter(
                title__icontains=search
            ) | queryset.filter(
                description__icontains=search
            ) | queryset.filter(
                category__icontains=search
            )
        
        return queryset.order_by('-created_at')


class ProgramDetailView(generics.RetrieveAPIView):
    """View to get program details"""
    queryset = Program.objects.filter(is_active=True)
    serializer_class = ProgramSerializer
    permission_classes = [permissions.AllowAny]


class ProgramCreateView(generics.CreateAPIView):
    """View for admins to create programs"""
    queryset = Program.objects.all()
    serializer_class = ProgramCreateSerializer
    permission_classes = [permissions.IsAdminUser]


class ProgramUpdateView(generics.UpdateAPIView):
    """View for admins to update programs"""
    queryset = Program.objects.all()
    serializer_class = ProgramCreateSerializer
    permission_classes = [permissions.IsAdminUser]


class ProgramDeleteView(generics.DestroyAPIView):
    """View for admins to delete programs"""
    queryset = Program.objects.all()
    permission_classes = [permissions.IsAdminUser]
    
    def perform_destroy(self, instance):
        # Soft delete by setting is_active to False
        instance.is_active = False
        instance.save()


class ProgramEnrollmentListView(generics.ListAPIView):
    """View for users to see their enrollments"""
    serializer_class = ProgramEnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return ProgramEnrollment.objects.filter(user=self.request.user)


class ProgramEnrollmentCreateView(generics.CreateAPIView):
    """View for users to enroll in programs"""
    serializer_class = ProgramEnrollmentCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        
        return Response({
            'success': True,
            'message': 'Successfully enrolled in program',
            'enrollment': serializer.data
        }, status=status.HTTP_201_CREATED)
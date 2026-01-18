# from rest_framework import serializers
# from .models import Event, EventRegistration
# from user.serializers import UserProfileSerializer


# class EventSerializer(serializers.ModelSerializer):
#     """Serializer for events"""
#     created_by = UserProfileSerializer(read_only=True)
    
#     class Meta:
#         model = Event
#         fields = [
#             'id', 'title', 'description', 'category', 'date', 'time',
#             'end_date', 'end_time', 'location', 'virtual', 'virtual_link',
#             'speaker', 'speaker_title', 'price', 'is_free', 'status',
#             'created_by', 'created_at', 'updated_at', 'is_active'
#         ]
#         read_only_fields = ['created_by', 'created_at', 'updated_at', 'is_active']


# class EventCreateSerializer(serializers.ModelSerializer):
#     """Serializer for creating events (admin only)"""
    
#     class Meta:
#         model = Event
#         fields = [
#             'title', 'description', 'category', 'date', 'time',
#             'end_date', 'end_time', 'location', 'virtual', 'virtual_link',
#             'speaker', 'speaker_title', 'price'
#         ]
    
#     def create(self, validated_data):
#         # Set created_by to the current user (admin)
#         validated_data['created_by'] = self.context['request'].user
#         return super().create(validated_data)


# class EventRegistrationSerializer(serializers.ModelSerializer):
#     """Serializer for event registrations"""
#     user = UserProfileSerializer(read_only=True)
#     event = EventSerializer(read_only=True)
    
#     class Meta:
#         model = EventRegistration
#         fields = ['id', 'user', 'event', 'registered_at', 'attended']
#         read_only_fields = ['user', 'event', 'registered_at']


# class EventRegistrationCreateSerializer(serializers.ModelSerializer):
#     """Serializer for creating registrations"""
    
#     class Meta:
#         model = EventRegistration
#         fields = ['event']
    
#     def validate(self, attrs):
#         user = self.context['request'].user
#         event = attrs['event']
        
#         # Check if already registered
#         if EventRegistration.objects.filter(user=user, event=event).exists():
#             raise serializers.ValidationError("You are already registered for this event.")
        
#         return attrs
    
#     def create(self, validated_data):
#         validated_data['user'] = self.context['request'].user
#         return super().create(validated_data)

from rest_framework import serializers
# from django.contrib.auth.models import User
from .models import User
from django.conf import settings
from .models import Event, Attendance
from django.utils import timezone
from user.serializers import UserProfileSerializer
# class UserSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = User
#         fields = ['id', 'username', 'email', 'first_name', 'last_name']
#         read_only_fields = fields

class EventSerializer(serializers.ModelSerializer):
    created_by = UserProfileSerializer(read_only=True)
    created_by_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(), 
        source='created_by',
        write_only=True,
        required=False
    )
    
    # Add these fields for better frontend handling
    attendee_count = serializers.SerializerMethodField()
    user_attending = serializers.SerializerMethodField()
    
    class Meta:
        model = Event
        fields = [
            'id',
            'title',
            'description',
            'category',
            'date',
            'time',
            'end_date',
            'end_time',
            'location',
            'virtual',
            'virtual_link',
            'speaker',
            'speaker_title',
            'price',
            'is_free',
            'status',
            'created_by',
            'created_by_id',
            'created_at',
            'updated_at',
            'attendee_count',
            'user_attending'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'created_by', 'attendee_count', 'user_attending']
    
    def get_attendee_count(self, obj):
        return obj.event_attendances.count()
    
    def get_user_attending(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.event_attendances.filter(user=request.user).exists()
        return False
    
    def validate(self, data):
        """Custom validation for event data"""
        errors = {}
        
        # Validate date and time
        if data.get('end_date') and data.get('date'):
            if data['end_date'] < data['date']:
                errors['end_date'] = "End date cannot be before start date"
        
        if data.get('end_time') and data.get('time') and data.get('end_date') == data.get('date'):
            if data['end_time'] <= data['time']:
                errors['end_time'] = "End time must be after start time for same-day events"
        
        # Validate virtual link for virtual events
        if data.get('virtual') and not data.get('virtual_link'):
            errors['virtual_link'] = "Virtual link is required for virtual events"
        
        # Validate price
        if data.get('price') and data['price'] < 0:
            errors['price'] = "Price cannot be negative"
        
        # Validate is_free and price consistency
        if data.get('is_free') and data.get('price') and data['price'] > 0:
            errors['is_free'] = "Free events must have price = 0"
        
        if errors:
            raise serializers.ValidationError(errors)
        
        return data
    
    def create(self, validated_data):
        """Create event with current user as creator"""
        request = self.context.get('request')
        
        # Set created_by to current user
        if request and request.user.is_authenticated:
            validated_data['created_by'] = request.user
        
        # Ensure free events have price = 0
        if validated_data.get('is_free'):
            validated_data['price'] = 0.00
        
        return super().create(validated_data)
    
    def update(self, instance, validated_data):
        """Update event ensuring free events have price = 0"""
        if validated_data.get('is_free'):
            validated_data['price'] = 0.00
        
        return super().update(instance, validated_data)


class AttendanceSerializer(serializers.ModelSerializer):
    user = UserProfileSerializer(read_only=True)
    user_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='user',
        write_only=True
    )
    
    event = EventSerializer(read_only=True)
    event_id = serializers.PrimaryKeyRelatedField(
        queryset=Event.objects.all(),
        source='event',
        write_only=True
    )
    
    class Meta:
        model = Attendance
        fields = [
            'id',
            'user',
            'user_id',
            'event',
            'event_id',
            'confirmed_at',
            'attended',
            'notes'
        ]
        read_only_fields = ['id', 'confirmed_at']
    
    def validate(self, data):
        """Prevent duplicate attendance entries"""
        request = self.context.get('request')
        
        if self.instance is None:  # Only for create
            user = data.get('user')
            event = data.get('event')
            
            if Attendance.objects.filter(user=user, event=event).exists():
                raise serializers.ValidationError(
                    {"non_field_errors": "User has already confirmed attendance for this event"}
                )
        
        return data


class CreateEventSerializer(serializers.ModelSerializer):
    """Simplified serializer for creating events (matches your frontend form)"""
    class Meta:
        model = Event
        fields = [
            'title',
            'description',
            'category',
            'date',
            'time',
            'end_date',
            'end_time',
            'location',
            'virtual',
            'virtual_link',
            'speaker',
            'speaker_title',
            'price',
            'is_free',
            'status'
        ]
    
    def validate(self, data):
        """Custom validation for create event form"""
        errors = {}
        
        # Ensure price is provided for non-free events
        if not data.get('is_free') and not data.get('price'):
            errors['price'] = "Price is required for non-free events"
        
        # Auto-set is_free if price is 0
        if data.get('price') == 0:
            data['is_free'] = True
        
        if errors:
            raise serializers.ValidationError(errors)
        
        return data
    
    def create(self, validated_data):
        """Create event with current user as creator"""
        request = self.context.get('request')
        
        # Set created_by to current user
        if request and request.user.is_authenticated:
            validated_data['created_by'] = request.user
        
        return super().create(validated_data)
from rest_framework import serializers
from .models import Program, ProgramEnrollment
from user.serializers import UserProfileSerializer


class ProgramSerializer(serializers.ModelSerializer):
    """Serializer for programs"""
    created_by = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = Program
        fields = [
            'id', 'title', 'description', 'category', 'duration',
            'level', 'instructor', 'price', 'is_free',
            'start_date', 'end_date', 'created_by', 'created_at',
            'updated_at', 'is_active'
        ]
        read_only_fields = ['created_by', 'created_at', 'updated_at', 'is_active']


class ProgramCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating programs (admin only)"""
    
    class Meta:
        model = Program
        fields = [
            'title', 'description', 'category', 'duration',
            'level', 'instructor', 'price',
            'start_date', 'end_date'
        ]
    
    def create(self, validated_data):
        # Set created_by to the current user (admin)
        validated_data['created_by'] = self.context['request'].user
        return super().create(validated_data)


class ProgramEnrollmentSerializer(serializers.ModelSerializer):
    """Serializer for program enrollments"""
    user = UserProfileSerializer(read_only=True)
    program = ProgramSerializer(read_only=True)
    
    class Meta:
        model = ProgramEnrollment
        fields = ['id', 'user', 'program', 'enrolled_at', 'completed', 'completed_at']
        read_only_fields = ['user', 'program', 'enrolled_at']


class ProgramEnrollmentCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating enrollments"""
    
    class Meta:
        model = ProgramEnrollment
        fields = ['program']
    
    def validate(self, attrs):
        user = self.context['request'].user
        program = attrs['program']
        
        # Check if already enrolled
        if ProgramEnrollment.objects.filter(user=user, program=program).exists():
            raise serializers.ValidationError("You are already enrolled in this program.")
        
        return attrs
    
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
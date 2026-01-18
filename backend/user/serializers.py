from rest_framework import serializers
from django.contrib.auth import authenticate
from django.utils.translation import gettext_lazy as _
from .models import User


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    password = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'}
    )
    # confirm_password = serializers.CharField(
    #     write_only=True,
    #     required=True,
    #     style={'input_type': 'password'}
    # )
    
    class Meta:
        model = User
        fields = ('username', 'password')
        extra_kwargs = {
            'username': {'required': True, 'min_length': 3, 'max_length': 30}
        }
    
    def validate(self, attrs):
        # Check if passwords match
        
        
        # Check password strength
        password = attrs['password']
        if len(password) < 8:
            raise serializers.ValidationError({
                "password": "Password must be at least 8 characters long."
            })
        
        # Check username uniqueness (handled by model, but custom message)
        username = attrs.get('username')
        if User.objects.filter(username=username).exists():
            raise serializers.ValidationError({
                "username": "A user with this username already exists."
            })
        
        return attrs
    
    def create(self, validated_data):
        # Remove confirm_password from validated data
 
        
        # Create user
        user = User.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password']
        )
        
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    username = serializers.CharField(
        required=True,
        help_text="Enter your username"
    )
    password = serializers.CharField(
        write_only=True,
        required=True,
        style={'input_type': 'password'},
        help_text="Enter your password"
    )
    
    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')
        
        if username and password:
            # Authenticate user
            user = authenticate(
                request=self.context.get('request'),
                username=username,
                password=password
            )
            
            if not user:
                msg = _('Unable to log in with provided credentials.')
                raise serializers.ValidationError(msg, code='authorization')
            
            if not user.is_active:
                msg = _('User account is disabled.')
                raise serializers.ValidationError(msg, code='authorization')
            
            attrs['user'] = user
        else:
            msg = _('Must include "username" and "password".')
            raise serializers.ValidationError(msg, code='authorization')
        
        return attrs


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profile"""
    
    class Meta:
        model = User
        fields = (
            'id', 'username', 'first_name', 'last_name', 
            'role', 'specialty', 'experience_years', 'company',
            'date_joined', 'last_login'
        )
        read_only_fields = ('id', 'username', 'date_joined', 'last_login', 'role')


class AdminUserSerializer(serializers.ModelSerializer):
    """Serializer for admin user management"""
    
    class Meta:
        model = User
        fields = (
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'specialty', 'experience_years', 'company',
            'is_active', 'is_staff', 'date_joined', 'last_login'
        )
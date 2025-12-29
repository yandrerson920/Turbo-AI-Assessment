"""
Comprehensive tests for the Users app.
Tests cover models, serializers, and API views.
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from apps.notes.models import Category
from .serializers import UserSerializer, RegisterSerializer, CustomTokenObtainPairSerializer

User = get_user_model()


class UserModelTests(TestCase):
    """Tests for the custom User model."""

    def test_create_user_with_email_successful(self):
        """Test creating a new user with an email is successful."""
        email = 'test@example.com'
        password = 'testpass123'
        user = User.objects.create_user(email=email, password=password)

        self.assertEqual(user.email, email)
        self.assertTrue(user.check_password(password))
        self.assertTrue(user.is_active)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)

    def test_new_user_email_normalized(self):
        """Test the email for a new user is normalized."""
        sample_emails = [
            ['test1@EXAMPLE.com', 'test1@example.com'],
            ['Test2@Example.com', 'Test2@example.com'],
            ['TEST3@EXAMPLE.COM', 'TEST3@example.com'],
            ['test4@example.COM', 'test4@example.com'],
        ]
        for i, (email, expected) in enumerate(sample_emails):
            user = User.objects.create_user(email=email, password='test123')
            self.assertEqual(user.email, expected)

    def test_new_user_without_email_raises_error(self):
        """Test creating a user without an email raises ValueError."""
        with self.assertRaises(ValueError):
            User.objects.create_user(email='', password='test123')

    def test_create_superuser(self):
        """Test creating a superuser."""
        user = User.objects.create_superuser(
            email='admin@example.com',
            password='adminpass123'
        )

        self.assertTrue(user.is_superuser)
        self.assertTrue(user.is_staff)
        self.assertTrue(user.is_active)

    def test_create_superuser_without_is_staff_raises_error(self):
        """Test creating a superuser without is_staff raises ValueError."""
        with self.assertRaises(ValueError):
            User.objects.create_superuser(
                email='admin@example.com',
                password='adminpass123',
                is_staff=False
            )

    def test_create_superuser_without_is_superuser_raises_error(self):
        """Test creating a superuser without is_superuser raises ValueError."""
        with self.assertRaises(ValueError):
            User.objects.create_superuser(
                email='admin@example.com',
                password='adminpass123',
                is_superuser=False
            )

    def test_user_str_representation(self):
        """Test the user string representation."""
        user = User.objects.create_user(
            email='test@example.com',
            password='test123'
        )
        self.assertEqual(str(user), 'test@example.com')

    def test_user_timestamps(self):
        """Test that user has created_at and updated_at timestamps."""
        user = User.objects.create_user(
            email='test@example.com',
            password='test123'
        )
        self.assertIsNotNone(user.created_at)
        self.assertIsNotNone(user.updated_at)


class UserSerializerTests(TestCase):
    """Tests for User serializers."""

    def setUp(self):
        """Set up test user."""
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )

    def test_user_serializer_contains_expected_fields(self):
        """Test that UserSerializer contains expected fields."""
        serializer = UserSerializer(self.user)
        self.assertEqual(set(serializer.data.keys()), {'id', 'email', 'created_at'})

    def test_user_serializer_data(self):
        """Test that UserSerializer returns correct data."""
        serializer = UserSerializer(self.user)
        self.assertEqual(serializer.data['email'], 'test@example.com')
        self.assertEqual(serializer.data['id'], self.user.id)


class RegisterSerializerTests(TestCase):
    """Tests for RegisterSerializer."""

    def test_register_serializer_valid_data(self):
        """Test registration with valid data."""
        data = {'email': 'newuser@example.com', 'password': 'newpass123'}
        serializer = RegisterSerializer(data=data)
        self.assertTrue(serializer.is_valid())

    def test_register_serializer_creates_user(self):
        """Test that serializer creates a user correctly."""
        data = {'email': 'newuser@example.com', 'password': 'newpass123'}
        serializer = RegisterSerializer(data=data)
        self.assertTrue(serializer.is_valid())
        user = serializer.save()
        self.assertEqual(user.email, 'newuser@example.com')
        self.assertTrue(user.check_password('newpass123'))

    def test_register_serializer_password_min_length(self):
        """Test that password must be at least 6 characters."""
        data = {'email': 'newuser@example.com', 'password': '12345'}
        serializer = RegisterSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('password', serializer.errors)

    def test_register_serializer_password_write_only(self):
        """Test that password field is write-only."""
        data = {'email': 'newuser@example.com', 'password': 'newpass123'}
        serializer = RegisterSerializer(data=data)
        serializer.is_valid()
        user = serializer.save()
        
        # Serialize the user back
        serializer = RegisterSerializer(user)
        self.assertNotIn('password', serializer.data)

    def test_register_serializer_invalid_email(self):
        """Test that invalid email is rejected."""
        data = {'email': 'invalid-email', 'password': 'testpass123'}
        serializer = RegisterSerializer(data=data)
        self.assertFalse(serializer.is_valid())


class AuthAPITests(APITestCase):
    """Tests for authentication API endpoints."""

    def setUp(self):
        """Set up test client and user."""
        self.client = APIClient()
        self.register_url = '/api/auth/register/'
        self.login_url = '/api/auth/login/'
        self.me_url = '/api/auth/me/'

    def test_register_user_success(self):
        """Test successful user registration."""
        data = {'email': 'test@example.com', 'password': 'testpass123'}
        response = self.client.post(self.register_url, data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email='test@example.com').exists())

    def test_register_creates_default_categories(self):
        """Test that registration creates default categories."""
        data = {'email': 'test@example.com', 'password': 'testpass123'}
        response = self.client.post(self.register_url, data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        
        user = User.objects.get(email='test@example.com')
        categories = Category.objects.filter(user=user)
        
        self.assertEqual(categories.count(), 3)
        category_names = list(categories.values_list('name', flat=True))
        self.assertIn('Random Thoughts', category_names)
        self.assertIn('School', category_names)
        self.assertIn('Personal', category_names)

    def test_register_user_duplicate_email(self):
        """Test registration with duplicate email fails."""
        User.objects.create_user(email='test@example.com', password='testpass123')
        
        data = {'email': 'test@example.com', 'password': 'newpass123'}
        response = self.client.post(self.register_url, data)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_user_short_password(self):
        """Test registration with short password fails."""
        data = {'email': 'test@example.com', 'password': '12345'}
        response = self.client.post(self.register_url, data)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_register_user_missing_fields(self):
        """Test registration with missing fields fails."""
        data = {'email': 'test@example.com'}
        response = self.client.post(self.register_url, data)

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_user_success(self):
        """Test successful user login."""
        User.objects.create_user(email='test@example.com', password='testpass123')
        
        data = {'email': 'test@example.com', 'password': 'testpass123'}
        response = self.client.post(self.login_url, data)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertIn('user', response.data)
        self.assertEqual(response.data['user']['email'], 'test@example.com')

    def test_login_user_invalid_password(self):
        """Test login with invalid password fails."""
        User.objects.create_user(email='test@example.com', password='testpass123')
        
        data = {'email': 'test@example.com', 'password': 'wrongpassword'}
        response = self.client.post(self.login_url, data)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_login_user_nonexistent(self):
        """Test login with nonexistent user fails."""
        data = {'email': 'nonexistent@example.com', 'password': 'testpass123'}
        response = self.client.post(self.login_url, data)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_get_me_authenticated(self):
        """Test getting current user info when authenticated."""
        user = User.objects.create_user(email='test@example.com', password='testpass123')
        refresh = RefreshToken.for_user(user)
        
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
        response = self.client.get(self.me_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'test@example.com')
        self.assertEqual(response.data['id'], user.id)

    def test_get_me_unauthenticated(self):
        """Test getting current user info when not authenticated fails."""
        response = self.client.get(self.me_url)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_token_refresh(self):
        """Test refreshing access token."""
        user = User.objects.create_user(email='test@example.com', password='testpass123')
        refresh = RefreshToken.for_user(user)

        response = self.client.post('/api/token/refresh/', {'refresh': str(refresh)})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)



"""
Additional tests for User Manager edge cases.
"""
from django.test import TestCase
from django.contrib.auth import get_user_model

User = get_user_model()


class UserManagerEdgeCaseTests(TestCase):
    """Additional edge case tests for UserManager."""

    def test_create_user_with_extra_fields(self):
        """Test creating a user with extra fields."""
        user = User.objects.create_user(
            email='test@example.com',
            password='testpass123',
            is_active=True
        )
        self.assertTrue(user.is_active)

    def test_create_user_with_none_password(self):
        """Test creating a user with None password."""
        user = User.objects.create_user(
            email='test@example.com',
            password=None
        )
        self.assertFalse(user.has_usable_password())

    def test_create_superuser_with_default_flags(self):
        """Test superuser creation sets default flags correctly."""
        user = User.objects.create_superuser(
            email='admin@example.com',
            password='adminpass123'
        )
        self.assertTrue(user.is_staff)
        self.assertTrue(user.is_superuser)
        self.assertTrue(user.is_active)

    def test_normalize_email_preserves_local_part(self):
        """Test that email normalization preserves local part case."""
        user = User.objects.create_user(
            email='MyEmail@EXAMPLE.com',
            password='test123'
        )
        # Local part should be preserved, domain lowercased
        self.assertEqual(user.email, 'MyEmail@example.com')

    def test_user_model_meta(self):
        """Test User model meta options."""
        self.assertEqual(User._meta.db_table, 'users')
        self.assertEqual(User._meta.verbose_name, 'user')
        self.assertEqual(User._meta.verbose_name_plural, 'users')

    def test_user_username_field(self):
        """Test that USERNAME_FIELD is email."""
        self.assertEqual(User.USERNAME_FIELD, 'email')

    def test_user_required_fields_is_empty(self):
        """Test that REQUIRED_FIELDS is empty for email-based auth."""
        self.assertEqual(User.REQUIRED_FIELDS, [])

    def test_user_is_active_default(self):
        """Test that new users are active by default."""
        user = User.objects.create_user(
            email='test@example.com',
            password='test123'
        )
        self.assertTrue(user.is_active)

    def test_user_is_not_staff_by_default(self):
        """Test that new users are not staff by default."""
        user = User.objects.create_user(
            email='test@example.com',
            password='test123'
        )
        self.assertFalse(user.is_staff)



"""
Comprehensive tests for the Notes app.
Tests cover models, serializers, and API views.
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Note, Category
from .serializers import NoteSerializer, NoteDetailSerializer, CategorySerializer

User = get_user_model()


class CategoryModelTests(TestCase):
    """Tests for the Category model."""

    def setUp(self):
        """Set up test user."""
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )

    def test_create_category_successful(self):
        """Test creating a category is successful."""
        category = Category.objects.create(
            user=self.user,
            name='Work',
            color='#FF5733'
        )

        self.assertEqual(category.name, 'Work')
        self.assertEqual(category.color, '#FF5733')
        self.assertEqual(category.user, self.user)

    def test_category_default_color(self):
        """Test that category has default color."""
        category = Category.objects.create(
            user=self.user,
            name='Work'
        )

        self.assertEqual(category.color, '#E9967A')

    def test_category_str_representation(self):
        """Test the category string representation."""
        category = Category.objects.create(
            user=self.user,
            name='Work'
        )

        self.assertEqual(str(category), 'Work')

    def test_category_unique_per_user(self):
        """Test that category names are unique per user."""
        Category.objects.create(user=self.user, name='Work')
        
        with self.assertRaises(Exception):
            Category.objects.create(user=self.user, name='Work')

    def test_same_category_name_different_users(self):
        """Test that different users can have categories with the same name."""
        user2 = User.objects.create_user(
            email='test2@example.com',
            password='testpass123'
        )
        
        cat1 = Category.objects.create(user=self.user, name='Work')
        cat2 = Category.objects.create(user=user2, name='Work')

        self.assertEqual(cat1.name, cat2.name)
        self.assertNotEqual(cat1.user, cat2.user)

    def test_category_has_created_at(self):
        """Test that category has created_at timestamp."""
        category = Category.objects.create(
            user=self.user,
            name='Work'
        )

        self.assertIsNotNone(category.created_at)

    def test_category_ordering_by_name(self):
        """Test that categories are ordered by name."""
        Category.objects.create(user=self.user, name='Zebra')
        Category.objects.create(user=self.user, name='Apple')
        Category.objects.create(user=self.user, name='Banana')

        categories = Category.objects.filter(user=self.user)
        names = list(categories.values_list('name', flat=True))
        
        self.assertEqual(names, ['Apple', 'Banana', 'Zebra'])


class NoteModelTests(TestCase):
    """Tests for the Note model."""

    def setUp(self):
        """Set up test user and category."""
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )
        self.category = Category.objects.create(
            user=self.user,
            name='Work'
        )

    def test_create_note_successful(self):
        """Test creating a note is successful."""
        note = Note.objects.create(
            user=self.user,
            category=self.category,
            title='Test Note',
            content='This is a test note.'
        )

        self.assertEqual(note.title, 'Test Note')
        self.assertEqual(note.content, 'This is a test note.')
        self.assertEqual(note.user, self.user)
        self.assertEqual(note.category, self.category)

    def test_note_without_category(self):
        """Test creating a note without a category."""
        note = Note.objects.create(
            user=self.user,
            title='Test Note',
            content='This is a test note.'
        )

        self.assertIsNone(note.category)

    def test_note_with_blank_title(self):
        """Test creating a note with blank title."""
        note = Note.objects.create(
            user=self.user,
            category=self.category,
            title='',
            content='Content only.'
        )

        self.assertEqual(note.title, '')

    def test_note_str_representation_with_title(self):
        """Test the note string representation with title."""
        note = Note.objects.create(
            user=self.user,
            title='My Note'
        )

        self.assertEqual(str(note), 'My Note')

    def test_note_str_representation_without_title(self):
        """Test the note string representation without title."""
        note = Note.objects.create(
            user=self.user,
            title=''
        )

        self.assertEqual(str(note), f'Note #{note.id}')

    def test_note_timestamps(self):
        """Test that note has created_at and updated_at timestamps."""
        note = Note.objects.create(
            user=self.user,
            title='Test Note'
        )

        self.assertIsNotNone(note.created_at)
        self.assertIsNotNone(note.updated_at)

    def test_note_updated_at_changes_on_update(self):
        """Test that updated_at changes when note is updated."""
        note = Note.objects.create(
            user=self.user,
            title='Test Note'
        )
        original_updated_at = note.updated_at

        note.title = 'Updated Title'
        note.save()

        self.assertNotEqual(note.updated_at, original_updated_at)

    def test_note_ordering_by_updated_at_desc(self):
        """Test that notes are ordered by updated_at descending."""
        note1 = Note.objects.create(user=self.user, title='First')
        note2 = Note.objects.create(user=self.user, title='Second')
        note3 = Note.objects.create(user=self.user, title='Third')

        # Update the first note to make it the most recent
        note1.content = 'Updated content'
        note1.save()

        notes = Note.objects.filter(user=self.user)
        self.assertEqual(notes.first(), note1)

    def test_note_category_set_null_on_delete(self):
        """Test that note's category is set to null when category is deleted."""
        note = Note.objects.create(
            user=self.user,
            category=self.category,
            title='Test Note'
        )

        self.category.delete()
        note.refresh_from_db()

        self.assertIsNone(note.category)


class CategorySerializerTests(TestCase):
    """Tests for CategorySerializer."""

    def setUp(self):
        """Set up test user and category."""
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )
        self.category = Category.objects.create(
            user=self.user,
            name='Work',
            color='#FF5733'
        )

    def test_category_serializer_contains_expected_fields(self):
        """Test that CategorySerializer contains expected fields."""
        serializer = CategorySerializer(self.category)
        self.assertEqual(
            set(serializer.data.keys()),
            {'id', 'name', 'color', 'notes_count', 'created_at'}
        )

    def test_category_serializer_notes_count_zero(self):
        """Test notes_count is zero when no notes."""
        serializer = CategorySerializer(self.category)
        self.assertEqual(serializer.data['notes_count'], 0)

    def test_category_serializer_notes_count(self):
        """Test notes_count reflects actual note count."""
        Note.objects.create(user=self.user, category=self.category, title='Note 1')
        Note.objects.create(user=self.user, category=self.category, title='Note 2')

        serializer = CategorySerializer(self.category)
        self.assertEqual(serializer.data['notes_count'], 2)


class NoteSerializerTests(TestCase):
    """Tests for NoteSerializer."""

    def setUp(self):
        """Set up test user, category, and note."""
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )
        self.category = Category.objects.create(
            user=self.user,
            name='Work',
            color='#FF5733'
        )
        self.note = Note.objects.create(
            user=self.user,
            category=self.category,
            title='Test Note',
            content='Test content'
        )

    def test_note_serializer_contains_expected_fields(self):
        """Test that NoteSerializer contains expected fields."""
        serializer = NoteSerializer(self.note)
        expected_fields = {
            'id', 'title', 'content', 'category', 'category_name',
            'category_color', 'created_at', 'updated_at'
        }
        self.assertEqual(set(serializer.data.keys()), expected_fields)

    def test_note_serializer_includes_category_name(self):
        """Test that serializer includes category_name."""
        serializer = NoteSerializer(self.note)
        self.assertEqual(serializer.data['category_name'], 'Work')

    def test_note_serializer_includes_category_color(self):
        """Test that serializer includes category_color."""
        serializer = NoteSerializer(self.note)
        self.assertEqual(serializer.data['category_color'], '#FF5733')

    def test_note_serializer_null_category(self):
        """Test serializer with null category."""
        note = Note.objects.create(
            user=self.user,
            title='No Category Note'
        )
        serializer = NoteSerializer(note)
        
        self.assertIsNone(serializer.data['category'])
        self.assertIsNone(serializer.data['category_name'])
        self.assertIsNone(serializer.data['category_color'])


class CategoryAPITests(APITestCase):
    """Tests for Category API endpoints."""

    def setUp(self):
        """Set up test client and user."""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )
        self.refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.refresh.access_token}')
        
        self.category = Category.objects.create(
            user=self.user,
            name='Work',
            color='#FF5733'
        )
        self.categories_url = '/api/notes/categories/'

    def test_list_categories(self):
        """Test listing categories for authenticated user."""
        Category.objects.create(user=self.user, name='Personal')
        
        response = self.client.get(self.categories_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

    def test_list_categories_includes_notes_count(self):
        """Test that category list includes notes_count."""
        Note.objects.create(user=self.user, category=self.category, title='Note 1')
        
        response = self.client.get(self.categories_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        category_data = next(c for c in response.data if c['name'] == 'Work')
        self.assertEqual(category_data['notes_count'], 1)

    def test_list_categories_user_isolation(self):
        """Test that users only see their own categories."""
        user2 = User.objects.create_user(email='user2@example.com', password='pass123')
        Category.objects.create(user=user2, name='Other User Category')
        
        response = self.client.get(self.categories_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Work')

    def test_create_category(self):
        """Test creating a category."""
        data = {'name': 'New Category', 'color': '#00FF00'}
        
        response = self.client.post(self.categories_url, data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['name'], 'New Category')
        self.assertTrue(Category.objects.filter(name='New Category').exists())

    def test_create_category_unauthenticated(self):
        """Test creating a category without authentication fails."""
        self.client.credentials()  # Remove authentication
        data = {'name': 'New Category'}
        
        response = self.client.post(self.categories_url, data)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_update_category(self):
        """Test updating a category."""
        url = f'{self.categories_url}{self.category.id}/'
        data = {'name': 'Updated Work', 'color': '#0000FF'}
        
        response = self.client.put(url, data)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.category.refresh_from_db()
        self.assertEqual(self.category.name, 'Updated Work')
        self.assertEqual(self.category.color, '#0000FF')

    def test_partial_update_category(self):
        """Test partially updating a category."""
        url = f'{self.categories_url}{self.category.id}/'
        data = {'color': '#0000FF'}
        
        response = self.client.patch(url, data)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.category.refresh_from_db()
        self.assertEqual(self.category.color, '#0000FF')
        self.assertEqual(self.category.name, 'Work')  # Name unchanged

    def test_delete_category(self):
        """Test deleting a category."""
        url = f'{self.categories_url}{self.category.id}/'
        
        response = self.client.delete(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Category.objects.filter(id=self.category.id).exists())

    def test_retrieve_category(self):
        """Test retrieving a single category."""
        url = f'{self.categories_url}{self.category.id}/'
        
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Work')


class NoteAPITests(APITestCase):
    """Tests for Note API endpoints."""

    def setUp(self):
        """Set up test client, user, and category."""
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )
        self.refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.refresh.access_token}')
        
        self.category = Category.objects.create(
            user=self.user,
            name='Work',
            color='#FF5733'
        )
        self.note = Note.objects.create(
            user=self.user,
            category=self.category,
            title='Test Note',
            content='Test content'
        )
        self.notes_url = '/api/notes/'

    def test_list_notes(self):
        """Test listing notes for authenticated user."""
        Note.objects.create(user=self.user, title='Second Note')
        
        response = self.client.get(self.notes_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

    def test_list_notes_user_isolation(self):
        """Test that users only see their own notes."""
        user2 = User.objects.create_user(email='user2@example.com', password='pass123')
        Note.objects.create(user=user2, title='Other User Note')
        
        response = self.client.get(self.notes_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_list_notes_filter_by_category(self):
        """Test filtering notes by category."""
        category2 = Category.objects.create(user=self.user, name='Personal')
        Note.objects.create(user=self.user, category=category2, title='Personal Note')
        
        response = self.client.get(f'{self.notes_url}?category={self.category.id}')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], 'Test Note')

    def test_create_note(self):
        """Test creating a note."""
        data = {
            'title': 'New Note',
            'content': 'New content',
            'category': self.category.id
        }
        
        response = self.client.post(self.notes_url, data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], 'New Note')
        self.assertTrue(Note.objects.filter(title='New Note').exists())

    def test_create_note_without_category_uses_default(self):
        """Test creating a note without category uses the first category."""
        data = {'title': 'No Category Note'}
        
        response = self.client.post(self.notes_url, data)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        # Should use the first category (Work)
        self.assertEqual(response.data['category'], self.category.id)

    def test_create_note_unauthenticated(self):
        """Test creating a note without authentication fails."""
        self.client.credentials()  # Remove authentication
        data = {'title': 'New Note'}
        
        response = self.client.post(self.notes_url, data)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_retrieve_note(self):
        """Test retrieving a single note."""
        url = f'{self.notes_url}{self.note.id}/'
        
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Test Note')
        self.assertEqual(response.data['category_name'], 'Work')

    def test_update_note(self):
        """Test updating a note."""
        url = f'{self.notes_url}{self.note.id}/'
        data = {
            'title': 'Updated Title',
            'content': 'Updated content',
            'category': self.category.id
        }
        
        response = self.client.put(url, data)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.note.refresh_from_db()
        self.assertEqual(self.note.title, 'Updated Title')
        self.assertEqual(self.note.content, 'Updated content')

    def test_partial_update_note(self):
        """Test partially updating a note."""
        url = f'{self.notes_url}{self.note.id}/'
        data = {'title': 'Updated Title Only'}
        
        response = self.client.patch(url, data)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.note.refresh_from_db()
        self.assertEqual(self.note.title, 'Updated Title Only')
        self.assertEqual(self.note.content, 'Test content')  # Content unchanged

    def test_delete_note(self):
        """Test deleting a note."""
        url = f'{self.notes_url}{self.note.id}/'
        
        response = self.client.delete(url)

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Note.objects.filter(id=self.note.id).exists())

    def test_notes_summary(self):
        """Test getting notes summary."""
        Note.objects.create(user=self.user, category=self.category, title='Note 2')
        
        response = self.client.get(f'{self.notes_url}summary/')

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total_notes'], 2)
        self.assertIn('categories', response.data)

    def test_notes_summary_unauthenticated(self):
        """Test getting notes summary without authentication fails."""
        self.client.credentials()  # Remove authentication
        
        response = self.client.get(f'{self.notes_url}summary/')

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_update_note_changes_updated_at(self):
        """Test that updating a note changes its updated_at timestamp."""
        original_updated_at = self.note.updated_at
        url = f'{self.notes_url}{self.note.id}/'
        
        response = self.client.patch(url, {'title': 'Changed'})

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.note.refresh_from_db()
        self.assertNotEqual(self.note.updated_at, original_updated_at)

    def test_cannot_access_other_users_note(self):
        """Test that users cannot access other users' notes."""
        user2 = User.objects.create_user(email='user2@example.com', password='pass123')
        refresh2 = RefreshToken.for_user(user2)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh2.access_token}')
        
        url = f'{self.notes_url}{self.note.id}/'
        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)



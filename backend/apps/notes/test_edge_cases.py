"""
Additional edge case tests for Notes app.
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Note, Category
from .serializers import NoteSerializer, CategorySerializer

User = get_user_model()


class NoteModelEdgeCaseTests(TestCase):
    """Edge case tests for Note model."""

    def setUp(self):
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )

    def test_note_with_very_long_title(self):
        """Test note with maximum length title."""
        long_title = 'a' * 500
        note = Note.objects.create(
            user=self.user,
            title=long_title
        )
        self.assertEqual(len(note.title), 500)

    def test_note_with_unicode_content(self):
        """Test note with unicode characters."""
        note = Note.objects.create(
            user=self.user,
            title='Unicode Test 日本語 🎉',
            content='Content with émojis 🚀 and äccénts'
        )
        self.assertIn('🎉', note.title)
        self.assertIn('🚀', note.content)

    def test_multiple_notes_same_category(self):
        """Test multiple notes can belong to same category."""
        category = Category.objects.create(
            user=self.user,
            name='Test Category'
        )
        note1 = Note.objects.create(user=self.user, category=category, title='Note 1')
        note2 = Note.objects.create(user=self.user, category=category, title='Note 2')
        
        self.assertEqual(note1.category, note2.category)
        self.assertEqual(category.notes.count(), 2)

    def test_note_content_can_be_multiline(self):
        """Test note content with multiple lines."""
        content = "Line 1\nLine 2\nLine 3\n\nLine 5"
        note = Note.objects.create(
            user=self.user,
            content=content
        )
        self.assertEqual(note.content, content)
        self.assertEqual(note.content.count('\n'), 4)


class CategoryModelEdgeCaseTests(TestCase):
    """Edge case tests for Category model."""

    def setUp(self):
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )

    def test_category_with_special_characters(self):
        """Test category with special characters in name."""
        category = Category.objects.create(
            user=self.user,
            name="Work & Life",
            color='#123456'
        )
        self.assertEqual(category.name, "Work & Life")

    def test_category_hex_color_validation(self):
        """Test category stores hex color correctly."""
        category = Category.objects.create(
            user=self.user,
            name='Test',
            color='#AABBCC'
        )
        self.assertEqual(category.color, '#AABBCC')

    def test_category_notes_count_after_delete(self):
        """Test notes count updates after note deletion."""
        category = Category.objects.create(
            user=self.user,
            name='Test Category'
        )
        note = Note.objects.create(
            user=self.user,
            category=category,
            title='Test Note'
        )
        
        self.assertEqual(category.notes.count(), 1)
        note.delete()
        self.assertEqual(category.notes.count(), 0)


class NoteSerializerEdgeCaseTests(TestCase):
    """Edge case tests for serializers."""

    def setUp(self):
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )

    def test_note_serializer_with_deleted_category(self):
        """Test serializer handles deleted category gracefully."""
        category = Category.objects.create(
            user=self.user,
            name='Temp Category'
        )
        note = Note.objects.create(
            user=self.user,
            category=category,
            title='Test Note'
        )
        category.delete()
        note.refresh_from_db()
        
        serializer = NoteSerializer(note)
        self.assertIsNone(serializer.data['category'])
        self.assertIsNone(serializer.data['category_name'])

    def test_category_serializer_many(self):
        """Test serializing multiple categories."""
        Category.objects.create(user=self.user, name='Cat 1')
        Category.objects.create(user=self.user, name='Cat 2')
        
        categories = Category.objects.filter(user=self.user)
        serializer = CategorySerializer(categories, many=True)
        
        self.assertEqual(len(serializer.data), 2)


class NoteAPIEdgeCaseTests(APITestCase):
    """Edge case API tests."""

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            email='test@example.com',
            password='testpass123'
        )
        self.refresh = RefreshToken.for_user(self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self.refresh.access_token}')
        
        self.category = Category.objects.create(
            user=self.user,
            name='Work'
        )

    def test_create_note_with_empty_body(self):
        """Test creating a note with empty request body uses defaults."""
        response = self.client.post('/api/notes/', {})
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], '')
        self.assertEqual(response.data['content'], '')

    def test_update_note_partial_fields(self):
        """Test updating only specific fields of a note."""
        note = Note.objects.create(
            user=self.user,
            category=self.category,
            title='Original Title',
            content='Original Content'
        )
        
        response = self.client.patch(f'/api/notes/{note.id}/', {'title': 'New Title'})
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'New Title')
        self.assertEqual(response.data['content'], 'Original Content')

    def test_filter_notes_by_nonexistent_category(self):
        """Test filtering by non-existent category returns empty list."""
        Note.objects.create(
            user=self.user,
            category=self.category,
            title='Test Note'
        )
        
        response = self.client.get('/api/notes/?category=99999')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)

    def test_get_note_by_id(self):
        """Test retrieving a specific note by ID."""
        note = Note.objects.create(
            user=self.user,
            category=self.category,
            title='Test Note',
            content='Test Content'
        )
        
        response = self.client.get(f'/api/notes/{note.id}/')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Test Note')

    def test_delete_nonexistent_note(self):
        """Test deleting non-existent note returns 404."""
        response = self.client.delete('/api/notes/99999/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_update_category_of_note(self):
        """Test changing a note's category."""
        note = Note.objects.create(
            user=self.user,
            category=self.category,
            title='Test Note'
        )
        new_category = Category.objects.create(
            user=self.user,
            name='New Category',
            color='#FF0000'
        )
        
        response = self.client.patch(
            f'/api/notes/{note.id}/',
            {'category': new_category.id}
        )
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['category'], new_category.id)

    def test_notes_summary_with_empty_categories(self):
        """Test summary includes categories with zero notes."""
        Category.objects.create(user=self.user, name='Empty Category')
        
        response = self.client.get('/api/notes/summary/')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['total_notes'], 0)
        self.assertEqual(len(response.data['categories']), 2)  # Work + Empty Category



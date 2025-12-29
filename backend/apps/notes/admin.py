"""
Admin configuration for Notes.
"""
from django.contrib import admin
from .models import Note, Category


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    """Admin for Category model."""

    list_display = ('name', 'user', 'color', 'created_at')
    list_filter = ('user',)
    search_fields = ('name',)


@admin.register(Note)
class NoteAdmin(admin.ModelAdmin):
    """Admin for Note model."""

    list_display = ('title', 'user', 'category', 'created_at', 'updated_at')
    list_filter = ('category', 'user')
    search_fields = ('title', 'content')
    ordering = ('-updated_at',)



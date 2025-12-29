from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.db.models import Count

from .models import Note, Category
from .serializers import NoteSerializer, NoteDetailSerializer, CategorySerializer


class CategoryViewSet(viewsets.ModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return Category.objects.filter(user=self.request.user).annotate(
            notes_count=Count('notes')
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class NoteViewSet(viewsets.ModelViewSet):
    permission_classes = (IsAuthenticated,)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return NoteDetailSerializer
        return NoteSerializer

    def get_queryset(self):
        queryset = Note.objects.filter(user=self.request.user).select_related('category')

        category_id = self.request.query_params.get('category')
        if category_id:
            queryset = queryset.filter(category_id=category_id)

        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        category = serializer.validated_data.get('category')
        if not category:
            default_category = Category.objects.filter(user=user).first()
            serializer.save(user=user, category=default_category)
        else:
            serializer.save(user=user)

    @action(detail=False, methods=['get'])
    def summary(self, request):
        categories = Category.objects.filter(user=request.user).annotate(
            notes_count=Count('notes')
        )
        total_notes = Note.objects.filter(user=request.user).count()

        return Response({
            'total_notes': total_notes,
            'categories': CategorySerializer(categories, many=True).data
        })

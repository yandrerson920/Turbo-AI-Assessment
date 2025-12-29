"""
URL configuration for Notes Taking App.
"""
from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/notes/', include('apps.notes.urls')),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]



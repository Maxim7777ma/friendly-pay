from django.urls import path
from .views import home, participant_public, test

urlpatterns = [
    path('', home, name='home'),
    path('test', test, name='home'),
    path('p/<uuid:token>/', participant_public, name='participant-public'),
]

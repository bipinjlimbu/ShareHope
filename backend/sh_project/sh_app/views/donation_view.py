from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from PIL import Image
from ..models import User, Donation
from ..serializers import DonationSerializer
from ..email_service import send_email
import re

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def donation_view(request):
    if request.method == 'GET':
        user = request.user
        if not user.is_verified:
            return Response({'error': 'Email verification is required to access donation information.'}, status=status.HTTP_403_FORBIDDEN)

        donations = Donation.objects.filter(donor=user)
        serializer = DonationSerializer(donations, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
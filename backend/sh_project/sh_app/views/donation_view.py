from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from PIL import Image
from ..models import User, Donation, DonationItem, Campaign, Notification
from ..serializers import DonationSerializer
from ..email_service import send_email
import uuid
import re

@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def donation_view(request):
    if request.method == 'GET':
        donations = Donation.objects.all()
        serializer = DonationSerializer(donations, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    if request.method == 'POST':
        errors = {}
        
        campaign_id = request.data.get('campaign')
        donation_type = request.data.get('donation_type')
        is_anonymous = request.data.get('is_anonymous', False)
        notes = request.data.get('notes')
        item_name = request.data.get('item_name')
        quantity = request.data.get('quantity')
        unit = request.data.get('unit')
        condition = request.data.get('condition')
        description = request.data.get('description')
        
        campaign = Campaign.objects.filter(id=campaign_id).first()
        if not campaign:
            errors['campaign'] = 'Campaign does not exist.'
            
        if donation_type not in [Donation.DonationType.FUND, Donation.DonationType.ITEM]:
            errors['donation_type'] = 'Invalid donation type.'
            
        if donation_type == Donation.DonationType.ITEM:
            if not item_name:
                errors['item_name'] = 'Item name is required for item donations.'
                
            if not quantity or not isinstance(quantity, int) or quantity <= 0:
                errors['quantity'] = 'Quantity must be a positive integer for item donations.'
                
            if not unit:
                errors['unit'] = 'Unit is required for item donations.'
                
            if condition not in [DonationItem.ItemCondition.NEW, DonationItem.ItemCondition.USED]:
                errors['condition'] = 'Invalid item condition.'
                
        elif donation_type == Donation.DonationType.FUND:
            pass
                
        if errors:
            return Response({'errors': errors}, status=status.HTTP_400_BAD_REQUEST)
        
        donor = request.user if request.user.is_authenticated else None
        
        donation = Donation.objects.create(
            reference_number = str(uuid.uuid4()),
            campaign = campaign,
            donor = donor,
            donation_type = donation_type,
            is_anonymous = is_anonymous,
            status = Donation.Status.SUBMITTED,
            donor_name = donor.get_full_name() if donor else '',
            donor_email = donor.email if donor else '',
            donor_phone = donor.phone if donor else '',
            notes = notes
        )
        donation.save()
        
        donation_item = DonationItem.objects.create(
            donation = donation,
            name = item_name,
            quantity = quantity,
            unit = unit,
            condition = condition,
            description = description
        )
        donation_item.save()
        
        if Donation.DonationType.FUND:
            pass
        elif Donation.DonationType.ITEM:
            campaign.collected_quantity += quantity
            campaign.save()
            
        send_email(
            subject = 'Donation Submitted',
            message = f'Thank you for your donation to {campaign.title}. Your reference number is {donation.reference_number}.',
            recipient_list = [donor.email] if donor else []
        )
        
        notification = Notification.objects.create(
            user = donor,
            title = 'Donation Submitted',
            message = f'Thank you for your donation to {campaign.title}. Your reference number is {donation.reference_number}.',
            notification_type = Notification.NotificationType.DONATION
        )
        notification.save()
        
        notification_admin = Notification.objects.create(
            user = User.objects.filter(is_superuser=True).first(),
            title = 'New Donation Submitted',
            message = f'A new donation has been submitted to {campaign.title}. Reference number: {donation.reference_number}.',
            notification_type = Notification.NotificationType.DONATION
        )
        notification_admin.save()
        
        return Response({'message': 'Donation submitted successfully.'}, status=status.HTTP_201_CREATED)
    
@api_view(['GET'])
@permission_classes([AllowAny])
def donation_detail_view(request, pk):
    try:
        donation = Donation.objects.get(pk=pk)
    except Donation.DoesNotExist:
        return Response({'error': 'Donation not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = DonationSerializer(donation)
        return Response(serializer.data, status=status.HTTP_200_OK)
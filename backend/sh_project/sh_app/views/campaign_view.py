from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from django.utils import timezone
from PIL import Image
from ..models import User, Campaign, NGO, PendingCampaignChange, Notification
from ..serializers import CampaignSerializer, PendingCampaignChangeSerializer
from ..email_service import send_email
import re

def update_campaign_statuses():
    today = timezone.localdate()

    Campaign.objects.filter(
        status=Campaign.Status.APPROVED,
        start_date__lte=today,
        end_date__gte=today
    ).update(status=Campaign.Status.ACTIVE)

    Campaign.objects.filter(
        status__in=[
            Campaign.Status.ACTIVE,
            Campaign.Status.INACTIVE
        ],
        end_date__lt=today
    ).update(status=Campaign.Status.COMPLETED)

@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def campaign_view(request):
    if request.method == 'GET':
        update_campaign_statuses()
        
        campaigns = Campaign.objects.all()
        serializer = CampaignSerializer(campaigns, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    if request.method == 'POST':
        errors = {}
        
        title = request.data.get('title')
        description = request.data.get('description')
        category = request.data.get('category')
        donation_type = request.data.get('donation_type')
        goal_amount = request.data.get('goal_amount')
        goal_quantity = request.data.get('goal_quantity')
        goal_item_name = request.data.get('goal_item_name')
        currency = request.data.get('currency')
        start_date = request.data.get('start_date')
        end_date = request.data.get('end_date')
        campaign_status = request.data.get('status')
        campaign_image = request.FILES.get('campaign_image')
        
        title_pattern = r'^[A-Za-z0-9\s\-\_\.\,\!\?]+$'
        category_pattern = r'^[A-Za-z\s]+$'
        goal_amount_pattern = r'^\d+(\.\d{1,2})?$'
        goal_quantity_pattern = r'^\d+$'
        goal_item_name_pattern = r'^[A-Za-z0-9\s\-\_\.\,\!\?]+$'
        currency_pattern = r'^[A-Z]{3}$'
        campaign_image_pattern = r'^[\w,\s-]+\.(jpg|jpeg|png)$'
        
        if not title:
            errors['title'] = 'Title is required.'
        elif not re.match(title_pattern, title):
            errors['title'] = 'Title should only contain letters, numbers, spaces, and basic punctuation.'
            
        if not description:
            errors['description'] = 'Description is required.'
        
        if not category:
            errors['category'] = 'Category is required.'
        elif not re.match(category_pattern, category):
            errors['category'] = 'Category should only contain letters and spaces.'
            
        if not donation_type:
            errors['donation_type'] = 'Donation type is required.'
            
        if donation_type in [Campaign.DonationType.FUND, Campaign.DonationType.BOTH]:
            if not goal_amount:
                errors['goal_amount'] = 'Goal amount is required for fund donation type.'
            elif not re.match(goal_amount_pattern, str(goal_amount)):
                errors['goal_amount'] = 'Goal amount should be a valid number with up to two decimal places.'
        elif donation_type in [Campaign.DonationType.ITEM, Campaign.DonationType.BOTH]:
            if not goal_quantity:
                errors['goal_quantity'] = 'Goal quantity is required for item donation type.'
            elif not re.match(goal_quantity_pattern, str(goal_quantity)):
                errors['goal_quantity'] = 'Goal quantity should be a valid integer.'
                
            if not goal_item_name:
                errors['goal_item_name'] = 'Goal item name is required for item donation type.'
            elif not re.match(goal_item_name_pattern, goal_item_name):
                errors['goal_item_name'] = 'Goal item name should only contain letters, numbers, spaces, and basic punctuation.'

        if not currency:
            errors['currency'] = 'Currency is required.'
        elif not re.match(currency_pattern, currency):
            errors['currency'] = 'Currency should be a valid 3-letter currency code.'
            
        if not start_date:
            errors['start_date'] = 'Start date is required.'
        elif start_date < str(timezone.now().date()):
            errors['start_date'] = 'Start date cannot be in the past.'
            
        if not end_date:
            errors['end_date'] = 'End date is required.'
        elif end_date <= start_date:
            errors['end_date'] = 'End date must be after the start date.'

        if not campaign_image:
            errors['campaign_image'] = 'Campaign image is required.'
        elif not re.match(campaign_image_pattern, campaign_image.name):
            errors['campaign_image'] = 'Campaign image must be a valid image file (jpg, jpeg, png).'
        else:
            try:
                image = Image.open(campaign_image)
                width, height = image.size
                aspect_ratio = width / height
                if not (1.77 <= aspect_ratio <= 1.78):
                    errors['campaign_image'] = 'Campaign image must have a 16:9 aspect ratio.'
            except Exception as e:
                errors['campaign_image'] = 'Invalid image file.'
            
        if errors:
            return Response({'errors': errors}, status=status.HTTP_400_BAD_REQUEST)
        
        campaign = Campaign.objects.create(
            ngo=NGO.objects.filter(created_by=request.user).first(),
            title=title,
            description=description,
            category=category,
            donation_type=donation_type,
            goal_amount=goal_amount if donation_type in [Campaign.DonationType.FUND, Campaign.DonationType.BOTH] else None,
            goal_quantity=goal_quantity if donation_type in [Campaign.DonationType.ITEM, Campaign.DonationType.BOTH] else None,
            goal_item_name=goal_item_name if donation_type in [Campaign.DonationType.ITEM, Campaign.DonationType.BOTH] else None,
            currency=currency,
            start_date=start_date,
            end_date=end_date,
            status=campaign_status if campaign_status else Campaign.Status.PENDING,
            campaign_image=campaign_image,
            created_by=request.user
        )
        campaign.save()
        
        notification = Notification.objects.create(
            user=campaign.ngo.created_by,
            type=Notification.NotificationType.CAMPAIGN,
            title='New Campaign Request',
            message=f'You have submitted a new campaign titled "{campaign.title}". It is currently pending approval.'
        )
        notification.save()

        notification_admin = Notification.objects.create(
            user=User.objects.filter(role=User.Role.ADMIN).first(),
            type=Notification.NotificationType.CAMPAIGN,
            title='New Campaign Created',
            message=f'A new campaign titled "{campaign.title}" has been created by {request.user.username}. Please review and approve it.'
        )
        notification_admin.save()
        
        ngo = campaign.ngo
        subject = 'New Campaign Created'
        message = f'A new campaign titled "{campaign.title}" has been created by {request.user.username}. Please review and approve it.'
        send_email(subject, message, [ngo.email])
        
        return Response({'message': 'Campaign created successfully.'}, status=status.HTTP_201_CREATED)
    
@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([AllowAny])
def campaign_detail_view(request, pk):
    try:
        campaign = Campaign.objects.get(pk=pk)
    except Campaign.DoesNotExist:
        return Response({'error': 'Campaign not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = CampaignSerializer(campaign)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    if request.method == 'PUT':
        errors = {}
        
        title = request.data.get('title', campaign.title)
        description = request.data.get('description', campaign.description)
        goal_amount = request.data.get('goal_amount', campaign.goal_amount)
        goal_quantity = request.data.get('goal_quantity', campaign.goal_quantity)
        end_date = request.data.get('end_date', campaign.end_date)
        campaign_image = request.FILES.get('campaign_image')
        
        title_pattern = r'^[A-Za-z0-9\s\-\_\.\,\!\?]+$'
        goal_amount_pattern = r'^\d+(\.\d{1,2})?$'
        goal_quantity_pattern = r'^\d+$'
        campaign_image_pattern = r'^[\w,\s-]+\.(jpg|jpeg|png)$'
        
        if not title:
            errors['title'] = 'Title is required.'
        elif not re.match(title_pattern, title):
            errors['title'] = 'Title should only contain letters, numbers, spaces, and basic punctuation.'
            
        if campaign.donation_type in [Campaign.DonationType.FUND, Campaign.DonationType.BOTH]:
            if not goal_amount:
                errors['goal_amount'] = 'Goal amount is required for fund donation type.'
            elif not re.match(goal_amount_pattern, str(goal_amount)):
                errors['goal_amount'] = 'Goal amount should be a valid number with up to two decimal places.'
        elif campaign.donation_type in [Campaign.DonationType.ITEM, Campaign.DonationType.BOTH]:
            if not goal_quantity:
                errors['goal_quantity'] = 'Goal quantity is required for item donation type.'
            elif not re.match(goal_quantity_pattern, str(goal_quantity)):
                errors['goal_quantity'] = 'Goal quantity should be a valid integer.'
                
        if not end_date:
            errors['end_date'] = 'End date is required.'
        elif end_date <= str(campaign.start_date):
            errors['end_date'] = 'End date must be after the start date.'
        
        if campaign_image and not re.match(campaign_image_pattern, campaign_image.name):
            errors['campaign_image'] = 'Campaign image must be a valid image file (jpg, jpeg, png).'
        elif campaign_image:
            try:
                image = Image.open(campaign_image)
                width, height = image.size
                aspect_ratio = width / height
                if not (1.77 <= aspect_ratio <= 1.78):
                    errors['campaign_image'] = 'Campaign image must have a 16:9 aspect ratio.'
            except Exception as e:
                errors['campaign_image'] = 'Invalid image file.'
                
        if errors:
            return Response({'errors': errors}, status=status.HTTP_400_BAD_REQUEST)
                
        pending_campaign_change = PendingCampaignChange.objects.create(
            campaign=campaign,
            title=title,
            description=description,
            goal_amount=goal_amount if campaign.donation_type in [Campaign.DonationType.FUND, Campaign.DonationType.BOTH] else None,
            goal_quantity=goal_quantity if campaign.donation_type in [Campaign.DonationType.ITEM, Campaign.DonationType.BOTH] else None,
            end_date=end_date,
            campaign_image=campaign_image if campaign_image else campaign.campaign_image,
            submitted_by=request.user
        )
        pending_campaign_change.save()
        
        notifications = Notification.objects.create(
            user=campaign.ngo.created_by,
            type=Notification.NotificationType.CAMPAIGN,
            title='Campaign Update Submitted',
            message=f'You have submitted an update for the campaign titled "{campaign.title}". It is currently pending approval.'
        )
        notifications.save()
        
        notification_admin = Notification.objects.create(
            user=User.objects.filter(role=User.Role.ADMIN).first(),
            type=Notification.NotificationType.CAMPAIGN,
            title='Campaign Update Submitted',
            message=f'An update for the campaign titled "{campaign.title}" has been submitted by {request.user.username}. Please review and approve it.'
        )
        notification_admin.save()
        
        ngo = campaign.ngo
        subject = 'Campaign Update Submitted'
        message = f'An update for the campaign titled "{campaign.title}" has been submitted by {request.user.username}. Please review and approve it.'
        send_email(subject, message, [ngo.email])
        
        return Response({'message': 'Campaign update submitted for approval.'}, status=status.HTTP_200_OK)
    
    if request.method == 'PATCH':
        if campaign.created_by != request.user and not request.user.is_staff:
            return Response({'error': 'You do not have permission to update this campaign.'}, status=status.HTTP_403_FORBIDDEN)
        
        status_update = request.data.get('status')
        if status_update not in [Campaign.Status.APPROVED, Campaign.Status.REJECTED, Campaign.Status.ACTIVE, Campaign.Status.INACTIVE, Campaign.Status.COMPLETED, Campaign.Status.CANCELLED]:
            return Response({'error': 'Invalid status value.'}, status=status.HTTP_400_BAD_REQUEST)
        
        campaign.status = status_update
        if request.user.is_staff:
            campaign.reviewed_by = request.user
        campaign.save()
        
        ngo = campaign.ngo
        
        if request.user.is_staff:
            if status_update == Campaign.Status.APPROVED:
                subject = 'Campaign Approved'
                message = f'Your campaign titled "{campaign.title}" has been approved by the admin. You can now start receiving donations.'
                
                notification = Notification.objects.create(
                    user=ngo.created_by,
                    type=Notification.NotificationType.CAMPAIGN,
                    title='Campaign Approved',
                    message=f'Your campaign titled "{campaign.title}" has been approved by the admin. You can now start receiving donations.'
                )
                notification.save()
                
            elif status_update == Campaign.Status.REJECTED:
                subject = 'Campaign Rejected'
                message = f'Your campaign titled "{campaign.title}" has been rejected by the admin. Please review the feedback and make necessary changes.'
                
                notification = Notification.objects.create(
                    user=ngo.created_by,
                    type=Notification.NotificationType.CAMPAIGN,
                    title='Campaign Rejected',
                    message=f'Your campaign titled "{campaign.title}" has been rejected by the admin. Please review the feedback and make necessary changes.'
                )
                notification.save()
                
            elif status_update == Campaign.Status.ACTIVE:
                subject = 'Campaign Activated'
                message = f'Your campaign titled "{campaign.title}" has been activated by the admin. It is now live and accepting donations.'
                
                notification = Notification.objects.create(
                    user=ngo.created_by,
                    type=Notification.NotificationType.CAMPAIGN,
                    title='Campaign Activated',
                    message=f'Your campaign titled "{campaign.title}" has been activated by the admin. It is now live and accepting donations.'
                )
                notification.save()
                
            elif status_update == Campaign.Status.INACTIVE:
                subject = 'Campaign Deactivated'
                message = f'Your campaign titled "{campaign.title}" has been deactivated by the admin. It is no longer accepting donations.'
                
                notification = Notification.objects.create(
                    user=ngo.created_by,
                    type=Notification.NotificationType.CAMPAIGN,
                    title='Campaign Deactivated',
                    message=f'Your campaign titled "{campaign.title}" has been deactivated by the admin. It is no longer accepting donations.'
                )
                notification.save()
                
        else:
            if status_update == Campaign.Status.CANCELLED:
                subject = 'Campaign Cancelled'
                message = f'Your campaign titled "{campaign.title}" has been cancelled by you. It is no longer accepting donations.'
                
                notification = Notification.objects.create(
                    user=ngo.created_by,
                    type=Notification.NotificationType.CAMPAIGN,
                    title='Campaign Cancelled',
                    message=f'Your campaign titled "{campaign.title}" has been cancelled by you. It is no longer accepting donations.'
                )
                notification.save()
                
            elif status_update == Campaign.Status.DRAFT:
                subject = 'Campaign Drafted'
                message = f'Your campaign titled "{campaign.title}" has been saved as a draft. You can continue editing it before submission.'
                
                notification = Notification.objects.create(
                    user=ngo.created_by,
                    type=Notification.NotificationType.CAMPAIGN,
                    title='Campaign Drafted',
                    message=f'Your campaign titled "{campaign.title}" has been saved as a draft. You can continue editing it before submission.'
                )
                notification.save()
            
        send_email(subject, message, [ngo.email])
        
        return Response({'message': 'Campaign status updated successfully.'}, status=status.HTTP_200_OK)
    
    if request.method == 'DELETE':
        ngo = campaign.ngo
        campaign_title = campaign.title
        campaign.delete()
        
        notification = Notification.objects.create(
            user=ngo.created_by,
            type=Notification.NotificationType.CAMPAIGN,
            title='Campaign Deleted',
            message=f'Your campaign titled "{campaign_title}" has been deleted by {request.user.username}. Please review the deletion.'
        )
        notification.save()
        
        notification_admin = Notification.objects.create(
            user=User.objects.filter(role=User.Role.ADMIN).first(),
            type=Notification.NotificationType.CAMPAIGN,
            title='Campaign Deleted',
            message=f'The campaign titled "{campaign_title}" has been deleted by {request.user.username}. Please review the deletion.'
        )
        notification_admin.save()
        
        subject = 'Campaign Deleted'
        message = f'The campaign titled "{campaign_title}" has been deleted by {request.user.username}. Please review the deletion.'
        send_email(subject, message, [ngo.email])
        
        return Response({'message': 'Campaign deleted successfully.'}, status=status.HTTP_200_OK)
    
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def extend_end_date_view(request, pk):
    try:
        campaign = Campaign.objects.get(pk=pk)
    except Campaign.DoesNotExist:
        return Response({'error': 'Campaign not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    if campaign.created_by != request.user and not request.user.is_staff:
        return Response({'error': 'You do not have permission to extend the end date of this campaign.'}, status=status.HTTP_403_FORBIDDEN)
    
    new_end_date = request.data.get('new_end_date')
    if not new_end_date:
        return Response({'error': 'New end date is required.'}, status=status.HTTP_400_BAD_REQUEST)
    
    if new_end_date <= str(campaign.end_date):
        return Response({'error': 'New end date must be after the current end date.'}, status=status.HTTP_400_BAD_REQUEST)
    
    campaign.end_date = new_end_date
    campaign.status = Campaign.Status.ACTIVE
    campaign.save()
    
    ngo = campaign.ngo
    
    notification = Notification.objects.create(
        user=ngo.created_by,
        type=Notification.NotificationType.CAMPAIGN,
        title='Campaign End Date Extended',
        message=f'The end date for your campaign titled "{campaign.title}" has been extended to {new_end_date}.'
    )
    notification.save()
    
    subject = 'Campaign End Date Extended'
    message = f'The end date for your campaign titled "{campaign.title}" has been extended to {new_end_date}.'
    send_email(subject, message, [ngo.email])
    
    return Response({'message': 'Campaign end date extended successfully.'}, status=status.HTTP_200_OK)
       
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def pending_campaign_change_view(request):
    if request.method == 'GET':
        pending_changes = PendingCampaignChange.objects.all()
        serializer = PendingCampaignChangeSerializer(pending_changes, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
def pending_campaign_change_detail_view(request, pk):
    try:
        pending_change = PendingCampaignChange.objects.get(pk=pk)
    except PendingCampaignChange.DoesNotExist:
        return Response({'error': 'Pending campaign change not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'GET':
        serializer = PendingCampaignChangeSerializer(pending_change)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
    if request.method == 'PATCH':
        status_update = request.data.get('status')
        if status_update not in ['APPROVED', 'REJECTED']:
            return Response({'error': 'Invalid status value. Must be APPROVED or REJECTED.'}, status=status.HTTP_400_BAD_REQUEST)
        
        if not request.user.is_staff:
            return Response({'error': 'Only admin users can approve or reject pending campaign changes.'}, status=status.HTTP_403_FORBIDDEN)
        
        if status_update == 'APPROVED':
            campaign = pending_change.campaign
            campaign.title = pending_change.title
            campaign.description = pending_change.description
            campaign.goal_amount = pending_change.goal_amount
            campaign.goal_quantity = pending_change.goal_quantity
            campaign.end_date = pending_change.end_date
            if pending_change.campaign_image:
                campaign.campaign_image = pending_change.campaign_image
            campaign.save()

            ngo = campaign.ngo
            
            notification = Notification.objects.create(
                user=ngo.created_by,
                type=Notification.NotificationType.CAMPAIGN,
                title='Campaign Update Approved',
                message=f'Your update for the campaign titled "{campaign.title}" has been approved by the admin. The changes are now live.'
            )
            notification.save()
            
            subject = 'Campaign Update Approved'
            message = f'Your update for the campaign titled "{campaign.title}" has been approved by the admin. The changes are now live.'
            send_email(subject, message, [ngo.email])
            
        elif status_update == 'REJECTED':
            campaign = pending_change.campaign
            ngo = campaign.ngo
            
            notification = Notification.objects.create(
                user=ngo.created_by,
                type=Notification.NotificationType.CAMPAIGN,
                title='Campaign Update Rejected',
                message=f'Your update for the campaign titled "{campaign.title}" has been rejected by the admin. Please review the feedback and make necessary changes.'
            )
            notification.save()

            subject = 'Campaign Update Rejected'
            message = f'Your update for the campaign titled "{campaign.title}" has been rejected by the admin. Please review the feedback and make necessary changes.'
            send_email(subject, message, [ngo.email])
            
        pending_change.delete()
        
        return Response({'message': f'Pending campaign change {status_update.lower()} successfully.'}, status=status.HTTP_200_OK)
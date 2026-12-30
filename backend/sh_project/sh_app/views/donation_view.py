from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from ..models import User, Donation, DonationItem, Campaign, Notification, Payment, DonationVerification, NGOMembership, NGOStaffAssignment
from ..serializers import DonationSerializer, DonationItemSerializer, PaymentSerializer, NGOStaffAssignmentSerializer
from ..email_service import send_email
from decimal import Decimal, InvalidOperation
from django.utils import timezone
from django.urls import reverse
from django.shortcuts import redirect
from urllib.parse import urlencode
from urllib.request import Request, urlopen
import base64
import hashlib
import hmac
import uuid
import json
import os

ESEWA_PRODUCT_CODE = os.getenv('ESEWA_PRODUCT_CODE', 'EPAYTEST')
ESEWA_SECRET_KEY = os.getenv('ESEWA_SECRET_KEY', '8gBm/:&EnhH.1/q')
ESEWA_ENVIRONMENT = os.getenv('ESEWA_ENVIRONMENT', 'sandbox').lower()
FRONTEND_URL = os.getenv('FRONTEND_URL', 'http://127.0.0.1:3000').rstrip('/')

if ESEWA_ENVIRONMENT == 'production':
    ESEWA_PAYMENT_URL = 'https://epay.esewa.com.np/api/epay/main/v2/form'
    ESEWA_STATUS_URL = 'https://esewa.com.np/api/epay/transaction/status/'
else:
    ESEWA_PAYMENT_URL = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form'
    ESEWA_STATUS_URL = 'https://rc.esewa.com.np/api/epay/transaction/status/'

def redirect_to_donation_result(payment_status, reference_number=None):
    parameters = {'status': payment_status}

    if reference_number:
        parameters['reference'] = str(reference_number)

    return redirect(f'{FRONTEND_URL}/donation/result?{urlencode(parameters)}')

def verify_esewa_signature(data):
    signed_fields = data.get('signed_field_names')
    received_signature = data.get('signature')

    if not signed_fields or not received_signature:
        return False

    fields = signed_fields.split(',')

    if any(field not in data for field in fields):
        return False

    data_to_sign = ','.join(f'{field}={data[field]}' for field in fields)
    generated_signature = hmac.new(
        ESEWA_SECRET_KEY.encode('utf-8'),
        data_to_sign.encode('utf-8'),
        hashlib.sha256
    ).digest()

    generated_signature = base64.b64encode(generated_signature).decode('utf-8')
    return hmac.compare_digest(generated_signature, received_signature)

def normalize_esewa_amount(value):
    try:
        return Decimal(str(value).replace(',', '')).quantize(Decimal('0.01'))
    except (InvalidOperation, TypeError, ValueError):
        return None

def get_esewa_payment_status(payment):
    parameters = urlencode({
        'product_code': ESEWA_PRODUCT_CODE,
        'total_amount': str(payment.amount),
        'transaction_uuid': str(payment.transaction_uuid)
    })

    try:
        request = Request(
            f'{ESEWA_STATUS_URL}?{parameters}',
            headers={'Accept': 'application/json'}
        )
        with urlopen(request, timeout=15) as response:
            return json.loads(response.read().decode('utf-8'))
    except Exception:
        return None

def process_fund_payment(payment, transaction_code=None):
    if payment.status == Payment.Status.SUCCESS:
        return 'SUCCESS'

    verification = get_esewa_payment_status(payment)

    if not verification:
        return 'PENDING'

    if verification.get('transaction_uuid') != str(payment.transaction_uuid):
        return 'INVALID'

    if verification.get('product_code') != ESEWA_PRODUCT_CODE:
        return 'INVALID'

    verified_amount = normalize_esewa_amount(verification.get('total_amount'))

    if verified_amount is None or verified_amount != payment.amount:
        return 'INVALID'

    if verification.get('status') == 'COMPLETE':
        payment.status = Payment.Status.SUCCESS
        payment.transaction_id = verification.get('ref_id') or transaction_code or ''
        payment.paid_at = timezone.now()
        payment.save()

        donation = payment.donation
        donation.status = Donation.Status.RECEIVED
        donation.save()

        campaign = donation.campaign

        message = f'Thank you for your donation to {campaign.title}. Your payment of {payment.amount} {payment.currency} was successful. Your reference number is {donation.reference_number}.'
        if donation.donor:
            if donation.donor.email:
                send_email(
                    subject='Donation Payment Successful',
                    message=message,
                    recipient=[donation.donor.email]
                )

            Notification.objects.create(
                user=donation.donor,
                title='Donation Payment Successful',
                message=message,
                type=Notification.NotificationType.DONATION
            )

        admin = User.objects.filter(is_superuser=True).first()
        if admin:
            Notification.objects.create(
                user=admin,
                title='New Fund Donation Received',
                message=f'A fund donation of {payment.amount} {payment.currency} has been successfully received for {campaign.title}. Reference number: {donation.reference_number}.',
                type=Notification.NotificationType.DONATION
            )

        ngo_admin = campaign.ngo.members.filter(is_admin=True).first()
        if ngo_admin:
            Notification.objects.create(
                user=ngo_admin.user,
                title='New Fund Donation Received',
                message=f'A fund donation of {payment.amount} {payment.currency} has been successfully received for {campaign.title}. Reference number: {donation.reference_number}.',
                type=Notification.NotificationType.DONATION
            )
        return 'SUCCESS'

    if verification.get('status') in ['NOT_FOUND', 'CANCELED']:
        payment.status = Payment.Status.FAILED
        payment.save()
        donation = payment.donation
        donation.status = Donation.Status.CANCELLED
        donation.save()
        return 'FAILED'

    return 'PENDING'

@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def donation_view(request):
    if request.method == 'GET':
        donations = Donation.objects.all()
        serializer = DonationSerializer(donations, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    errors = {}
    campaign_id = request.data.get('campaign')
    donation_type = request.data.get('donation_type')
    campaign = Campaign.objects.filter(id=campaign_id).first()

    if not campaign:
        errors['campaign'] = 'Campaign does not exist.'

    if donation_type not in [Donation.DonationType.FUND, Donation.DonationType.ITEM]:
        errors['donation_type'] = 'Invalid donation type.'

    if donation_type == Donation.DonationType.ITEM:
        item_name = request.data.get('item_name')
        quantity = request.data.get('quantity')
        unit = request.data.get('unit')
        condition = request.data.get('condition')
        description = request.data.get('description')
        pickup_address = request.data.get('pickup_address')
        pickup_longitude = request.data.get('pickup_longitude')
        pickup_latitude = request.data.get('pickup_latitude')
        
        if not pickup_address:
            errors['pickup_address'] = 'Pickup address is required for item donations.'
            
        if not pickup_longitude or not isinstance(pickup_longitude, (float, int)):
            errors['pickup_longitude'] = 'Valid pickup longitude is required for item donations.'
            
        if not pickup_latitude or not isinstance(pickup_latitude, (float, int)):
            errors['pickup_latitude'] = 'Valid pickup latitude is required for item donations.'
        
        if not item_name:
            errors['item_name'] = 'Item name is required for item donations.'

        if not quantity or not isinstance(quantity, int) or quantity <= 0:
            errors['quantity'] = 'Quantity must be a positive integer for item donations.'

        if not unit:
            errors['unit'] = 'Unit is required for item donations.'

        if condition not in [DonationItem.ItemCondition.NEW, DonationItem.ItemCondition.USED]:
            errors['condition'] = 'Invalid item condition.'

    elif donation_type == Donation.DonationType.FUND:
        amount = request.data.get('amount')
        currency = request.data.get('currency', 'NPR')

        try:
            amount = Decimal(str(amount))
            if not amount.is_finite() or amount <= 0:
                raise ValueError

            amount = amount.quantize(Decimal('0.01'))
            total_amount = str(int(amount)) if amount == amount.to_integral_value() else format(amount, '.2f')
        except (InvalidOperation, TypeError, ValueError):
            return Response({'errors': {'amount': 'Invalid amount format.'}}, status=status.HTTP_400_BAD_REQUEST)

        if currency != 'NPR':
            errors['currency'] = 'Only NPR currency is supported.'

        transaction_uuid = str(uuid.uuid4())
        product_code = ESEWA_PRODUCT_CODE
        data_to_sign = f'total_amount={total_amount},transaction_uuid={transaction_uuid},product_code={product_code}'
        signature = base64.b64encode(
            hmac.new(
                ESEWA_SECRET_KEY.encode('utf-8'),
                data_to_sign.encode('utf-8'),
                hashlib.sha256
            ).digest()
        ).decode('utf-8')

        success_url = request.build_absolute_uri(reverse('donation_payment_success'))
        failure_url = request.build_absolute_uri(reverse('donation_payment_failure'))
        failure_url = f'{failure_url}?{urlencode({"transaction_uuid": transaction_uuid})}'
        context = {
            'amount': total_amount,
            'transaction_uuid': transaction_uuid,
            'product_code': product_code,
            'signature': signature,
            'esewa_url': ESEWA_PAYMENT_URL,
            'success_url': success_url,
            'failure_url': failure_url,
        }

    if errors:
        return Response({'errors': errors}, status=status.HTTP_400_BAD_REQUEST)

    donor = request.user if request.user.is_authenticated else None
    is_anonymous = donor is None
    donation = Donation.objects.create(
        reference_number=uuid.uuid4(),
        campaign=campaign,
        donor=donor,
        donation_type=donation_type,
        is_anonymous=is_anonymous,
        status=Donation.Status.SUBMITTED,
        donor_name=donor.get_full_name() if donor else '',
        donor_email=donor.email if donor else '',
        donor_phone=donor.phone if donor else ''
    )
    donation.save()

    if donation_type == Donation.DonationType.ITEM:
        donation_item = DonationItem.objects.create(
            donation=donation,
            item_name=item_name,
            quantity=quantity,
            unit=unit,
            condition=condition,
            description=description,
            pickup_address=pickup_address,
            pickup_longitude=pickup_longitude,  
            pickup_latitude=pickup_latitude
        )
        donation_item.save()

    if donation_type == Donation.DonationType.FUND:
        payment = Payment.objects.create(
            donation=donation,
            amount=amount,
            currency=currency,
            transaction_uuid=transaction_uuid,
            status=Payment.Status.PENDING
        )
        payment.save()

        context.update({
            'total_amount': total_amount,
            'tax_amount': '0',
            'product_service_charge': '0',
            'product_delivery_charge': '0',
            'signed_field_names': 'total_amount,transaction_uuid,product_code',
            'payment_id': payment.id,
            'donation_id': donation.id,
            'reference_number': str(donation.reference_number)
        })
        return Response({'message': 'Fund donation created. Proceed to eSewa payment.', 'payment': context}, status=status.HTTP_201_CREATED)

    message = f'Thank you for your donation to {campaign.title}. Your reference number is {donation.reference_number}.'
    if donor:
        if donor.email:
            send_email(
                subject='Donation Submitted',
                message=message,
                recipient=[donor.email]
            )

        Notification.objects.create(
            user=donor,
            title='Donation Submitted',
            message=message,
            type=Notification.NotificationType.DONATION
        )

    admin = User.objects.filter(is_superuser=True).first()

    if admin:
        Notification.objects.create(
            user=admin,
            title='New Donation Submitted',
            message=f'A new donation has been submitted to {campaign.title}. Reference number: {donation.reference_number}.',
            type=Notification.NotificationType.DONATION
        )

    return Response({'message': 'Donation submitted successfully.'}, status=status.HTTP_201_CREATED)

@api_view(['GET', 'DELETE'])
@permission_classes([AllowAny])
def donation_detail_view(request, pk):
    try:
        donation = Donation.objects.get(pk=pk)
    except Donation.DoesNotExist:
        return Response({'error': 'Donation not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == 'GET':
        serializer = DonationSerializer(donation)
        return Response(serializer.data, status=status.HTTP_200_OK)

    if request.method == 'DELETE':
        if donation.status != Donation.Status.CANCELLED and donation.status != Donation.Status.REJECTED:
            return Response({'error': 'Only cancelled or rejected donations can be deleted.'}, status=status.HTTP_400_BAD_REQUEST)

        if request.user.is_authenticated and request.user != donation.campaign.ngo.members.filter(is_admin=True).first().user:
            return Response({'error': 'You do not have permission to delete this donation.'}, status=status.HTTP_403_FORBIDDEN)

        if donation.donation_type == Donation.DonationType.FUND:
            payments = Payment.objects.filter(donation=donation)
            for payment in payments:
                payment.delete()
        elif donation.donation_type == Donation.DonationType.ITEM:
            items = DonationItem.objects.filter(donation=donation)
            for item in items:
                item.delete()

        donation.delete()
        return Response({'message': 'Donation deleted successfully.'}, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([AllowAny])
def donation_payment_success_view(request):
    encoded_data = request.query_params.get('data')

    if not encoded_data:
        return redirect_to_donation_result('FAILED')

    try:
        encoded_data = encoded_data.replace(' ', '+')
        encoded_data += '=' * (-len(encoded_data) % 4)
        callback_data = json.loads(base64.b64decode(encoded_data).decode('utf-8'))
    except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
        return redirect_to_donation_result('FAILED')

    if not verify_esewa_signature(callback_data):
        return redirect_to_donation_result('FAILED')

    transaction_uuid = callback_data.get('transaction_uuid')

    if not transaction_uuid:
        return redirect_to_donation_result('FAILED')

    payment = Payment.objects.select_related(
        'donation__campaign',
        'donation__donor'
    ).filter(transaction_uuid=transaction_uuid).first()

    if not payment:
        return redirect_to_donation_result('FAILED')

    if callback_data.get('product_code') != ESEWA_PRODUCT_CODE:
        return redirect_to_donation_result('FAILED', payment.donation.reference_number)

    callback_amount = normalize_esewa_amount(callback_data.get('total_amount'))

    if callback_amount is None or callback_amount != payment.amount:
        return redirect_to_donation_result('FAILED', payment.donation.reference_number)

    result = process_fund_payment(payment, callback_data.get('transaction_code'))
    return redirect_to_donation_result(result, payment.donation.reference_number)

@api_view(['GET'])
@permission_classes([AllowAny])
def donation_payment_failure_view(request):
    transaction_uuid = request.query_params.get('transaction_uuid')

    if not transaction_uuid:
        return redirect_to_donation_result('FAILED')

    payment = Payment.objects.select_related('donation').filter(
        transaction_uuid=transaction_uuid
    ).first()

    if not payment:
        return redirect_to_donation_result('FAILED')

    payment.status = Payment.Status.FAILED
    payment.save()

    payment.donation.status = Donation.Status.CANCELLED
    payment.donation.save()

    result = process_fund_payment(payment)
    return redirect_to_donation_result(result, payment.donation.reference_number)

@api_view(['GET'])
@permission_classes([AllowAny])
def donation_payment_view(request, donation_id):
    try:
        donation = Donation.objects.get(pk=donation_id)
    except Donation.DoesNotExist:
        return Response({'error': 'Donation not found.'}, status=status.HTTP_404_NOT_FOUND)

    if donation.donation_type != Donation.DonationType.FUND:
        return Response({'error': 'This endpoint is only for fund donations.'}, status=status.HTTP_400_BAD_REQUEST)

    if request.method == "GET":
        payments = Payment.objects.filter(donation=donation)

        if not payments.exists():
            return Response({'error': 'Payment not found for this donation.'}, status=status.HTTP_404_NOT_FOUND)
        
        for payment in payments:
            if payment.created_at < timezone.now() - timezone.timedelta(minutes=15) and payment.status == Payment.Status.PENDING:
                payment.status = Payment.Status.FAILED
                payment.save()
                
                payment.donation.status = Donation.Status.CANCELLED
                payment.donation.save()

        serializer = PaymentSerializer(payments, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([AllowAny])
def donation_payment_detail_view(request, payment_id):
    try:
        payment = Payment.objects.get(pk=payment_id)
    except Payment.DoesNotExist:
        return Response({'error': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "GET":
        serializer = PaymentSerializer(payment)
        return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([AllowAny])
def donation_item_view(request, donation_id):
    try:
        donation = Donation.objects.get(pk=donation_id)
    except Donation.DoesNotExist:
        return Response({'error': 'Donation not found.'}, status=status.HTTP_404_NOT_FOUND)

    if donation.donation_type != Donation.DonationType.ITEM:
        return Response({'error': 'This endpoint is only for item donations.'}, status=status.HTTP_400_BAD_REQUEST)

    if request.method == "GET":
        items = DonationItem.objects.filter(donation=donation)

        if not items.exists():
            return Response({'error': 'Donation items not found for this donation.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = DonationItemSerializer(items, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([AllowAny])
def donation_item_detail_view(request, item_id):
    try:
        item = DonationItem.objects.get(pk=item_id)
    except DonationItem.DoesNotExist:
        return Response({'error': 'Donation item not found.'}, status=status.HTTP_404_NOT_FOUND)

    if request.method == "GET":
        serializer = DonationItemSerializer(item)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
@api_view(['POST', 'PATCH'])
@permission_classes([IsAuthenticated])
def donation_verify_view(request, donation_id):
    try:
        donation = Donation.objects.get(pk=donation_id)
    except Donation.DoesNotExist:
        return Response({'error': 'Donation not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    if request.method == 'POST':
        donation_type = request.data.get('donation_type')
        purpose = request.data.get('purpose')
        
        if donation_type != donation.donation_type:
            return Response({'error': 'Donation type does not match the donation record.'}, status=status.HTTP_400_BAD_REQUEST)
        
        if donation_type not in [Donation.DonationType.FUND, Donation.DonationType.ITEM]:
            return Response({'error': 'Invalid donation type.'}, status=status.HTTP_400_BAD_REQUEST)
        
        if request.user.is_authenticated and not donation.campaign.ngo.members.filter(user=request.user).exists():
            return Response({'error': 'You do not have permission to verify this donation.'}, status=status.HTTP_403_FORBIDDEN)
        
        if donation.status != Donation.Status.RECEIVED:
            return Response({'error': 'Only donations with status RECEIVED can be verified.'}, status=status.HTTP_400_BAD_REQUEST)
    
        notes = request.data.get('notes')
        evidence_image = request.FILES.get('evidence_image')
                
        if donation_type == Donation.DonationType.FUND:
            transaction_uuid = request.data.get('transaction_uuid')
            payment = Payment.objects.filter(donation=donation, transaction_uuid=transaction_uuid).first()
            
            if not payment:
                return Response({'error': 'Payment not found for the provided transaction UUID.'}, status=status.HTTP_404_NOT_FOUND)
            
            if payment.status != Payment.Status.SUCCESS:
                return Response({'error': 'Payment is not successful and cannot be verified.'}, status=status.HTTP_400_BAD_REQUEST)
        
        if purpose == "ACCEPT":
            if donation_type == Donation.DonationType.FUND:
                transaction_id = request.data.get('transaction_id')
                if not transaction_id:
                    return Response({'error': 'Transaction ID is required for fund donations.'}, status=status.HTTP_400_BAD_REQUEST)
                
                if transaction_id != str(payment.transaction_id):
                    return Response({'error': 'Transaction ID does not match the payment record.'}, status=status.HTTP_400_BAD_REQUEST)
            
            if not evidence_image:
                return Response({'error': 'Evidence image is required for verification.'}, status=status.HTTP_400_BAD_REQUEST)
            
            DonationVerification.objects.create(
                donation=donation,
                verified_by=request.user,
                notes=notes,
                result=DonationVerification.Result.VERIFIED,
                evidence_image=evidence_image
            )
            
            if donation_type == Donation.DonationType.FUND:
                payment.status = Payment.Status.ACCEPTED
                payment.save()
                
                donation.campaign.collected_amount += payment.amount
                donation.campaign.save()
                donation.save()
            
            elif donation_type == Donation.DonationType.ITEM:
                donation_item = DonationItem.objects.filter(donation=donation).first()
                donation.campaign.collected_quantity += donation_item.quantity
                donation.campaign.save()

            donation.status = Donation.Status.APPROVED
            donation.save()
            
        elif purpose == "REJECT":
            DonationVerification.objects.create(
                donation=donation,
                verified_by=request.user,
                notes=notes,
                result=DonationVerification.Result.REJECTED,
                evidence_image=evidence_image if evidence_image else None
            )
            
            if donation_type == Donation.DonationType.FUND:
                payment.status = Payment.Status.REFUNDED
                payment.save()
            
            donation.status = Donation.Status.REJECTED
            donation.save()
            
        elif purpose == "DAMAGED":
            if donation_type != Donation.DonationType.ITEM:
                return Response({'error': 'DAMAGED purpose is only applicable for item donations.'}, status=status.HTTP_400_BAD_REQUEST)
            
            if not evidence_image:
                return Response({'error': 'Evidence image is required for marking as damaged.'}, status=status.HTTP_400_BAD_REQUEST)
            
            DonationVerification.objects.create(
                donation=donation,
                verified_by=request.user,
                notes=notes,
                result=DonationVerification.Result.DAMAGED,
                evidence_image=evidence_image
            )
            
            donation.status = Donation.Status.REJECTED
            donation.save()
            
        else:
            return Response({'error': 'Invalid purpose. Must be one of ACCEPT, REJECT, or DAMAGED.'}, status=status.HTTP_400_BAD_REQUEST)
        
        if donation_type == Donation.DonationType.FUND:
            return Response({'message': 'Fund donation verified successfully.'}, status=status.HTTP_200_OK)
        else:
            return Response({'message': 'Item donation verified successfully.'}, status=status.HTTP_200_OK)
        
    if request.method == 'PATCH':
        if donation.donation_type != Donation.DonationType.ITEM:
            return Response({'error': 'PATCH method is only applicable for item donations.'}, status=status.HTTP_400_BAD_REQUEST)
        
        is_received = request.data.get('is_received') == True
        
        if is_received:
            donation.status = Donation.Status.RECEIVED
            donation.save()
            
            task = NGOStaffAssignment.objects.filter(donation=donation).first()
            if task:
                task.is_received = True
                task.save()
                
            return Response({'message': 'Item donation marked as received.'}, status=status.HTTP_200_OK)
        
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def assign_staff_view(request, donation_id):
    try:
        donation = Donation.objects.get(pk=donation_id)
    except Donation.DoesNotExist:
        return Response({'error': 'Donation not found.'}, status=status.HTTP_404_NOT_FOUND)

    if not donation.campaign.ngo.members.filter(user=request.user, is_admin=True).exists():
        return Response({'error': 'You do not have permission to assign staff for this donation.'}, status=status.HTTP_403_FORBIDDEN)

    user_id = request.data.get('user_id')
    try:
        user = User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    if not donation.campaign.ngo.members.filter(user=user).exists():
        return Response({'error': 'The specified user is not a member of the NGO associated with this donation.'}, status=status.HTTP_400_BAD_REQUEST)

    if NGOStaffAssignment.objects.filter(donation=donation).exists():
        return Response({'error': 'A staff member is already assigned to this donation.'}, status=status.HTTP_400_BAD_REQUEST)

    NGOStaffAssignment.objects.create(
        ngo_staff=user,
        donation=donation,
    )
    
    donation_item = DonationItem.objects.filter(donation=donation).first()
    if donation_item:
        donation_item.is_assigned = True
        donation_item.save()

    return Response({'message': f'Staff {user.get_full_name()} assigned to donation {donation.reference_number} successfully.'}, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def assigned_task_view(request):
    if not request.user.is_authenticated:
        return Response({'error': 'Authentication required.'}, status=status.HTTP_401_UNAUTHORIZED)
    
    try:
        user = User.objects.get(pk=request.user.id)
    except User.DoesNotExist:
        return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    if not NGOMembership.objects.filter(user=user).exists():
        return Response({'error': 'You are not a member of any NGOs.'}, status=status.HTTP_403_FORBIDDEN)

    assigned_tasks = NGOStaffAssignment.objects.filter(ngo_staff=user)
    serializer = NGOStaffAssignmentSerializer(assigned_tasks, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)
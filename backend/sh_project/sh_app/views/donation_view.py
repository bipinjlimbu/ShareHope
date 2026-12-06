from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from ..models import User, Donation, DonationItem, Campaign, Notification, Payment
from ..serializers import DonationSerializer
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

if ESEWA_ENVIRONMENT == 'production':
    ESEWA_PAYMENT_URL = 'https://epay.esewa.com.np/api/epay/main/v2/form'
    ESEWA_STATUS_URL = 'https://esewa.com.np/api/epay/transaction/status/'
else:
    ESEWA_PAYMENT_URL = 'https://rc-epay.esewa.com.np/api/epay/main/v2/form'
    ESEWA_STATUS_URL = 'https://rc.esewa.com.np/api/epay/transaction/status/'

def verify_esewa_signature(data):
    signed_field_names = data.get('signed_field_names')
    received_signature = data.get('signature')

    if not signed_field_names or not received_signature:
        return False

    fields = signed_field_names.split(',')

    if any(field not in data for field in fields):
        return False

    data_to_sign = ','.join(
        f'{field}={data[field]}'
        for field in fields
    )

    generated_signature = hmac.new(
        ESEWA_SECRET_KEY.encode('utf-8'),
        data_to_sign.encode('utf-8'),
        hashlib.sha256
    ).digest()

    generated_signature = base64.b64encode(generated_signature).decode('utf-8')

    return hmac.compare_digest(generated_signature, received_signature)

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
    verification = get_esewa_payment_status(payment)

    if not verification:
        return 'PENDING'

    if verification.get('transaction_uuid') != str(payment.transaction_uuid):
        return 'INVALID'

    if verification.get('product_code') != ESEWA_PRODUCT_CODE:
        return 'INVALID'

    try:
        verified_amount = Decimal(str(verification.get('total_amount')))
        payment_amount = Decimal(str(payment.amount))

        if verified_amount != payment_amount:
            return 'INVALID'

    except (InvalidOperation, TypeError, ValueError):
        return 'INVALID'

    if verification.get('status') == 'COMPLETE':
        if payment.status != Payment.Status.SUCCESS:
            payment.status = Payment.Status.SUCCESS
            payment.transaction_id = verification.get('ref_id') or transaction_code or ''
            payment.paid_at = timezone.now()
            payment.save(update_fields=['status', 'transaction_id', 'paid_at'])

            donation = payment.donation
            campaign = donation.campaign
            donor = donation.donor

            message = f'Thank you for your donation to {campaign.title}. Your payment of {payment.amount} {payment.currency} was successful. Your reference number is {donation.reference_number}.'

            if donor:
                if donor.email:
                    send_email(
                        subject='Donation Payment Successful',
                        message=message,
                        recipient_list=[donor.email]
                    )

                notification = Notification.objects.create(
                    user=donor,
                    title='Donation Payment Successful',
                    message=message,
                    notification_type=Notification.NotificationType.DONATION
                )
                notification.save()

            admin = User.objects.filter(is_superuser=True).first()

            if admin:
                notification_admin = Notification.objects.create(
                    user=admin,
                    title='New Fund Donation Received',
                    message=f'A fund donation of {payment.amount} {payment.currency} has been successfully received for {campaign.title}. Reference number: {donation.reference_number}.',
                    notification_type=Notification.NotificationType.DONATION
                )
                notification_admin.save()

        return 'SUCCESS'

    if verification.get('status') in ['NOT_FOUND', 'CANCELED']:
        if payment.status == Payment.Status.PENDING:
            payment.status = Payment.Status.FAILED
            payment.save(update_fields=['status'])

            payment.donation.status = Donation.Status.CANCELLED
            payment.donation.save(update_fields=['status'])

        return 'FAILED'

    return 'PENDING'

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
        notes = request.data.get('notes')
        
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

                if amount == amount.to_integral_value():
                    total_amount = str(int(amount))
                else:
                    total_amount = format(amount, '.2f')

            except (InvalidOperation, TypeError, ValueError):
                return Response({'errors': {'amount': 'Invalid amount format.'}}, status=status.HTTP_400_BAD_REQUEST)

            if currency != 'NPR':
                errors['currency'] = 'Only NPR currency is supported.'

            transaction_uuid = str(uuid.uuid4())
            product_code = ESEWA_PRODUCT_CODE
            secret_key = ESEWA_SECRET_KEY

            data_to_sign = f'total_amount={total_amount},transaction_uuid={transaction_uuid},product_code={product_code}'

            secret_key_bytes = secret_key.encode('utf-8')
            data_bytes = data_to_sign.encode('utf-8')
            hmac_sha256 = hmac.new(secret_key_bytes, data_bytes, hashlib.sha256).digest()

            signature = base64.b64encode(hmac_sha256).decode('utf-8')

            context = {
                'amount': total_amount,
                'transaction_uuid': transaction_uuid,
                'product_code': product_code,
                'signature': signature,
                'esewa_url': ESEWA_PAYMENT_URL,
                'success_url': request.build_absolute_uri(reverse('donation_payment_success')),
                'failure_url': request.build_absolute_uri(reverse('donation_payment_failure')),
            }
                
        if errors:
            return Response({'errors': errors}, status=status.HTTP_400_BAD_REQUEST)
        
        donor = request.user if request.user.is_authenticated else None
        
        is_anonymous = False
        if not request.user.is_authenticated:
            is_anonymous = True
        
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
        
        if donation_type == Donation.DonationType.ITEM:
            donation_item = DonationItem.objects.create(
                donation = donation,
                item_name = item_name,
                quantity = quantity,
                unit = unit,
                condition = condition,
                description = description
            )
            donation_item.save()
        
        if donation_type == Donation.DonationType.ITEM:
            campaign.collected_quantity += quantity
            campaign.save()

        if donation_type == Donation.DonationType.FUND:
            payment = Payment.objects.create(
                donation=donation,
                amount=amount,
                currency=currency,
                transaction_uuid=transaction_uuid,
                status=Payment.Status.PENDING
            )

            context['total_amount'] = total_amount
            context['tax_amount'] = '0'
            context['product_service_charge'] = '0'
            context['product_delivery_charge'] = '0'
            context['signed_field_names'] = 'total_amount,transaction_uuid,product_code'
            context['payment_id'] = payment.id
            context['donation_id'] = donation.id
            context['reference_number'] = str(donation.reference_number)

            return Response({'message': 'Fund donation created. Proceed to eSewa payment.', 'payment': context}, status=status.HTTP_201_CREATED)
            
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

@api_view(['GET'])
@permission_classes([AllowAny])
def donation_payment_success_view(request):
    encoded_data = request.query_params.get('data')

    if not encoded_data:
        return Response({'error': 'Payment response data is missing.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        encoded_data = encoded_data.replace(' ', '+')
        encoded_data += '=' * (-len(encoded_data) % 4)
        decoded_data = base64.b64decode(encoded_data).decode('utf-8')
        callback_data = json.loads(decoded_data)

    except (ValueError, UnicodeDecodeError, json.JSONDecodeError):
        return Response({'error': 'Invalid payment response.'}, status=status.HTTP_400_BAD_REQUEST)

    if not verify_esewa_signature(callback_data):
        return Response({'error': 'Invalid payment signature.'}, status=status.HTTP_400_BAD_REQUEST)

    transaction_uuid = callback_data.get('transaction_uuid')

    if not transaction_uuid:
        return Response({'error': 'Transaction UUID is missing.'}, status=status.HTTP_400_BAD_REQUEST)

    payment = Payment.objects.select_related('donation__campaign', 'donation__donor').filter(transaction_uuid=transaction_uuid).first()

    if not payment:
        return Response({'error': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)

    if callback_data.get('product_code') != ESEWA_PRODUCT_CODE:
        return Response({'error': 'Invalid product code.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        callback_amount = Decimal(str(callback_data.get('total_amount')).replace(',', ''))

        if callback_amount != payment.amount:
            return Response({'error': 'Payment amount does not match.'}, status=status.HTTP_400_BAD_REQUEST)

    except (InvalidOperation, TypeError, ValueError):
        return Response({'error': 'Invalid payment amount.'}, status=status.HTTP_400_BAD_REQUEST)

    if callback_data.get('status') != 'COMPLETE':
        return Response({'error': 'Payment was not completed.'}, status=status.HTTP_400_BAD_REQUEST)

    result = process_fund_payment(payment, callback_data.get('transaction_code'))

    if result == 'SUCCESS':
        return Response({'message': 'Payment successful.', 'payment_status': 'SUCCESS', 'reference_number': str(payment.donation.reference_number)}, status=status.HTTP_200_OK)

    if result == 'PENDING':
        return Response({'message': 'Payment is still pending verification.', 'payment_status': 'PENDING', 'reference_number': str(payment.donation.reference_number)}, status=status.HTTP_202_ACCEPTED)

    return Response({'error': 'Payment verification failed.', 'payment_status': result}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([AllowAny])
def donation_payment_failure_view(request):
    transaction_uuid = request.query_params.get('transaction_uuid')

    if not transaction_uuid:
        return Response({'error': 'Transaction UUID is missing.'}, status=status.HTTP_400_BAD_REQUEST)

    payment = Payment.objects.select_related('donation').filter(transaction_uuid=transaction_uuid).first()

    if not payment:
        return Response({'error': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)

    result = process_fund_payment(payment)

    if result == 'SUCCESS':
        return Response({'message': 'Payment was successful.', 'payment_status': 'SUCCESS', 'reference_number': str(payment.donation.reference_number)}, status=status.HTTP_200_OK)

    if result == 'PENDING':
        return Response({'message': 'Payment is still pending verification.', 'payment_status': 'PENDING', 'reference_number': str(payment.donation.reference_number)}, status=status.HTTP_202_ACCEPTED)

    return Response({'message': 'Payment failed or was cancelled.', 'payment_status': 'FAILED', 'reference_number': str(payment.donation.reference_number)}, status=status.HTTP_200_OK)
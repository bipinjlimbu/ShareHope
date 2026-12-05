from django.contrib.auth.hashers import make_password, check_password
from django.utils import timezone
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from ..models import Notification, User, EmailVerification
from django.core.mail import send_mail
from dotenv import load_dotenv
import secrets
import re
import os

load_dotenv()

@api_view(['POST', 'PATCH'])
@permission_classes([AllowAny])
def contact_view(request):
    if request.method == 'POST':
        name = request.data.get('name', '')
        email = request.data.get('email', '')
        message = request.data.get('message', '')
        
        name_pattern = r'^[a-zA-Z\s]{1,100}$'
        email_pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'

        errors = {}

        if not name:
            errors['name'] = 'Name is required.'
        elif len(name) > 100:
            errors['name'] = 'Name must be less than 100 characters.'
        elif not re.match(name_pattern, name):
            errors['name'] = 'Name can only contain letters and spaces.'

        if not email:
            errors['email'] = 'Email is required.'
        elif not re.match(email_pattern, email):
            errors['email'] = 'Invalid email format.'

        if not message:
            errors['message'] = 'Message is required.'
        elif len(message) > 1000:
            errors['message'] = 'Message must be less than 1000 characters.'

        if errors:
            return Response(errors, status=status.HTTP_400_BAD_REQUEST)

        if request.user.is_authenticated:
            if not request.user.is_verified or request.user.email.lower() != email.lower():
                if request.session.get('contact_verified_email') != email:
                    return Response(
                        {'error': 'Email verification is required before submitting the contact form.'},
                        status=status.HTTP_403_FORBIDDEN
                    )
        elif request.session.get('contact_verified_email') != email:
            return Response(
                {'error': 'Email verification is required before submitting the contact form.'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        send_mail(
            subject=f"Contact Form Submission from {name}",
            message=message,
            from_email=email,
            recipient_list=[os.getenv('EMAIL_HOST_USER')],
            fail_silently=False,
        )
        
        notification = Notification.objects.create(
            user=User.objects.filter(is_superuser=True).first(),
            type=Notification.NotificationType.CONTACT,
            title='New Contact Form Submission',
            message=f'You have received a new message from {name} ({email}):\n\n{message}'
        )
        notification.save()

        request.session.pop('contact_verified_email', None)
        
        return Response({'message': 'Your message has been sent successfully.'}, status=status.HTTP_200_OK)
    
    if request.method == 'PATCH':
        email = request.data.get('email', '')
        email_pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'
        
        if not email:
            return Response({'email': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)
        elif not re.match(email_pattern, email):
            return Response({'email': 'Invalid email format.'}, status=status.HTTP_400_BAD_REQUEST)
        
        otp = f"{secrets.randbelow(1000000):06d}"
        
        if EmailVerification.objects.filter(email=email).exists():
            EmailVerification.objects.filter(email=email).delete()
            
        email_verification = EmailVerification.objects.create(
            email=email,
            hashed_otp=make_password(otp),
            expires_at=timezone.now() + timezone.timedelta(minutes=10)
        )
        email_verification.save()
        
        try:
            send_mail(
                subject="Your OTP for Contact Form Verification",
                message=f"Your OTP for verifying your email is: {otp}",
                from_email=os.getenv('EMAIL_HOST_USER'),
                recipient_list=[email],
                fail_silently=False,
            )
        except Exception:
            email_verification.delete()
            return Response(
                {'error': 'Unable to send OTP. Please try again later.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
            
        return Response({'message': 'OTP has been sent to your email.'}, status=status.HTTP_200_OK)
        
@api_view(['POST', 'PATCH'])
@permission_classes([AllowAny])
def verify_contact_email_view(request):
    if request.method == 'POST':
        email = request.data.get('email', '')
        
        email_pattern = r'^[\w\.-]+@[\w\.-]+\.\w+$'

        if not email:
            return Response({'email': 'Email is required.'}, status=status.HTTP_400_BAD_REQUEST)
        elif not re.match(email_pattern, email):
            return Response({'email': 'Invalid email format.'}, status=status.HTTP_400_BAD_REQUEST)

        if request.user.is_authenticated:
            if request.user.is_verified and request.user.email.lower() == email.lower():
                request.session['contact_verified_email'] = email
                request.session.set_expiry(600)
                return Response({'message': 'Email is already verified.'}, status=status.HTTP_200_OK)

        if EmailVerification.objects.filter(email=email, expires_at__gt=timezone.now()).exists():
            return Response({'email': 'An OTP has already been sent to this email. Please check your inbox.'}, status=status.HTTP_400_BAD_REQUEST)

        otp = f"{secrets.randbelow(1000000):06d}"

        if EmailVerification.objects.filter(email=email).exists():
            EmailVerification.objects.filter(email=email).delete()

        email_verification = EmailVerification.objects.create(
            email=email,
            hashed_otp=make_password(otp),
            expires_at=timezone.now() + timezone.timedelta(minutes=10)
        )

        try:
            send_mail(
                subject="Your OTP for Contact Form Verification",
                message=f"Your OTP for verifying your email is: {otp}",
                from_email=os.getenv('EMAIL_HOST_USER'),
                recipient_list=[email],
                fail_silently=False,
            )
        except Exception:
            email_verification.delete()
            return Response(
                {'error': 'Unable to send OTP. Please try again later.'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
        
        return Response({'message': 'OTP has been sent to your email.'}, status=status.HTTP_200_OK)
    
    if request.method == 'PATCH':
        email = request.data.get('email', '')
        otp = request.data.get('otp', '')

        if not email or not otp:
            return Response({'error': 'Email and OTP are required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            email_verification = EmailVerification.objects.get(email=email, expires_at__gt=timezone.now())
        except EmailVerification.DoesNotExist:
            return Response({'error': 'No valid OTP found for this email or it has expired.'}, status=status.HTTP_400_BAD_REQUEST)
        
        if not check_password(otp, email_verification.hashed_otp):
            return Response({'error': 'Invalid OTP.'}, status=status.HTTP_400_BAD_REQUEST)
        
        email_verification.delete()
        
        request.session['contact_verified_email'] = email
        request.session.set_expiry(600)
        
        return Response({'message': 'Email verified successfully.'}, status=status.HTTP_200_OK)
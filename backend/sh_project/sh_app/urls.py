from django.urls import path
from .views.auth_view import register_view, login_view, refresh_token_view, logout_view, csrf_token_view, verify_otp_view, resend_reset_otp_view
from .views.contact_view import contact_view, verify_contact_email_view
from .views.profile_view import profile_view, verify_email_view, resend_otp_view
from .views.user_view import user_view, user_detail_view
from .views.ngo_view import ngo_by_user_view, ngo_view, ngo_detail_view, pending_ngo_change_view, pending_ngo_change_detail_view, ngo_staff_view, ngo_staff_detail_view, ngo_staff_invitation_view, ngo_staff_invitation_detail_view
from .views.campaign_view import campaign_view, campaign_detail_view, extend_end_date_view, pending_campaign_change_detail_view, pending_campaign_change_view
from .views.donation_view import donation_view, donation_detail_view, donation_payment_success_view, donation_payment_failure_view, donation_payment_view, donation_payment_detail_view, donation_item_view, donation_item_detail_view, donation_verify_view, assign_staff_view, assigned_task_view
from .views.testimonial_view import testimonial_view, testimonial_detail_view
from .views.notification_view import notification_view, notification_detail_view

urlpatterns = [
    path('register/', register_view, name='register'),
    path('register/ngo/', ngo_view, name='register_ngo'),
    path('login/', login_view, name='login'),
    path('login/resend-reset-otp/', resend_reset_otp_view, name='resend_reset_otp'),
    path('login/verify-otp/', verify_otp_view, name='verify_otp'),
    path('token/refresh/', refresh_token_view, name='token_refresh'),
    path('logout/', logout_view, name='logout'),
    path('csrf/', csrf_token_view, name='csrf_token'),
    path('contact/', contact_view, name='contact'),
    path('contact/verify-email/', verify_contact_email_view, name='verify_contact_email'),
    path('profile/', profile_view, name='profile'),
    path('profile/verify-email/', verify_email_view, name='verify_email'),
    path('profile/resend-otp/', resend_otp_view, name='resend_otp'),
    path('users/', user_view, name='users_list'),
    path('users/<int:pk>/', user_detail_view, name='user_detail'),
    path('ngo/', ngo_view, name='ngo_list'),
    path('ngo/user/', ngo_by_user_view, name='ngo_by_user'),
    path('ngo/<int:pk>/', ngo_detail_view, name='ngo_detail'),
    path('ngo/pending-change/', pending_ngo_change_view, name='pending_ngo_change'),
    path('ngo/pending-change/<int:pk>/', pending_ngo_change_detail_view, name='pending_ngo_change_detail'),
    path('ngo/staff/', ngo_staff_view, name='ngo_staff'),
    path('ngo/staff/<int:pk>/', ngo_staff_detail_view, name='ngo_staff_detail'),
    path('ngo/staff/invitation/', ngo_staff_invitation_view, name='ngo_staff_invitation'),
    path('ngo/staff/invitation/<int:pk>/', ngo_staff_invitation_detail_view, name='ngo_staff_invitation_detail'),
    path('campaign/', campaign_view, name='campaign_list'),
    path('campaign/<int:pk>/', campaign_detail_view, name='campaign_detail'),
    path('campaign/<int:pk>/extend-end-date/', extend_end_date_view, name='extend_end_date'),
    path('campaign/pending-change/', pending_campaign_change_view, name='pending_campaign_change'),
    path('campaign/pending-change/<int:pk>/', pending_campaign_change_detail_view, name='pending_campaign_change_detail'),
    path('donation/', donation_view, name='donation_list'),
    path('donation/<int:pk>/', donation_detail_view, name='donation_detail'),
    path('donation/payment/success/', donation_payment_success_view, name='donation_payment_success'),
    path('donation/payment/failure/', donation_payment_failure_view, name='donation_payment_failure'),
    path('donation/payment/<int:donation_id>/', donation_payment_view, name='donation_payment'),
    path('donation/payment-detail/<int:payment_id>/', donation_payment_detail_view, name='donation_payment_detail'),
    path('donation/item/<int:donation_id>/', donation_item_view, name='donation_item_list'),
    path('donation/item-detail/<int:pk>/', donation_item_detail_view, name='donation_item_detail'),  
    path('donation/verify/<int:donation_id>/', donation_verify_view, name='donation_verify'),  
    path('donation/assign-staff/<int:donation_id>/', assign_staff_view, name='assign_staff'),
    path('donation/assigned-tasks/', assigned_task_view, name='assigned_tasks'),
    path('testimonial/', testimonial_view, name='testimonial_list'),
    path('testimonial/<int:pk>/', testimonial_detail_view, name='testimonial_detail'),
    path('notification/', notification_view, name='notification_list'),
    path('notification/<int:pk>/', notification_detail_view, name='notification_detail'),
]
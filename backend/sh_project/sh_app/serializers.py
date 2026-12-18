from rest_framework import serializers
from .models import User, NGO, PendingNGOChange, NGODocument, NGOMembership, NGOMembershipInvitation, Campaign, PendingCampaignChange, Donation, DonationItem, Payment, NGOStaffAssignment,Testimonial, Notification

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = '__all__'
        
class NGOSerializer(serializers.ModelSerializer):
    documents = serializers.SerializerMethodField()
    members = serializers.SerializerMethodField()
    document_count = serializers.SerializerMethodField()
    membership_count = serializers.SerializerMethodField()
    created_by = UserSerializer(read_only=True)
    reviewed_by = UserSerializer(read_only=True)
    
    def get_documents(self, obj):
        documents = NGODocument.objects.filter(ngo=obj)
        return NGODocumentSerializer(documents, many=True).data
    
    def get_members(self, obj):
        members = NGOMembership.objects.filter(ngo=obj)
        return NGOMembershipSerializer(members, many=True).data
    
    def get_membership_count(self, obj):
        return NGOMembership.objects.filter(ngo=obj).count()
    
    def get_document_count(self, obj):
        return NGODocument.objects.filter(ngo=obj).count()
    
    def get_created_by(self, obj):
        return UserSerializer(obj.created_by).data
    
    def get_reviewed_by(self, obj):
        return UserSerializer(obj.reviewed_by).data
    
    class Meta:
        model = NGO
        fields = '__all__'
        
class PendingNGOChangeSerializer(serializers.ModelSerializer):
    ngo = serializers.SerializerMethodField()
    submitted_by = serializers.SerializerMethodField()
    
    def get_ngo(self, obj):
        return NGOSerializer(obj.ngo).data
    
    def get_submitted_by(self, obj):
        return UserSerializer(obj.submitted_by).data
    
    class Meta:
        model = PendingNGOChange
        fields = '__all__'
        
class NGODocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = NGODocument
        fields = '__all__'
        
class NGOMembershipSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    def get_member(self, obj):
        return UserSerializer(obj.user).data
    
    class Meta:
        model = NGOMembership
        fields = '__all__'
        
class NGOMembershipInvitationSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    ngo = NGOSerializer(read_only=True)
    
    def get_invited_user(self, obj):
        return UserSerializer(obj.user).data
    
    def get_ngo(self, obj):
        return NGOSerializer(obj.ngo).data
    
    class Meta:
        model = NGOMembershipInvitation
        fields = '__all__'
        
class CampaignSerializer(serializers.ModelSerializer):
    ngo = serializers.SerializerMethodField()
    created_by = serializers.SerializerMethodField()
    reviewed_by = serializers.SerializerMethodField()
    
    def get_ngo(self, obj):
        return NGOSerializer(obj.ngo).data
    
    def get_created_by(self, obj):
        return UserSerializer(obj.created_by).data
    
    def get_reviewed_by(self, obj):
        return UserSerializer(obj.reviewed_by).data
    
    class Meta:
        model = Campaign
        fields = '__all__'
        
class PendingCampaignChangeSerializer(serializers.ModelSerializer):
    campaign = serializers.SerializerMethodField()
    submitted_by = serializers.SerializerMethodField()
    
    def get_campaign(self, obj):
        return CampaignSerializer(obj.campaign).data
    
    def get_submitted_by(self, obj):
        return UserSerializer(obj.submitted_by).data
        
    class Meta:
        model = PendingCampaignChange
        fields = '__all__'
        
class DonationSerializer(serializers.ModelSerializer):
    donor = serializers.SerializerMethodField()
    campaign = serializers.SerializerMethodField()
    items = serializers.SerializerMethodField()
    payments = serializers.SerializerMethodField()

    def get_donor(self, obj):
        return UserSerializer(obj.donor).data
    
    def get_campaign(self, obj):
        return CampaignSerializer(obj.campaign).data
    
    def get_items(self, obj):
        return DonationItemSerializer(obj.items, many=True).data

    def get_payments(self, obj):
        return PaymentSerializer(obj.payments, many=True).data

    class Meta:
        model = Donation
        fields = '__all__'
        
class DonationItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = DonationItem
        fields = '__all__'
        
class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = '__all__'
        
class NGOStaffAssignmentSerializer(serializers.ModelSerializer):
    ngo_staff = serializers.SerializerMethodField()
    donation = serializers.SerializerMethodField()
    
    def get_ngo_staff(self, obj):
        return UserSerializer(obj.ngo_staff).data
    
    def get_donation(self, obj):
        return DonationSerializer(obj.donation).data
    
    class Meta:
        model = NGOStaffAssignment
        fields = '__all__'
        
class TestimonialSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    
    def get_user(self, obj):
        return UserSerializer(obj.user).data
    
    class Meta:
        model = Testimonial
        fields = '__all__'
        
class NotificationSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    
    def get_user(self, obj):
        return UserSerializer(obj.user).data
    
    class Meta:
        model = Notification
        fields = '__all__'
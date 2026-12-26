from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.validators import MinValueValidator
from django.utils import timezone
import uuid

class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = "ADMIN", "Admin"
        DONOR = "DONOR", "Donor"
        NGO_ADMIN = "NGO_ADMIN", "NGO Admin"
        NGO_STAFF = "NGO_STAFF", "NGO Staff"

    email = models.EmailField(unique=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.DONOR)
    phone = models.CharField(max_length=20, blank=True)
    profile_picture = models.ImageField(upload_to="profile_pictures/", blank=True, null=True)
    is_verified = models.BooleanField(default=False)
    hashed_otp = models.CharField(max_length=128, blank=True, null=True)
    otp_expires_at = models.DateTimeField(blank=True, null=True)
    reset_hash = models.CharField(max_length=128, blank=True, null=True)
    reset_expires_at = models.DateTimeField(blank=True, null=True)

    def save(self, *args, **kwargs):
        if self.is_staff or self.is_superuser:
            self.role = self.Role.ADMIN

        super().save(*args, **kwargs)

    def __str__(self):
        return self.username
    
class EmailVerification(models.Model):
    email = models.EmailField(unique=True)
    hashed_otp = models.CharField(max_length=128)
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)

    def __str__(self):
        return f"Email Verification for {self.email}"

class NGO(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        ACTIVE = "ACTIVE", "Active"
        INACTIVE = "INACTIVE", "Inactive"
        REJECTED = "REJECTED", "Rejected"

    name = models.CharField(max_length=200)
    registration_number = models.CharField(max_length=100, unique=True)
    description = models.TextField()
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    address = models.CharField(max_length=255)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    ngo_logo = models.ImageField(upload_to="ngo_logos/", blank=True, null=True)
    created_by = models.ForeignKey(User, on_delete=models.PROTECT, related_name="ngos_created")
    reviewed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="ngos_reviewed")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
    
class PendingNGOChange(models.Model):
    ngo = models.ForeignKey(NGO, on_delete=models.CASCADE, related_name="pending_changes")
    name = models.CharField(max_length=200, blank=True)
    registration_number = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=20, blank=True)
    address = models.CharField(max_length=255, blank=True)
    ngo_logo = models.ImageField(upload_to="pending_ngo_logos/", blank=True, null=True)
    submitted_by = models.ForeignKey(User, on_delete=models.PROTECT, related_name="pending_ngo_changes")
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["ngo"],
                name="unique_pending_ngo_change"
            )
        ]

    def __str__(self):
        return f"Pending Change for {self.ngo.name} by {self.submitted_by.username}"
    
class NGODocument(models.Model):
    class DocumentType(models.TextChoices):
        REGISTRATION = "REGISTRATION", "Registration Document"
        TAX_EXEMPTION = "TAX_EXEMPTION", "Tax Exemption Certificate"
        OTHER = "OTHER", "Other"

    ngo = models.ForeignKey(NGO, on_delete=models.CASCADE, related_name="documents")
    document_type = models.CharField(max_length=20, choices=DocumentType.choices)
    document_file = models.FileField(upload_to="ngo_documents/")
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.ngo.name} - {self.document_type}"

class NGOMembership(models.Model):
    ngo = models.ForeignKey(NGO, on_delete=models.CASCADE, related_name="members")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="ngo_memberships")
    is_active = models.BooleanField(default=True)
    is_admin = models.BooleanField(default=False)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["ngo", "user"], name="unique_ngo_member")]

    def __str__(self):
        return f"{self.user.username} - {self.ngo.name}"
    
class NGOMembershipInvitation(models.Model):
    ngo = models.ForeignKey(NGO, on_delete=models.CASCADE, related_name="membership_invitations")
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="membership_invitations")
    invited_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Invitation to {self.user.email} for {self.ngo.name}"

class Campaign(models.Model):
    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        PENDING = "PENDING", "Pending Approval"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"
        ACTIVE = "ACTIVE", "Active"
        INACTIVE = "INACTIVE", "Inactive"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    class DonationType(models.TextChoices):
        FUND = "FUND", "Fund"
        ITEM = "ITEM", "Physical Items"
        BOTH = "BOTH", "Funds and Items"

    ngo = models.ForeignKey(NGO, on_delete=models.PROTECT, related_name="campaigns")
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=100)
    donation_type = models.CharField(max_length=10, choices=DonationType.choices, default=DonationType.FUND)
    goal_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True, validators=[MinValueValidator(0)])
    collected_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0, validators=[MinValueValidator(0)])
    goal_quantity = models.PositiveIntegerField(null=True, blank=True)
    collected_quantity = models.PositiveIntegerField(default=0)
    goal_item_name = models.CharField(max_length=150, blank=True)
    currency = models.CharField(max_length=3, default="NPR")
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    campaign_image = models.ImageField(upload_to="campaign_images/", blank=True, null=True)
    created_by = models.ForeignKey(User, on_delete=models.PROTECT, related_name="campaigns_created")
    reviewed_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="campaigns_reviewed")
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
    
class PendingCampaignChange(models.Model):
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name="pending_changes")
    title = models.CharField(max_length=200, blank=True)
    description = models.TextField(blank=True)
    goal_amount = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True, validators=[MinValueValidator(0)])
    goal_quantity = models.PositiveIntegerField(null=True, blank=True)
    end_date = models.DateField(null=True, blank=True)
    campaign_image = models.ImageField(upload_to="pending_campaign_images/", blank=True, null=True)
    submitted_by = models.ForeignKey(User, on_delete=models.PROTECT, related_name="pending_campaign_changes")
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["campaign"],
                name="unique_pending_campaign_change"
            )
        ]

    def __str__(self):
        return f"Pending Change for {self.campaign.title} by {self.submitted_by.username}"
    
class Donation(models.Model):
    class DonationType(models.TextChoices):
        FUND = "FUND", "Money"
        ITEM = "ITEM", "Physical Item"

    class Status(models.TextChoices):
        SUBMITTED = "SUBMITTED", "Submitted"
        RECEIVED = "RECEIVED", "Received"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"
        CANCELLED = "CANCELLED", "Cancelled"

    reference_number = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    campaign = models.ForeignKey(Campaign, on_delete=models.PROTECT, related_name="donations")
    donor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="donations")
    donation_type = models.CharField(max_length=10, choices=DonationType.choices)
    is_anonymous = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.SUBMITTED)
    donor_name = models.CharField(max_length=150, blank=True)
    donor_email = models.EmailField(blank=True)
    donor_phone = models.CharField(max_length=20, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return str(self.reference_number)

class DonationItem(models.Model):
    class ItemCondition(models.TextChoices):
        NEW = "NEW", "New"
        USED = "USED", "Used"

    donation = models.ForeignKey(Donation, on_delete=models.CASCADE, related_name="items")
    item_name = models.CharField(max_length=150)
    quantity = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    unit = models.CharField(max_length=30, default="piece")
    condition = models.CharField(max_length=10, choices=ItemCondition.choices)
    description = models.TextField(blank=True)
    pickup_address = models.CharField(max_length=255)
    pickup_latitude = models.DecimalField(max_digits=9, decimal_places=6)
    pickup_longitude = models.DecimalField(max_digits=9, decimal_places=6)
    is_assigned = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.item_name} x {self.quantity}"

class Payment(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        SUCCESS = "SUCCESS", "Successful"
        FAILED = "FAILED", "Failed"
        ACCEPTED = "ACCEPTED", "Accepted"
        REFUNDED = "REFUNDED", "Refunded"

    donation = models.ForeignKey(Donation, on_delete=models.PROTECT, related_name="payments")
    amount = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(0)])
    currency = models.CharField(max_length=3, default="NPR")
    transaction_id = models.CharField(max_length=100, blank=True, null=True, unique=True)
    transaction_uuid = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    paid_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.donation.reference_number} - {self.amount} {self.currency}"

class DonationVerification(models.Model):
    class Result(models.TextChoices):
        RECEIVED = "RECEIVED", "Received"
        VERIFIED = "VERIFIED", "Verified"
        REJECTED = "REJECTED", "Rejected"
        DAMAGED = "DAMAGED", "Damaged"

    donation = models.ForeignKey(Donation, on_delete=models.PROTECT, related_name="verifications")
    verified_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="donation_verifications")
    result = models.CharField(max_length=20, choices=Result.choices)
    notes = models.TextField(blank=True, null=True)
    evidence_image = models.ImageField(upload_to='evidence/', max_length=1000, blank=True)
    verified_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.donation.reference_number} - {self.result}"
    
class NGOStaffAssignment(models.Model):
    ngo_staff = models.ForeignKey(User, on_delete=models.CASCADE, related_name="ngo_staff_assignments")
    donation = models.ForeignKey(Donation, on_delete=models.CASCADE, related_name="staff_assignments")
    is_received = models.BooleanField(default=False)
    assigned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["donation"], name="unique_donation_staff_assignment")
        ]

    def __str__(self):
        return f"{self.ngo_staff.username} - {self.donation.reference_number}"
    
class Testimonial(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="testimonials")
    rating = models.PositiveIntegerField(validators=[MinValueValidator(1)], default=5)
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Testimonial by {self.user.username if self.user else 'Anonymous'} - {self.rating} stars"

class Notification(models.Model):
    class NotificationType(models.TextChoices):
        USER = "USER", "User"
        NGO = "NGO", "NGO"
        PROFILE = "PROFILE", "Profile"
        CAMPAIGN = "CAMPAIGN", "Campaign"
        DONATION = "DONATION", "Donation"
        TESTIMONIAL = "TESTIMONIAL", "Testimonial"
        INVITATION = "INVITATION", "Invitation"
        CONTACT = "CONTACT", "Contact"
        PAYMENT = "PAYMENT", "Payment"
        REPORT = "REPORT", "Report"
        AUDIT = "AUDIT", "Audit"
        
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="notifications")
    type = models.CharField(max_length=20, choices=NotificationType.choices)
    title = models.CharField(max_length=200)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title
    
class Report(models.Model):
    class ReportType(models.TextChoices):
        SPAM = "SPAM", "Spam"
        INAPPROPRIATE_CONTENT = "INAPPROPRIATE_CONTENT", "Inappropriate Content"
        HARASSMENT = "HARASSMENT", "Harassment"
        OTHER = "OTHER", "Other"
        
    reporter = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="reports_made")
    reported_user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="reports_received")
    report_type = models.CharField(max_length=30, choices=ReportType.choices)
    description = models.TextField(blank=True)
    is_resolved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"Report by {self.reporter.username if self.reporter else 'Anonymous'} against {self.reported_user.username if self.reported_user else 'Unknown'}"

class AuditLog(models.Model):
    actor = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="audit_logs")
    action = models.CharField(max_length=100)
    entity_type = models.CharField(max_length=50)
    entity_id = models.CharField(max_length=100)
    details = models.TextField(blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-timestamp"]

    def __str__(self):
        return f"{self.action} - {self.entity_type} {self.entity_id}"

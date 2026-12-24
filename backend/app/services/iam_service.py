import datetime
import uuid
from typing import List, Optional
from app.models.iam import UserProfile, UserRole, UserPermission, AuditLogEntry

# Pre-configured Users
DEFAULT_USERS = [
    UserProfile(
        id="USR-OFF-01",
        name="Shri Rajesh Kumar",
        designation="Evaluation Officer",
        department="Tender Evaluation Committee",
        role=UserRole.OFFICER,
        permissions=[
            UserPermission.MODIFY_THRESHOLDS,
            UserPermission.APPROVE_EVALUATION,
            UserPermission.EXPORT_REPORTS,
            UserPermission.VIEW_FORENSICS,
            UserPermission.VIEW_AUDIT_LOGS
        ]
    ),
    UserProfile(
        id="USR-CON-01",
        name="L&T Hydrocarbon Engineering",
        designation="Contractor Representative",
        department="Bidding Contractor",
        role=UserRole.CONTRACTOR,
        permissions=[
            UserPermission.UPLOAD_DOCUMENTS
        ]
    ),
    UserProfile(
        id="USR-RES-01",
        name="Rahul Verma",
        designation="Local Resident",
        department="Public",
        role=UserRole.RESIDENT,
        permissions=[]
    )
]

AUDIT_LOGS: List[AuditLogEntry] = []

class IAMService:
    @staticmethod
    def get_all_users() -> List[UserProfile]:
        return DEFAULT_USERS

    @staticmethod
    def get_user_by_role(role: UserRole) -> Optional[UserProfile]:
        return next((u for u in DEFAULT_USERS if u.role == role), None)

    @staticmethod
    def log_action(user: UserProfile, action: str, target: str, details: str):
        entry = AuditLogEntry(
            log_id=f"LOG-{uuid.uuid4().hex[:6].upper()}",
            timestamp=datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            user_id=user.id,
            user_name=user.name,
            role=user.role,
            action=action,
            target_entity=target,
            details=details
        )
        AUDIT_LOGS.insert(0, entry) # Most recent first
        return entry

    @staticmethod
    def get_audit_logs() -> List[AuditLogEntry]:
        return AUDIT_LOGS

# Seed initial logs
_admin = DEFAULT_USERS[0]
IAMService.log_action(_admin, "SYSTEM_INITIALIZATION", "Procurement Engine", "System started with CVC Compliance Mode Active")

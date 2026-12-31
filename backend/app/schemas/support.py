
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class SupportTicketCreate(BaseModel):
    support_category_id: int

    booking_reference_number: str | None = Field(
        default=None,
        max_length=100,
    )

    ticket_subject: str = Field(
        ...,
        min_length=1,
        max_length=200,
    )

    issue_description: str = Field(
        ...,
        min_length=1,
        max_length=1000,
    )

    ticket_priority: str = Field(
        default="MEDIUM",
        pattern="^(LOW|MEDIUM|HIGH|CRITICAL)$",
    )


class SupportTicketResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ticket_id: int
    support_category_id: int
    booking_reference_number: str | None = None
    ticket_subject: str
    issue_description: str
    ticket_priority: str
    ticket_status: str
    created_at: datetime
    updated_at: datetime


class SupportTicketListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    tickets: list[SupportTicketResponse]


class SupportAttachmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    attachment_id: int
    uploaded_file_name: str
    file_type: str
    uploaded_file_size_bytes: int
    file_upload_date_time: datetime


class SupportTicketUpdateResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    ticket_update_id: int
    ticket_id: int
    ticket_status: str
    follow_up_message: str
    created_at: datetime

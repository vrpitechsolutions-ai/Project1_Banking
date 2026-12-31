
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    Query,
    UploadFile,
)
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.api.dependencies import get_current_user

from app.models.customer_support import (
    CustomerSupportTicket,
    CustomerTicketAttachment,
)

from app.schemas.support import (
    SupportTicketCreate,
    SupportTicketResponse,
    SupportTicketListResponse,
    SupportAttachmentResponse,
)

from app.services.support_service import (
    create_ticket,
    get_user_tickets,
    get_ticket_details,
    get_ticket_attachments,
    get_ticket_updates,
)


router = APIRouter(
    prefix="/api/support",
    tags=["Customer Support"],
)


# Attachment configuration

MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024

ATTACHMENT_DIR = (
    Path(__file__).resolve().parents[2]
    / "storage"
    / "support_tickets"
)

ALLOWED_FILES = {
    ".pdf": ("application/pdf", b"%PDF-"),
    ".jpg": ("image/jpeg", b"\xff\xd8\xff"),
    ".jpeg": ("image/jpeg", b"\xff\xd8\xff"),
    ".png": ("image/png", b"\x89PNG\r\n\x1a\n"),
}


# Create a support ticket

@router.post(
    "/tickets",
    response_model=SupportTicketResponse,
    status_code=201,
)
def create_support_ticket(
    data: SupportTicketCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    try:
        return create_ticket(
            db,
            current_user.user_id,
            data,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=str(exc),
        )


# List logged-in user's support tickets

@router.get(
    "/tickets",
    response_model=SupportTicketListResponse,
)
def list_support_tickets(
    status: str = Query(default="ALL"),
    search: str | None = Query(default=None),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=5, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    allowed_statuses = {
        "ALL",
        "OPEN",
        "IN_PROGRESS",
        "RESOLVED",
    }

    status = status.upper()

    if status not in allowed_statuses:
        raise HTTPException(
            status_code=400,
            detail="Invalid ticket status",
        )

    return get_user_tickets(
        db=db,
        user_id=current_user.user_id,
        page=page,
        page_size=page_size,
        status=status,
        search=search,
    )


# Get one ticket's details

@router.get(
    "/tickets/{ticket_id}",
    response_model=SupportTicketResponse,
)
def ticket_details(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    ticket = get_ticket_details(
        db,
        current_user.user_id,
        ticket_id,
    )

    if not ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found",
        )

    return ticket


# Get ticket updates/history

@router.get(
    "/tickets/{ticket_id}/updates",
)
def ticket_updates(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    ticket = get_ticket_details(
        db,
        current_user.user_id,
        ticket_id,
    )

    if not ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found",
        )

    return get_ticket_updates(db, ticket_id)


# Get ticket attachments

@router.get(
    "/tickets/{ticket_id}/attachments",
)
def ticket_attachments(
    ticket_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    ticket = get_ticket_details(
        db,
        current_user.user_id,
        ticket_id,
    )

    if not ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found",
        )

    return get_ticket_attachments(db, ticket_id)


# Upload a ticket attachment

@router.post(
    "/tickets/{ticket_id}/attachments",
    response_model=SupportAttachmentResponse,
    status_code=201,
)
def upload_ticket_attachment(
    ticket_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Verify that the ticket belongs to the logged-in user.

    ticket = get_ticket_details(
        db,
        current_user.user_id,
        ticket_id,
    )

    if not ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found",
        )

    # Validate file extension.

    original_name = Path(file.filename or "").name
    extension = Path(original_name).suffix.lower()

    if extension not in ALLOWED_FILES:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, JPG and PNG files are allowed",
        )

    expected_type, expected_signature = ALLOWED_FILES[extension]

    ATTACHMENT_DIR.mkdir(
        parents=True,
        exist_ok=True,
    )

    # Generate a unique server-side filename.

    stored_name = f"{uuid4().hex}{extension}"
    destination = ATTACHMENT_DIR / stored_name

    total_size = 0
    first_bytes = b""

    try:
        with destination.open("wb") as output:

            while True:
                chunk = file.file.read(1024 * 1024)

                if not chunk:
                    break

                total_size += len(chunk)

                if total_size > MAX_ATTACHMENT_SIZE:
                    raise HTTPException(
                        status_code=413,
                        detail="File size must not exceed 10 MB",
                    )

                if not first_bytes:
                    first_bytes = chunk[:len(expected_signature)]

                output.write(chunk)

        if total_size == 0:
            raise HTTPException(
                status_code=400,
                detail="Uploaded file is empty",
            )
        # Validate file signature, not just the extension.

        if not first_bytes.startswith(expected_signature):
            raise HTTPException(
                status_code=400,
                detail="File content does not match its extension",
            )


        attachment = CustomerTicketAttachment(
            ticket_id=ticket_id,
            uploaded_file_name=original_name,
            stored_file_path=stored_name,
            file_type=expected_type,
            uploaded_file_size_bytes=total_size,
        )

        db.add(attachment)
        db.commit()
        db.refresh(attachment)

        return attachment

    except Exception:
        destination.unlink(missing_ok=True)
        db.rollback()
        raise

    finally:
        file.file.close()


# Download a ticket attachment

@router.get(
    "/attachments/{attachment_id}/download",
)
def download_ticket_attachment(
    attachment_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    # Only allow the ticket owner to download the attachment.

    attachment = (
        db.query(CustomerTicketAttachment)
        .join(
            CustomerSupportTicket,
            CustomerSupportTicket.ticket_id
            == CustomerTicketAttachment.ticket_id,
        )
        .filter(
            CustomerTicketAttachment.attachment_id == attachment_id,
            CustomerSupportTicket.user_id == current_user.user_id,
        )
        .first()
    )

    if not attachment:
        raise HTTPException(
            status_code=404,
            detail="Attachment not found",
        )

    # Ensure the stored path remains inside the attachment directory.

    file_path = (
        ATTACHMENT_DIR / attachment.stored_file_path
    ).resolve()

    if file_path.parent != ATTACHMENT_DIR.resolve():
        raise HTTPException(
            status_code=400,
            detail="Invalid attachment path",
        )

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Stored file not found",
        )

    return FileResponse(
        path=file_path,
        media_type=attachment.file_type,
        filename=attachment.uploaded_file_name,
    )

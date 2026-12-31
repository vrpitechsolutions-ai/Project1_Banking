
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.models.customer_support import (
    CustomerSupportTicket,
    CustomerSupportCategory,
    CustomerTicketAttachment,
    CustomerTicketUpdate,
)
from app.schemas.support import SupportTicketCreate


def create_ticket(
    db: Session,
    user_id: int,
    ticket_data: SupportTicketCreate,
):
    category = (
        db.query(CustomerSupportCategory)
        .filter(
            CustomerSupportCategory.support_category_id
            == ticket_data.support_category_id,
            CustomerSupportCategory.is_active.is_(True),
        )
        .first()
    )

    if not category:
        raise ValueError("Invalid or inactive support category")

    ticket = CustomerSupportTicket(
        user_id=user_id,
        support_category_id=ticket_data.support_category_id,
        booking_reference_number=(
            ticket_data.booking_reference_number.strip() or None
            if ticket_data.booking_reference_number
            else None
        ),
        ticket_subject=ticket_data.ticket_subject.strip(),
        issue_description=ticket_data.issue_description.strip(),
        ticket_priority=ticket_data.ticket_priority,
        ticket_status="OPEN",
    )

    db.add(ticket)
    db.flush()

    initial_update = CustomerTicketUpdate(
        ticket_id=ticket.ticket_id,
        message_sender_user_id=user_id,
        ticket_status="OPEN",
        follow_up_message="Support ticket created",
    )

    db.add(initial_update)
    db.commit()
    db.refresh(ticket)

    return ticket


def get_user_tickets(
    db: Session,
    user_id: int,
    page: int = 1,
    page_size: int = 5,
    status: str | None = None,
    search: str | None = None,
):
    query = db.query(CustomerSupportTicket).filter(
        CustomerSupportTicket.user_id == user_id
    )

    if status and status.upper() != "ALL":
        query = query.filter(
            CustomerSupportTicket.ticket_status == status.upper()
        )

    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                CustomerSupportTicket.ticket_subject.ilike(search_term),
                CustomerSupportTicket.issue_description.ilike(search_term),
            )
        )

    total = query.count()

    tickets = (
        query.order_by(CustomerSupportTicket.created_at.desc())
        .offset((page - 1) * page_size)
        .limit(page_size)
        .all()
    )

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "tickets": tickets,
    }


def get_ticket_details(
    db: Session,
    user_id: int,
    ticket_id: int,
):
    return (
        db.query(CustomerSupportTicket)
        .filter(
            CustomerSupportTicket.ticket_id == ticket_id,
            CustomerSupportTicket.user_id == user_id,
        )
        .first()
    )


def get_ticket_attachments(
    db: Session,
    ticket_id: int,
):
    return (
        db.query(CustomerTicketAttachment)
        .filter(
            CustomerTicketAttachment.ticket_id == ticket_id
        )
        .all()
    )


def get_ticket_updates(
    db: Session,
    ticket_id: int,
):
    return (
        db.query(CustomerTicketUpdate)
        .filter(
            CustomerTicketUpdate.ticket_id == ticket_id
        )
        .order_by(CustomerTicketUpdate.created_at.asc())
        .all()
    )

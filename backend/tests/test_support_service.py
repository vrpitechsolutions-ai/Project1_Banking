from unittest.mock import MagicMock, call

import pytest

from app.models.customer_support import (
    CustomerSupportCategory,
    CustomerSupportTicket,
    CustomerTicketAttachment,
    CustomerTicketUpdate,
)
from app.schemas.support import SupportTicketCreate
from app.services import support_service


def test_create_ticket_success():
    db = MagicMock()

    category = MagicMock()
    db.query.return_value.filter.return_value.first.return_value = category

    def assign_ticket_id():
        db.add.call_args_list[0].args[0].ticket_id = 101

    db.flush.side_effect = assign_ticket_id

    ticket_data = SupportTicketCreate(
        support_category_id=1,
        booking_reference_number="  BOOK123  ",
        ticket_subject="  Payment issue  ",
        issue_description="  Payment failed  ",
        ticket_priority="HIGH",
    )

    ticket = support_service.create_ticket(db, 10, ticket_data)

    assert ticket.ticket_id == 101
    assert ticket.user_id == 10
    assert ticket.booking_reference_number == "BOOK123"
    assert ticket.ticket_subject == "Payment issue"
    assert ticket.issue_description == "Payment failed"
    assert ticket.ticket_priority == "HIGH"
    assert ticket.ticket_status == "OPEN"

    assert db.add.call_count == 2
    assert db.commit.called
    assert db.refresh.called


def test_create_ticket_rejects_invalid_category():
    db = MagicMock()
    db.query.return_value.filter.return_value.first.return_value = None

    ticket_data = SupportTicketCreate(
        support_category_id=999,
        ticket_subject="Payment issue",
        issue_description="Payment failed",
    )

    with pytest.raises(ValueError, match="Invalid or inactive support category"):
        support_service.create_ticket(db, 10, ticket_data)

    db.add.assert_not_called()
    db.commit.assert_not_called()


def test_get_user_tickets():
    db = MagicMock()
    query = db.query.return_value
    query.filter.return_value = query
    query.order_by.return_value = query
    query.offset.return_value = query
    query.limit.return_value = query
    query.count.return_value = 2
    query.all.return_value = ["ticket1", "ticket2"]

    result = support_service.get_user_tickets(
        db,
        user_id=10,
        page=1,
        page_size=5,
    )

    assert result["total"] == 2
    assert result["page"] == 1
    assert result["page_size"] == 5
    assert result["tickets"] == ["ticket1", "ticket2"]

    db.query.assert_called_once_with(CustomerSupportTicket)


def test_get_ticket_details():
    db = MagicMock()
    expected_ticket = MagicMock()
    db.query.return_value.filter.return_value.first.return_value = expected_ticket

    result = support_service.get_ticket_details(
        db,
        user_id=10,
        ticket_id=101,
    )

    assert result is expected_ticket
    db.query.assert_called_once_with(CustomerSupportTicket)


def test_get_ticket_attachments():
    db = MagicMock()
    expected_attachments = [MagicMock(), MagicMock()]
    db.query.return_value.filter.return_value.all.return_value = expected_attachments

    result = support_service.get_ticket_attachments(db, ticket_id=101)

    assert result == expected_attachments
    db.query.assert_called_once_with(CustomerTicketAttachment)


def test_get_ticket_updates():
    db = MagicMock()
    expected_updates = [MagicMock(), MagicMock()]
    query = db.query.return_value
    query.filter.return_value = query
    query.order_by.return_value.all.return_value = expected_updates

    result = support_service.get_ticket_updates(db, ticket_id=101)

    assert result == expected_updates
    db.query.assert_called_once_with(CustomerTicketUpdate)

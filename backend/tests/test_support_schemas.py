import pytest
from pydantic import ValidationError

from app.schemas.support import SupportTicketCreate


def test_valid_ticket_creation():
    ticket = SupportTicketCreate(
        support_category_id=1,
        ticket_subject="Payment issue",
        issue_description="My payment was not processed.",
    )

    assert ticket.support_category_id == 1
    assert ticket.ticket_subject == "Payment issue"


def test_default_priority_is_medium():
    ticket = SupportTicketCreate(
        support_category_id=1,
        ticket_subject="Payment issue",
        issue_description="Payment is pending.",
    )

    assert ticket.ticket_priority == "MEDIUM"


@pytest.mark.parametrize(
    "priority",
    ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
)
def test_valid_priority_values(priority):
    ticket = SupportTicketCreate(
        support_category_id=1,
        ticket_subject="Payment issue",
        issue_description="Payment is pending.",
        ticket_priority=priority,
    )

    assert ticket.ticket_priority == priority


def test_invalid_priority_rejected():
    with pytest.raises(ValidationError):
        SupportTicketCreate(
            support_category_id=1,
            ticket_subject="Payment issue",
            issue_description="Payment is pending.",
            ticket_priority="URGENT",
        )


def test_empty_subject_rejected():
    with pytest.raises(ValidationError):
        SupportTicketCreate(
            support_category_id=1,
            ticket_subject="",
            issue_description="Payment is pending.",
        )


def test_missing_description_rejected():
    with pytest.raises(ValidationError):
        SupportTicketCreate(
            support_category_id=1,
            ticket_subject="Payment issue",
        )

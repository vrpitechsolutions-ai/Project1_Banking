from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api import support as support_api
from app.api.dependencies import get_current_user
from app.db.session import get_db


@pytest.fixture
def client():
    app = FastAPI()
    app.include_router(support_api.router)

    fake_db = MagicMock()
    fake_db.query.return_value.join.return_value.filter.return_value.first.return_value = None
    fake_user = SimpleNamespace(user_id=101)

    def override_db():
        yield fake_db

    def override_user():
        return fake_user

    app.dependency_overrides[get_db] = override_db
    app.dependency_overrides[get_current_user] = override_user

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def make_ticket():
    now = datetime.now(timezone.utc)

    return SimpleNamespace(
        ticket_id=1,
        support_category_id=2,
        booking_reference_number="BOOK123",
        ticket_subject="Payment issue",
        issue_description="Payment was not completed",
        ticket_priority="MEDIUM",
        ticket_status="OPEN",
        created_at=now,
        updated_at=now,
    )


def test_create_ticket_success(client, monkeypatch):
    ticket = make_ticket()

    monkeypatch.setattr(
        support_api,
        "create_ticket",
        lambda db, user_id, data: ticket,
    )

    response = client.post(
        "/api/support/tickets",
        json={
            "support_category_id": 2,
            "booking_reference_number": "BOOK123",
            "ticket_subject": "Payment issue",
            "issue_description": "Payment was not completed",
            "ticket_priority": "MEDIUM",
        },
    )

    assert response.status_code == 201
    assert response.json()["ticket_id"] == 1
    assert response.json()["ticket_status"] == "OPEN"


def test_create_ticket_invalid_category_returns_400(client, monkeypatch):
    def reject_category(db, user_id, data):
        raise ValueError("Invalid or inactive support category")

    monkeypatch.setattr(
        support_api,
        "create_ticket",
        reject_category,
    )

    response = client.post(
        "/api/support/tickets",
        json={
            "support_category_id": 999,
            "ticket_subject": "Payment issue",
            "issue_description": "Payment was not completed",
        },
    )

    assert response.status_code == 400
    assert "support category" in response.json()["detail"].lower()


def test_list_tickets_success(client, monkeypatch):
    expected = {
        "total": 0,
        "page": 1,
        "page_size": 5,
        "tickets": [],
    }

    monkeypatch.setattr(
        support_api,
        "get_user_tickets",
        lambda **kwargs: expected,
    )

    response = client.get("/api/support/tickets")

    assert response.status_code == 200
    assert response.json() == expected


def test_list_tickets_invalid_status_returns_400(client):
    response = client.get(
        "/api/support/tickets?status=CANCELLED"
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Invalid ticket status"


def test_ticket_details_not_found_returns_404(client, monkeypatch):
    monkeypatch.setattr(
        support_api,
        "get_ticket_details",
        lambda db, user_id, ticket_id: None,
    )

    response = client.get("/api/support/tickets/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Ticket not found"


def test_ticket_details_success(client, monkeypatch):
    monkeypatch.setattr(
        support_api,
        "get_ticket_details",
        lambda db, user_id, ticket_id: make_ticket(),
    )

    response = client.get("/api/support/tickets/1")

    assert response.status_code == 200
    assert response.json()["ticket_id"] == 1


def test_ticket_updates_rejects_non_owned_ticket(client, monkeypatch):
    monkeypatch.setattr(
        support_api,
        "get_ticket_details",
        lambda db, user_id, ticket_id: None,
    )

    response = client.get(
        "/api/support/tickets/999/updates"
    )

    assert response.status_code == 404


def test_ticket_attachments_rejects_non_owned_ticket(client, monkeypatch):
    monkeypatch.setattr(
        support_api,
        "get_ticket_details",
        lambda db, user_id, ticket_id: None,
    )

    response = client.get(
        "/api/support/tickets/999/attachments"
    )

    assert response.status_code == 404
def test_upload_rejects_unsupported_file_extension(client, monkeypatch, tmp_path):
    monkeypatch.setattr(
        support_api,
        "get_ticket_details",
        lambda db, user_id, ticket_id: make_ticket(),
    )
    monkeypatch.setattr(support_api, "ATTACHMENT_DIR", tmp_path)

    response = client.post(
        "/api/support/tickets/1/attachments",
        files={"file": ("malware.exe", b"test-content", "application/octet-stream")},
    )

    assert response.status_code == 400
    assert "Only PDF, JPG and PNG files are allowed" in response.json()["detail"]


def test_upload_rejects_non_owned_ticket(client, monkeypatch, tmp_path):
    monkeypatch.setattr(
        support_api,
        "get_ticket_details",
        lambda db, user_id, ticket_id: None,
    )
    monkeypatch.setattr(support_api, "ATTACHMENT_DIR", tmp_path)

    response = client.post(
        "/api/support/tickets/999/attachments",
        files={"file": ("document.pdf", b"%PDF-test", "application/pdf")},
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Ticket not found"


def test_download_rejects_non_owned_attachment(client):
    response = client.get(
        "/api/support/attachments/999/download"
    )

    assert response.status_code == 404
    assert response.json()["detail"] == "Attachment not found"

def test_upload_rejects_invalid_file_signature(client, monkeypatch, tmp_path):
    monkeypatch.setattr(
        support_api,
        "get_ticket_details",
        lambda db, user_id, ticket_id: make_ticket(),
    )
    monkeypatch.setattr(support_api, "ATTACHMENT_DIR", tmp_path)

    response = client.post(
        "/api/support/tickets/1/attachments",
        files={"file": ("document.pdf", b"NOT-A-PDF", "application/pdf")},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "File content does not match its extension"


def test_upload_rejects_empty_file(client, monkeypatch, tmp_path):
    monkeypatch.setattr(
        support_api,
        "get_ticket_details",
        lambda db, user_id, ticket_id: make_ticket(),
    )
    monkeypatch.setattr(support_api, "ATTACHMENT_DIR", tmp_path)

    response = client.post(
        "/api/support/tickets/1/attachments",
        files={"file": ("empty.pdf", b"", "application/pdf")},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Uploaded file is empty"
def test_upload_valid_pdf_success(client, monkeypatch, tmp_path):
    from types import SimpleNamespace

    monkeypatch.setattr(
        support_api,
        "get_ticket_details",
        lambda db, user_id, ticket_id: make_ticket(),
    )
    monkeypatch.setattr(support_api, "ATTACHMENT_DIR", tmp_path)

    def make_attachment(**kwargs):
        return SimpleNamespace(
            attachment_id=10,
            file_upload_date_time=datetime.now(timezone.utc),
            **kwargs,
        )

    monkeypatch.setattr(
        support_api,
        "CustomerTicketAttachment",
        make_attachment,
    )

    response = client.post(
        "/api/support/tickets/1/attachments",
        files={
            "file": (
                "receipt.pdf",
                b"%PDF-1.4 test document",
                "application/pdf",
            )
        },
    )

    assert response.status_code == 201
    assert response.json()["attachment_id"] == 10
    assert response.json()["uploaded_file_name"] == "receipt.pdf"
    assert response.json()["file_type"] == "application/pdf"
    assert response.json()["uploaded_file_size_bytes"] == len(
        b"%PDF-1.4 test document"
    )
    assert len(list(tmp_path.iterdir())) == 1

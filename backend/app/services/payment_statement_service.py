import csv
from io import StringIO

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.services.payments_transfers_service import (
    get_transaction_history
)


def safe_csv_value(value):
    if value is None:
        return ""

    value = str(value)

    if (
        value.lstrip().startswith(("=", "+", "-", "@"))
        or value.startswith(("\t", "\r", "\n"))
    ):
        return "'" + value

    return value


def generate_payment_statement(
    db: Session,
    user_id: int,
    search=None,
    status=None,
    transaction_type=None,
    start_date=None,
    end_date=None,
    sort="date_desc"
):
    history = get_transaction_history(
        db=db,
        user_id=user_id,
        page=1,
        page_size=10001,
        search=search,
        status=status,
        transaction_type=transaction_type,
        start_date=start_date,
        end_date=end_date,
        sort=sort
    )

    if (
        history["total_records"] > 10000
        or len(history["transactions"]) > 10000
    ):
        raise HTTPException(
            422,
            "Too many records. Select a smaller date range."
        )

    output = StringIO(newline="")

    writer = csv.writer(output)

    writer.writerow([
        "Transaction ID",
        "Transaction Reference",
        "Transaction Date",
        "Beneficiary Name",
        "Payee Identifier",
        "Bank Name",
        "Masked Account Number",
        "Transaction Type",
        "Payment Mode",
        "Debit or Credit",
        "Amount",
        "Currency",
        "Transaction Status",
        "Authorization Status",
        "Purpose",
        "Completed At"
    ])

    for row in history["transactions"]:

        transaction_date = row["transaction_date"]
        completed_at = row["completed_at"]

        values = [
            row["transaction_id"],
            row["transaction_reference"],
            transaction_date.strftime("%Y-%m-%d %H:%M:%S")
            if transaction_date else "",
            row["beneficiary_name"],
            row["payee_identifier"],
            row["bank_name"],
            row["masked_account_number"],
            row["transaction_type"],
            row["payment_mode"],
            row["transaction_direction"],
            f'{row["amount"]:.2f}',
            row["currency"],
            row["transaction_status"],
            row["authorization_status"],
            row["purpose"],
            completed_at.strftime("%Y-%m-%d %H:%M:%S")
            if completed_at else ""
        ]

        writer.writerow([
            safe_csv_value(value) for value in values
        ])

    return output.getvalue().encode("utf-8-sig")

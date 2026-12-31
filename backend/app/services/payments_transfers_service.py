from fastapi import HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session


def get_bank_accounts(db: Session, user_id: int):
    query = text("""
        SELECT
            ba.bank_account_id AS account_id,
            b.bank_name,
            b.bank_code,
            br.branch_name,
            br.ifsc_code,
            ba.account_type,
            CONCAT('**** ', ba.account_last_four_digits)
                AS masked_account_number,
            ba.upi_id,
            ba.daily_transfer_limit,
            ba.is_primary_account AS is_primary,
            ba.verified_at IS NOT NULL AS is_verified
        FROM public.bank_accounts ba
        JOIN public.bank_branches br
            ON ba.branch_id = br.branch_id
        JOIN public.banks b
            ON br.bank_id = b.bank_id
        WHERE ba.user_id = :user_id
          AND ba.removed_at IS NULL
          AND ba.account_status = 'ACTIVE'
          AND b.is_active = TRUE
          AND br.is_active = TRUE
        ORDER BY
            ba.is_primary_account DESC,
            ba.bank_account_id
    """)

    rows = db.execute(
        query,
        {"user_id": user_id}
    ).mappings().all()

    return [dict(row) for row in rows]


def get_bank_balance(db: Session, user_id: int, account_id: int):
    query = text("""
        SELECT
            ba.bank_account_id AS account_id,
            b.bank_name,
            CONCAT('**** ', ba.account_last_four_digits)
                AS masked_account_number,
            ba.available_balance,
            ba.verified_at
        FROM public.bank_accounts ba
        JOIN public.bank_branches br
            ON ba.branch_id = br.branch_id
        JOIN public.banks b
            ON br.bank_id = b.bank_id
        WHERE ba.bank_account_id = :account_id
          AND ba.user_id = :user_id
          AND ba.removed_at IS NULL
          AND ba.account_status = 'ACTIVE'
          AND b.is_active = TRUE
          AND br.is_active = TRUE
    """)

    account = db.execute(
        query,
        {
            "account_id": account_id,
            "user_id": user_id
        }
    ).mappings().first()

    if account is None:
        raise HTTPException(
            status_code=404,
            detail="Bank account not found"
        )

    if account["verified_at"] is None:
        raise HTTPException(
            status_code=403,
            detail="Bank account is not verified"
        )

    if account["available_balance"] is None:
        raise HTTPException(
            status_code=503,
            detail="Balance currently unavailable"
        )

    return {
        "account_id": account["account_id"],
        "bank_name": account["bank_name"],
        "masked_account_number": account["masked_account_number"],
        "available_balance": account["available_balance"],
        "currency": "INR"
    }


def get_recent_beneficiaries(db: Session, user_id: int):
    from app.services.home_services import _link

    customer_id = _link(db, user_id, required=False)

    if customer_id is None:
        return []

    query = text("""
        SELECT
            b.beneficiary_id,
            b.beneficiary_name,
            b.upi_id,
            b.mobile_number,
            b.bank_name,
            b.account_number_last4,
            b.ifsc_code,
            b.beneficiary_type,
            b.is_favorite
        FROM public.beneficiaries b
        JOIN public.customers c
            ON c.customer_id = b.customer_id
        LEFT JOIN (
            SELECT
                beneficiary_id,
                MAX(transaction_date) AS last_used
            FROM public.payment_transactions
            WHERE customer_id = :customer_id
              AND transaction_direction = 'DEBIT'
            GROUP BY beneficiary_id
        ) recent
            ON recent.beneficiary_id = b.beneficiary_id
        WHERE b.customer_id = :customer_id
          AND b.beneficiary_status = 'ACTIVE'
          AND c.customer_status = 'ACTIVE'
        ORDER BY
            recent.last_used DESC NULLS LAST,
            b.created_at DESC,
            b.beneficiary_id DESC
        LIMIT 5
    """)

    rows = db.execute(
        query,
        {"customer_id": customer_id}
    ).mappings().all()

    return [dict(row) for row in rows]


def verify_payee(db: Session, user_id: int, identifier: str):
    import re
    from app.services.home_services import _link

    value = identifier.strip().lower()

    valid_upi = re.fullmatch(
        r"[a-z0-9._-]{2,}@[a-z0-9.-]{2,}",
        value
    )

    valid_mobile = re.fullmatch(
        r"[6-9][0-9]{9}",
        value
    )

    if not valid_upi and not valid_mobile:
        raise HTTPException(
            status_code=422,
            detail="Enter a valid UPI ID or mobile number"
        )

    customer_id = _link(db, user_id, required=False)

    if customer_id is None:
        raise HTTPException(
            status_code=404,
            detail="Payee not found"
        )

    query = text("""
        SELECT
            b.beneficiary_id,
            b.beneficiary_name,
            b.upi_id,
            b.mobile_number,
            b.beneficiary_type
        FROM public.beneficiaries b
        JOIN public.customers c
            ON c.customer_id = b.customer_id
        WHERE b.customer_id = :customer_id
          AND b.beneficiary_status = 'ACTIVE'
          AND c.customer_status = 'ACTIVE'
          AND (
              LOWER(b.upi_id) = :identifier
              OR b.mobile_number = :identifier
          )
        LIMIT 2
    """)

    rows = db.execute(
        query,
        {
            "customer_id": customer_id,
            "identifier": value
        }
    ).mappings().all()

    if not rows:
        raise HTTPException(
            status_code=404,
            detail="Payee not found"
        )

    if len(rows) > 1:
        raise HTTPException(
            status_code=409,
            detail="Multiple matching beneficiaries"
        )

    return {
        **dict(rows[0]),
        "verification_source": "SAVED_BENEFICIARY",
        "provider_verified": False
    }


def preview_transfer(db: Session, user_id: int, data):
    from decimal import Decimal
    from app.services.home_services import _link

    customer_id = _link(db, user_id, required=False)

    if customer_id is None:
        raise HTTPException(
            status_code=404,
            detail="Customer mapping not found"
        )

    account = get_bank_balance(
        db,
        user_id,
        data.account_id
    )

    payee = verify_payee(
        db,
        user_id,
        data.identifier
    )

    if not payee["upi_id"]:
        raise HTTPException(
            status_code=422,
            detail="Saved payee has no UPI ID"
        )

    query = text("""
        SELECT daily_transfer_limit, upi_id
        FROM public.bank_accounts
        WHERE bank_account_id = :account_id
          AND user_id = :user_id
          AND customer_id = :customer_id
          AND account_status = 'ACTIVE'
          AND verified_at IS NOT NULL
          AND removed_at IS NULL
    """)

    source = db.execute(
        query,
        {
            "account_id": data.account_id,
            "user_id": user_id,
            "customer_id": customer_id
        }
    ).mappings().first()

    if source is None:
        raise HTTPException(
            status_code=404,
            detail="Linked bank account not found"
        )

    if (
        source["upi_id"]
        and source["upi_id"].lower() == payee["upi_id"].lower()
    ):
        raise HTTPException(
            status_code=400,
            detail="Cannot transfer to the same UPI ID"
        )

    amount = data.amount
    balance = account["available_balance"]
    daily_limit = source["daily_transfer_limit"]

    fee = Decimal("0.00")
    total = amount + fee

    if daily_limit is None:
        raise HTTPException(
            status_code=503,
            detail="Transfer limit unavailable"
        )

    if total > balance:
        raise HTTPException(
            status_code=400,
            detail="Insufficient bank balance"
        )

    if amount > daily_limit:
        raise HTTPException(
            status_code=400,
            detail="Transfer exceeds daily limit"
        )

    return {
        "account_id": data.account_id,
        "bank_name": account["bank_name"],
        "masked_account_number": account["masked_account_number"],
        "beneficiary_id": payee["beneficiary_id"],
        "beneficiary_name": payee["beneficiary_name"],
        "upi_id": payee["upi_id"],
        "available_balance": balance,
        "transfer_amount": amount,
        "convenience_fee": fee,
        "total_payable": total,
        "estimated_remaining_balance": balance - total,
        "daily_transfer_limit": daily_limit,
        "remarks": data.remarks,
        "payment_mode": "UPI",
        "currency": "INR",
        "provider_verified": False,
        "status": "PREVIEW_ONLY"
    }


def initiate_transfer(db: Session, user_id: int, data):

    from app.services.home_services import _link

    url = db.get_bind().url

    if (
        url.database != "banking_profile_api_test"
        or url.host not in ("localhost", "127.0.0.1", "::1")
    ):
        raise HTTPException(
            status_code=403,
            detail="Demo transfers are disabled outside local testing"
        )

    customer_id = _link(db, user_id, required=False)

    if customer_id is None:
        raise HTTPException(
            status_code=404,
            detail="Customer mapping not found"
        )

    reference = f"DEMO-{user_id}-{data.request_id.hex}"

    params = {
        "reference": reference,
        "customer_id": customer_id,
        "account_id": data.account_id,
        "amount": data.amount,
        "purpose": data.remarks or "",
        "identifier": data.identifier.strip().lower()
    }

    lookup = text("""
        SELECT
            t.transaction_id,
            t.transaction_reference,
            t.source_bank_account_id,
            t.payee_name AS beneficiary_name,
            t.payee_identifier,
            t.amount,
            t.currency,
            t.payment_mode,
            t.transaction_status,
            t.purpose,
            t.merchant_reference,
            a.authorization_status
        FROM public.payment_transactions t
        JOIN public.payment_authorizations a
            ON a.transaction_id = t.transaction_id
        WHERE t.transaction_reference = :reference
          AND t.customer_id = :customer_id
    """)

    def existing_response(row):

        if (
            row["source_bank_account_id"] != data.account_id
            or row["amount"] != data.amount
            or (row["purpose"] or "") != params["purpose"]
            or row["merchant_reference"] != params["identifier"]
        ):
            raise HTTPException(
                status_code=409,
                detail="Request ID already used for different payment details"
            )

        return {
            **dict(row),
            "duplicate_request": True
        }

    try:

        existing = db.execute(
            lookup, params
        ).mappings().first()

        if existing:
            return existing_response(existing)

        preview = preview_transfer(db, user_id, data)

        gateway_id = db.execute(text("""
            SELECT g.gateway_id
            FROM public.payment_gateways g
            JOIN public.payment_rails r
                ON r.rail_id = g.rail_id
            WHERE g.gateway_code = 'DEMO_UPI_GATEWAY'
              AND g.gateway_status = 'ACTIVE'
              AND r.rail_code = 'DEMO_UPI'
              AND r.status = 'ACTIVE'
        """)).scalar_one_or_none()

        if gateway_id is None:
            raise HTTPException(
                status_code=503,
                detail="Demo payment gateway unavailable"
            )

        params.update({
            "gateway_id": gateway_id,
            "beneficiary_id": preview["beneficiary_id"],
            "payee_name": preview["beneficiary_name"],
            "payee_identifier": preview["upi_id"]
        })

        transaction_id = db.execute(text("""
            INSERT INTO public.payment_transactions
            (
                gateway_id,
                transaction_reference,
                customer_id,
                source_bank_account_id,
                beneficiary_id,
                transaction_type,
                payment_mode,
                transaction_direction,
                payee_name,
                payee_identifier,
                purpose,
                transaction_date,
                merchant_reference,
                amount,
                currency,
                transaction_status,
                payment_method
            )
            VALUES
            (
                :gateway_id,
                :reference,
                :customer_id,
                :account_id,
                :beneficiary_id,
                'TRANSFER',
                'UPI',
                'DEBIT',
                :payee_name,
                :payee_identifier,
                :purpose,
                CURRENT_TIMESTAMP,
                :identifier,
                :amount,
                'INR',
                'PENDING',
                'UPI'
            )
            ON CONFLICT (transaction_reference)
            DO NOTHING
            RETURNING transaction_id
        """), params).scalar_one_or_none()

        if transaction_id is None:

            existing = db.execute(
                lookup, params
            ).mappings().first()

            if existing is None:
                raise HTTPException(
                    status_code=409,
                    detail="Transaction reference conflict"
                )

            return existing_response(existing)

        db.execute(text("""
            INSERT INTO public.payment_authorizations
            (
                transaction_id,
                authorization_method,
                authorization_status
            )
            VALUES
            (
                :transaction_id,
                'DEMO_APPROVAL',
                'PENDING'
            )
        """), {
            "transaction_id": transaction_id
        })

        response = {
            "transaction_id": transaction_id,
            "transaction_reference": reference,
            "beneficiary_name": preview["beneficiary_name"],
            "payee_identifier": preview["upi_id"],
            "amount": data.amount,
            "currency": "INR",
            "payment_mode": "UPI",
            "transaction_status": "PENDING",
            "authorization_status": "PENDING",
            "duplicate_request": False
        }

        db.commit()

        return response

    except Exception:
        db.rollback()
        raise


def authorize_payment(db: Session, user_id: int,
                      transaction_id: int, data):

    from app.services.home_services import _link

    url = db.get_bind().url

    if (
        url.database != "banking_profile_api_test"
        or url.host not in ("localhost", "127.0.0.1", "::1")
    ):
        raise HTTPException(
            status_code=403,
            detail="Local demo authorization only"
        )

    if db.execute(
        text("SELECT current_database()")
    ).scalar_one() != "banking_profile_api_test":
        raise HTTPException(403, "Unexpected database")

    customer_id = _link(db, user_id, required=False)

    if customer_id is None:
        raise HTTPException(404, "Transaction not found")

    try:

        row = db.execute(text("""
            SELECT
                t.transaction_id,
                t.transaction_reference,
                t.payee_name,
                t.amount,
                t.currency,
                t.transaction_status,
                t.source_bank_account_id,
                a.authorization_status,
                b.available_balance,
                b.daily_transfer_limit
            FROM public.payment_transactions t
            JOIN public.payment_authorizations a
                ON a.transaction_id = t.transaction_id
            JOIN public.bank_accounts b
                ON b.bank_account_id = t.source_bank_account_id
            JOIN public.payment_gateways g
                ON g.gateway_id = t.gateway_id
            JOIN public.payment_rails r
                ON r.rail_id = g.rail_id
            JOIN public.beneficiaries p
                ON p.beneficiary_id = t.beneficiary_id
            JOIN public.customers c
                ON c.customer_id = t.customer_id
            WHERE t.transaction_id = :tid
              AND t.customer_id = :cid
              AND b.user_id = :uid
              AND b.customer_id = :cid
              AND b.account_status = 'ACTIVE'
              AND b.removed_at IS NULL
              AND b.verified_at IS NOT NULL
              AND b.payment_provider_name = 'DEMO_PROVIDER'
              AND p.customer_id = :cid
              AND p.beneficiary_status = 'ACTIVE'
              AND LOWER(p.upi_id) = LOWER(t.payee_identifier)
              AND c.customer_status = 'ACTIVE'
              AND g.gateway_code = 'DEMO_UPI_GATEWAY'
              AND g.gateway_status = 'ACTIVE'
              AND r.rail_code = 'DEMO_UPI'
              AND r.status = 'ACTIVE'
              AND a.authorization_method = 'DEMO_APPROVAL'
              AND t.payment_mode = 'UPI'
              AND t.transaction_type = 'TRANSFER'
              AND t.transaction_direction = 'DEBIT'
              AND t.currency = 'INR'
              AND t.amount > 0
            FOR UPDATE OF t, a, b
        """), {
            "tid": transaction_id,
            "cid": customer_id,
            "uid": user_id
        }).mappings().first()

        if row is None:
            raise HTTPException(
                404, "Eligible demo transaction not found"
            )

        if (
            row["transaction_reference"]
            != data.transaction_reference
            or row["amount"] != data.expected_amount
            or not row["transaction_reference"].startswith(
                f"DEMO-{user_id}-"
            )
        ):
            raise HTTPException(
                409, "Payment details do not match"
            )

        if row["available_balance"] is None:
            raise HTTPException(503, "Balance unavailable")

        def response(balance, repeated):
            return {
                "transaction_id": transaction_id,
                "transaction_reference":
                    row["transaction_reference"],
                "beneficiary_name": row["payee_name"],
                "amount": row["amount"],
                "currency": "INR",
                "transaction_status": "SUCCESS",
                "authorization_status": "APPROVED",
                "available_balance": balance,
                "already_processed": repeated,
                "message": (
                    "Demo payment already processed"
                    if repeated
                    else "Demo payment successful"
                )
            }

        if (
            row["transaction_status"] == "SUCCESS"
            and row["authorization_status"] == "APPROVED"
        ):
            result = response(row["available_balance"], True)
            db.commit()
            return result

        if (
            row["transaction_status"] != "PENDING"
            or row["authorization_status"] != "PENDING"
        ):
            raise HTTPException(
                409, "Transaction is not pending"
            )

        if row["available_balance"] < row["amount"]:
            raise HTTPException(
                400, "Insufficient bank balance"
            )

        spent = db.execute(text("""
            SELECT COALESCE(SUM(amount), 0)
            FROM public.payment_transactions
            WHERE source_bank_account_id = :aid
              AND transaction_direction = 'DEBIT'
              AND transaction_status = 'SUCCESS'
              AND completed_at >= date_trunc(
                  'day',
                  CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata'
              )
              AND completed_at < date_trunc(
                  'day',
                  CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata'
              ) + INTERVAL '1 day'
        """), {
            "aid": row["source_bank_account_id"]
        }).scalar_one()

        if (
            row["daily_transfer_limit"] is None
            or spent + row["amount"]
            > row["daily_transfer_limit"]
        ):
            raise HTTPException(
                400, "Daily transfer limit exceeded or unavailable"
            )

        balance = db.execute(text("""
            UPDATE public.bank_accounts
            SET available_balance = available_balance - :amount
            WHERE bank_account_id = :aid
              AND user_id = :uid
              AND customer_id = :cid
              AND available_balance >= :amount
            RETURNING available_balance
        """), {
            "amount": row["amount"],
            "aid": row["source_bank_account_id"],
            "uid": user_id,
            "cid": customer_id
        }).scalar_one_or_none()

        if balance is None:
            raise HTTPException(
                409, "Balance update failed"
            )

        updated = db.execute(text("""
            UPDATE public.payment_authorizations
            SET authorization_status = 'APPROVED',
                authorized_at =
                    CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata'
            WHERE transaction_id = :tid
              AND authorization_status = 'PENDING'
        """), {"tid": transaction_id})

        if updated.rowcount != 1:
            raise HTTPException(
                409, "Authorization update failed"
            )

        updated = db.execute(text("""
            UPDATE public.payment_transactions
            SET transaction_status = 'SUCCESS',
                completed_at =
                    CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata'
            WHERE transaction_id = :tid
              AND transaction_status = 'PENDING'
        """), {"tid": transaction_id})

        if updated.rowcount != 1:
            raise HTTPException(
                409, "Transaction update failed"
            )

        result = response(balance, False)

        db.commit()

        return result

    except Exception:
        db.rollback()
        raise


def cancel_payment(
    db: Session,
    user_id: int,
    transaction_id: int,
    data
):
    from app.services.home_services import _link

    url = db.get_bind().url

    if (
        url.database != "banking_profile_api_test"
        or url.host not in ("localhost", "127.0.0.1", "::1")
    ):
        raise HTTPException(
            403, "Local demo cancellation only"
        )

    if db.execute(
        text("SELECT current_database()")
    ).scalar_one() != "banking_profile_api_test":
        raise HTTPException(403, "Unexpected database")

    customer_id = _link(db, user_id, required=False)

    if customer_id is None:
        raise HTTPException(404, "Transaction not found")

    try:

        row = db.execute(text("""
            SELECT
                t.transaction_id,
                t.transaction_reference,
                t.payee_name,
                t.payment_mode,
                t.amount,
                t.currency,
                t.transaction_status,
                a.authorization_status
            FROM public.payment_transactions t
            JOIN public.payment_authorizations a
                ON a.transaction_id = t.transaction_id
            JOIN public.bank_accounts b
                ON b.bank_account_id = t.source_bank_account_id
            JOIN public.payment_gateways g
                ON g.gateway_id = t.gateway_id
            WHERE t.transaction_id = :tid
              AND t.customer_id = :cid
              AND b.customer_id = :cid
              AND b.user_id = :uid
              AND t.payment_mode IN ('UPI', 'IMPS', 'NEFT')
              AND t.transaction_type = 'TRANSFER'
              AND t.transaction_direction = 'DEBIT'
              AND g.gateway_code = ('DEMO_' || t.payment_mode || '_GATEWAY')
              AND (
                  t.payment_mode = 'UPI'
                  OR (
                      g.provider_name = 'DEMO_PROVIDER'
                      AND g.endpoint_url IS NULL
                      AND t.payment_method = t.payment_mode
                      AND t.source_wallet_id IS NULL
                      AND t.currency = 'INR'
                      AND EXISTS (
                          SELECT 1 FROM public.payment_rails r
                          WHERE r.rail_id = g.rail_id
                            AND r.rail_code = ('DEMO_' || t.payment_mode)
                      )
                  )
              )
              AND a.authorization_method = 'DEMO_APPROVAL'
              AND b.payment_provider_name = 'DEMO_PROVIDER'
            FOR UPDATE OF t, a
        """), {
            "tid": transaction_id,
            "cid": customer_id,
            "uid": user_id
        }).mappings().first()

        if row is None:
            raise HTTPException(
                404, "Transaction not found"
            )

        if (
            row["transaction_reference"]
            != data.transaction_reference
            or not row["transaction_reference"].startswith(
                f"DEMO-{user_id}-" if row["payment_mode"] == "UPI"
                else f"BANK-{user_id}-"
            )
        ):
            raise HTTPException(
                409, "Transaction reference mismatch"
            )

        def response(repeated):
            return {
                "transaction_id": transaction_id,
                "transaction_reference":
                    row["transaction_reference"],
                "beneficiary_name": row["payee_name"],
                "amount": row["amount"],
                "currency": row["currency"],
                "transaction_status": "CANCELLED",
                "authorization_status": "CANCELLED",
                "already_cancelled": repeated,
                "message": (
                    "Payment already cancelled"
                    if repeated
                    else "Payment cancelled successfully"
                )
            }

        if (
            row["transaction_status"] == "CANCELLED"
            and row["authorization_status"] == "CANCELLED"
        ):
            result = response(True)
            db.commit()
            return result

        if (
            row["transaction_status"] != "PENDING"
            or row["authorization_status"] != "PENDING"
        ):
            raise HTTPException(
                409,
                "Only pending payments can be cancelled"
            )

        updated = db.execute(text("""
            UPDATE public.payment_authorizations
            SET authorization_status = 'CANCELLED'
            WHERE transaction_id = :tid
              AND authorization_status = 'PENDING'
        """), {"tid": transaction_id})

        if updated.rowcount != 1:
            raise HTTPException(
                409, "Authorization cancellation failed"
            )

        updated = db.execute(text("""
            UPDATE public.payment_transactions
            SET transaction_status = 'CANCELLED',
                completed_at =
                    CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata'
            WHERE transaction_id = :tid
              AND customer_id = :cid
              AND transaction_status = 'PENDING'
        """), {
            "tid": transaction_id,
            "cid": customer_id
        })

        if updated.rowcount != 1:
            raise HTTPException(
                409, "Transaction cancellation failed"
            )

        result = response(False)

        db.commit()

        return result

    except Exception:
        db.rollback()
        raise


def get_transaction_status(
    db: Session,
    user_id: int,
    transaction_id: int
):
    from app.services.home_services import _link

    customer_id = _link(db, user_id, required=False)

    if customer_id is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    query = text("""
        SELECT
            t.transaction_id,
            t.transaction_reference,
            t.payee_name AS beneficiary_name,
            t.payee_identifier,
            bank.bank_name,
            CONCAT(
                '**** ',
                b.account_last_four_digits
            ) AS masked_account_number,
            t.amount,
            t.currency,
            t.payment_mode,
            t.transaction_type,
            t.transaction_status,
            a.authorization_status,
            t.purpose,
            t.initiated_at,
            t.completed_at
        FROM public.payment_transactions t
        JOIN public.bank_accounts b
            ON b.bank_account_id = t.source_bank_account_id
        JOIN public.bank_branches br
            ON br.branch_id = b.branch_id
        JOIN public.banks bank
            ON bank.bank_id = br.bank_id
        LEFT JOIN public.payment_authorizations a
            ON a.transaction_id = t.transaction_id
        WHERE t.transaction_id = :transaction_id
          AND t.customer_id = :customer_id
          AND b.customer_id = :customer_id
          AND b.user_id = :user_id
          AND t.transaction_type = 'TRANSFER'
    """)

    record = db.execute(
        query,
        {
            "transaction_id": transaction_id,
            "customer_id": customer_id,
            "user_id": user_id
        }
    ).mappings().first()

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Transaction not found"
        )

    return dict(record)


def get_transaction_history(
    db: Session,
    user_id: int,
    page: int = 1,
    page_size: int = 5,
    search: str | None = None,
    status: str | None = None,
    transaction_type: str | None = None,
    start_date=None,
    end_date=None,
    sort: str = "date_desc"
):
    from app.services.home_services import _link

    if start_date and end_date and start_date > end_date:
        raise HTTPException(
            422, "Start date must be before or equal to end date"
        )

    customer_id = _link(db, user_id, required=False)

    if customer_id is None:
        return {
            "total_records": 0,
            "page": page,
            "page_size": page_size,
            "total_pages": 0,
            "transactions": []
        }

    conditions = [
        "t.customer_id = :customer_id",
        """(
            t.source_bank_account_id IS NULL
            OR (
                b.user_id = :user_id
                AND b.customer_id = :customer_id
            )
        )"""
    ]

    params = {
        "customer_id": customer_id,
        "user_id": user_id
    }

    if search and search.strip():

        conditions.append("""
            (
                t.payee_name ILIKE :search
                OR t.payee_identifier ILIKE :search
                OR t.transaction_reference ILIKE :search
                OR t.purpose ILIKE :search
                OR t.rrn ILIKE :search
                OR bank.bank_name ILIKE :search
                OR CAST(t.amount AS TEXT) ILIKE :search
            )
        """)

        params["search"] = "%" + search.strip() + "%"

    if status and status.upper() != "ALL":
        conditions.append(
            "t.transaction_status = :status"
        )
        params["status"] = status.strip().upper()

    if transaction_type and transaction_type.upper() != "ALL":
        conditions.append(
            "t.transaction_type = :transaction_type"
        )
        params["transaction_type"] = transaction_type.strip().upper()

    if start_date:
        conditions.append(
            "COALESCE(t.transaction_date, t.initiated_at) >= :start_date"
        )
        params["start_date"] = start_date

    if end_date:
        conditions.append(
            """COALESCE(t.transaction_date, t.initiated_at)
               < CAST(:end_date AS DATE) + INTERVAL '1 day'"""
        )
        params["end_date"] = end_date

    sorting = {
        "date_desc":
            "COALESCE(t.transaction_date, t.initiated_at) DESC",
        "date_asc":
            "COALESCE(t.transaction_date, t.initiated_at) ASC",
        "amount_desc": "t.amount DESC",
        "amount_asc": "t.amount ASC"
    }

    if sort not in sorting:
        raise HTTPException(422, "Invalid sorting option")

    order_by = sorting[sort]

    where_clause = " AND ".join(conditions)

    base_query = """
        FROM public.payment_transactions t
        LEFT JOIN public.payment_authorizations a
            ON a.transaction_id = t.transaction_id
        LEFT JOIN public.bank_accounts b
            ON b.bank_account_id = t.source_bank_account_id
        LEFT JOIN public.bank_branches br
            ON br.branch_id = b.branch_id
        LEFT JOIN public.banks bank
            ON bank.bank_id = br.bank_id
    """

    count_query = text(
        "SELECT COUNT(*) "
        + base_query
        + " WHERE "
        + where_clause
    )

    total = db.execute(
        count_query, params
    ).scalar_one()

    query = text("""
        SELECT
            t.transaction_id,
            t.transaction_reference,
            t.payee_name AS beneficiary_name,
            t.payee_identifier,
            t.amount,
            t.currency,
            t.payment_mode,
            t.transaction_type,
            t.transaction_direction,
            t.transaction_status,
            a.authorization_status,
            t.purpose,
            COALESCE(
                t.transaction_date,
                t.initiated_at
            ) AS transaction_date,
            t.completed_at,
            bank.bank_name,
            CASE
                WHEN b.account_last_four_digits IS NOT NULL
                THEN CONCAT('**** ', b.account_last_four_digits)
                ELSE NULL
            END AS masked_account_number
    """ + base_query
        + " WHERE " + where_clause
        + " ORDER BY " + order_by
        + " NULLS LAST, t.transaction_id DESC"
        + " LIMIT :page_size OFFSET :offset"
    )

    params["page_size"] = page_size
    params["offset"] = (page - 1) * page_size

    rows = db.execute(
        query, params
    ).mappings().all()

    return {
        "total_records": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size,
        "transactions": [dict(row) for row in rows]
    }


def _base_monthly_payment_summary(
    db: Session,
    user_id: int,
    month: str | None = None
):
    from datetime import datetime
    from decimal import Decimal
    from app.services.home_services import _link

    if month is None:
        month = db.execute(text("""
            SELECT TO_CHAR(
                CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata',
                'YYYY-MM'
            )
        """)).scalar_one()

    try:
        start_date = datetime.strptime(
            month, "%Y-%m"
        ).date()

        if start_date.strftime("%Y-%m") != month:
            raise ValueError()

        if start_date.month == 12:
            end_date = start_date.replace(
                year=start_date.year + 1,
                month=1
            )
        else:
            end_date = start_date.replace(
                month=start_date.month + 1
            )

    except (ValueError, OverflowError):
        raise HTTPException(
            422,
            "Invalid month. Use YYYY-MM format"
        )

    customer_id = _link(db, user_id, required=False)

    if customer_id is None:
        return {
            "month": month,
            "currency": "INR",
            "total_spent": Decimal("0.00"),
            "total_received": Decimal("0.00"),
            "cashback_earned": Decimal("0.00"),
            "successful_transactions": 0,
            "cancelled_transactions": 0,
            "pending_transactions": 0
        }

    query = text("""
        SELECT
            COALESCE(
                SUM(t.amount) FILTER (
                    WHERE t.transaction_status = 'SUCCESS'
                    AND t.transaction_direction = 'DEBIT'
                    AND t.transaction_type IS DISTINCT FROM 'WALLET_TOPUP'
                    AND t.transaction_type IS DISTINCT FROM 'WALLET_TO_BANK'
                ), 0.00
            ) AS total_spent,

            COALESCE(
                SUM(t.amount) FILTER (
                    WHERE t.transaction_status = 'SUCCESS'
                    AND t.transaction_direction = 'CREDIT'
                    AND COALESCE(t.transaction_type, '')
                        NOT IN ('CASHBACK', 'REWARD')
                ), 0.00
            ) AS total_received,

            COALESCE(
                SUM(t.amount) FILTER (
                    WHERE t.transaction_status = 'SUCCESS'
                    AND t.transaction_direction = 'CREDIT'
                    AND t.transaction_type IN (
                        'CASHBACK', 'REWARD'
                    )
                ), 0.00
            ) AS cashback_earned,

            COUNT(*) FILTER (
                WHERE t.transaction_status = 'SUCCESS'
            ) AS successful_transactions,

            COUNT(*) FILTER (
                WHERE t.transaction_status = 'CANCELLED'
            ) AS cancelled_transactions,

            COUNT(*) FILTER (
                WHERE t.transaction_status = 'PENDING'
            ) AS pending_transactions

        FROM public.payment_transactions t

        LEFT JOIN public.bank_accounts b
            ON b.bank_account_id = t.source_bank_account_id

        WHERE t.customer_id = :customer_id
          AND t.currency = 'INR'

          AND (
              t.source_bank_account_id IS NULL
              OR (
                  b.user_id = :user_id
                  AND b.customer_id = :customer_id
              )
          )

          AND COALESCE(
              t.completed_at,
              t.transaction_date,
              t.initiated_at
          ) >= :start_date

          AND COALESCE(
              t.completed_at,
              t.transaction_date,
              t.initiated_at
          ) < :end_date
    """)

    record = db.execute(
        query,
        {
            "customer_id": customer_id,
            "user_id": user_id,
            "start_date": start_date,
            "end_date": end_date
        }
    ).mappings().one()

    return {
        "month": month,
        "currency": "INR",
        **dict(record)
    }


def get_monthly_payment_summary(db, user_id, *args, **kwargs):
    from app.services.demo_utility_service import add_utility_rewards
    summary = _base_monthly_payment_summary(db, user_id, *args, **kwargs)
    return add_utility_rewards(db, user_id, summary)



def get_consolidated_balance(db, user_id):
    from decimal import Decimal
    from fastapi import HTTPException
    from sqlalchemy import text
    from app.services.home_services import _link

    customer_id = _link(db, user_id, required=False)

    if not customer_id:
        raise HTTPException(
            status_code=404,
            detail="Customer mapping not found"
        )

    rows = db.execute(text("""
        SELECT
            ba.bank_account_id,
            b.bank_name,
            ba.account_last_four_digits,
            ba.available_balance,
            wa.wallet_balance
        FROM public.bank_accounts ba

        JOIN public.bank_branches br
            ON br.branch_id = ba.branch_id

        JOIN public.banks b
            ON b.bank_id = br.bank_id

        LEFT JOIN public.wallet_accounts wa
            ON wa.customer_id = ba.customer_id
            AND wa.wallet_status = 'ACTIVE'

        WHERE ba.user_id = :user_id
          AND ba.customer_id = :customer_id
          AND ba.account_status = 'ACTIVE'
          AND ba.is_primary_account IS TRUE
          AND ba.verified_at IS NOT NULL
        LIMIT 2
    """), {
        "user_id": user_id,
        "customer_id": customer_id
    }).mappings().all()

    if not rows:
        raise HTTPException(
            status_code=404,
            detail="Verified primary account not found"
        )

    if len(rows) > 1:
        raise HTTPException(
            status_code=409,
            detail="Multiple primary accounts found"
        )

    row = rows[0]

    if row["available_balance"] is None:
        raise HTTPException(
            status_code=409,
            detail="Bank balance unavailable"
        )

    bank_balance = row["available_balance"]
    wallet_balance = row["wallet_balance"] or Decimal("0.00")

    return {
        "primary_account_id": row["bank_account_id"],
        "bank_name": row["bank_name"],
        "masked_account_number":
            "**** " + str(row["account_last_four_digits"]),
        "bank_balance": bank_balance,
        "wallet_balance": wallet_balance,
        "consolidated_balance": bank_balance + wallet_balance,
        "currency": "INR"
    }


def get_payment_wallet(db, user_id):
    from fastapi import HTTPException
    from sqlalchemy import text
    from app.services.home_services import _link

    customer_id = _link(db, user_id, required=False)

    if not customer_id:
        raise HTTPException(
            status_code=404,
            detail="Wallet not found"
        )

    wallet = db.execute(text("""
        SELECT
            wallet_id,
            wallet_balance,
            monthly_limit,
            auto_top_up_enabled,
            auto_top_up_amount,
            auto_top_up_threshold,
            wallet_status
        FROM public.wallet_accounts
        WHERE customer_id = :customer_id
          AND wallet_status = 'ACTIVE'
    """), {
        "customer_id": customer_id
    }).mappings().one_or_none()

    if not wallet:
        raise HTTPException(
            status_code=404,
            detail="Active wallet not found"
        )

    return {
        **dict(wallet),
        "currency": "INR"
    }


def apply_demo_topup(db, user_id, data):
    """Caller controls the transaction. Serialize limits on the bank and wallet rows."""
    from app.services.home_services import _link
    from fastapi import HTTPException
    from sqlalchemy import text

    url = db.get_bind().url
    if (url.database != "banking_profile_api_test"
            or url.host not in {"localhost", "127.0.0.1", "::1"}
            or db.scalar(text("SELECT current_database()")) != "banking_profile_api_test"):
        raise HTTPException(403, "Local demo only")
    cid = _link(db, user_id, required=False)
    if not cid:
        raise HTTPException(404, "Wallet not found")
    ref = f"TOPUP-{user_id}-{data.request_id.hex}"
    p = dict(uid=user_id, cid=cid, aid=data.account_id, amount=data.amount, ref=ref)

    def query(sql):
        return db.execute(text(sql), p)

    bank = query("""
        SELECT b.available_balance, b.daily_transfer_limit
        FROM public.bank_accounts b
        JOIN public.customers c ON c.customer_id=b.customer_id
        WHERE b.bank_account_id=:aid AND b.user_id=:uid AND b.customer_id=:cid
          AND b.account_status='ACTIVE' AND c.customer_status='ACTIVE'
          AND b.verified_at IS NOT NULL AND b.removed_at IS NULL
          AND b.payment_provider_name='DEMO_PROVIDER'
        FOR UPDATE OF b
    """).mappings().one_or_none()
    if not bank:
        raise HTTPException(404, "Demo bank account not found")
    wallet = query("""
        SELECT wallet_id, wallet_balance, monthly_limit FROM public.wallet_accounts
        WHERE customer_id=:cid AND wallet_status='ACTIVE' FOR UPDATE
    """).mappings().one_or_none()
    if not wallet:
        raise HTTPException(404, "Active wallet not found")
    p["wid"] = wallet["wallet_id"]
    p["target"] = f"wallet:{p['wid']}"
    prior = query("""
        SELECT t.transaction_id, t.amount, t.source_bank_account_id,
               t.payee_identifier, t.transaction_status, a.authorization_status
        FROM public.payment_transactions t
        JOIN public.payment_authorizations a USING(transaction_id)
        WHERE t.transaction_reference=:ref AND t.customer_id=:cid
          AND t.transaction_type='WALLET_TOPUP'
    """).mappings().one_or_none()
    # Balances in the response are current, even for retries.
    def result(tid, duplicate, b, w):
        return dict(transaction_id=tid, transaction_reference=ref,
                    transaction_status="SUCCESS", amount=data.amount, currency="INR",
                    bank_balance=b, wallet_balance=w, already_processed=duplicate)

    if prior:
        if (prior["amount"] != data.amount or prior["source_bank_account_id"] != data.account_id
                or prior["payee_identifier"] != p["target"]
                or prior["transaction_status"] != "SUCCESS"
                or prior["authorization_status"] != "APPROVED"):
            raise HTTPException(409, "Request ID already used for different details")
        return result(prior["transaction_id"], True, bank["available_balance"], wallet["wallet_balance"])

    if bank["available_balance"] is None or bank["available_balance"] < data.amount:
        raise HTTPException(400, "Insufficient bank balance")
    p["now"] = query("SELECT clock_timestamp() AT TIME ZONE 'Asia/Kolkata'").scalar_one()
    daily, monthly = query("""
        SELECT COALESCE(SUM(amount) FILTER (
                   WHERE source_bank_account_id=:aid AND transaction_direction='DEBIT'
                     AND completed_at >= date_trunc('day', CAST(:now AS timestamp))
                     AND completed_at < date_trunc('day', CAST(:now AS timestamp)) + interval '1 day'),0),
               COALESCE(SUM(amount) FILTER (
                   WHERE customer_id=:cid AND transaction_type='WALLET_TOPUP'),0)
        FROM public.payment_transactions
        WHERE transaction_status='SUCCESS'
          AND completed_at >= date_trunc('month', CAST(:now AS timestamp))
          AND completed_at < date_trunc('month', CAST(:now AS timestamp)) + interval '1 month'
          AND (source_bank_account_id=:aid OR customer_id=:cid)
    """).one()
    if bank["daily_transfer_limit"] is None or daily + data.amount > bank["daily_transfer_limit"]:
        raise HTTPException(400, "Daily bank limit exceeded or missing")
    if wallet["monthly_limit"] is None or monthly + data.amount > wallet["monthly_limit"]:
        raise HTTPException(400, "Monthly wallet top-up limit exceeded or missing")
    p["gid"] = query("""
        SELECT g.gateway_id FROM public.payment_gateways g
        JOIN public.payment_rails r ON r.rail_id=g.rail_id
        WHERE g.gateway_code='DEMO_UPI_GATEWAY' AND g.gateway_status='ACTIVE'
          AND r.rail_code='DEMO_UPI' AND r.status='ACTIVE'
    """).scalar_one_or_none()
    if p["gid"] is None:
        raise HTTPException(409, "Demo gateway unavailable")
    p["tid"] = query("""
        INSERT INTO public.payment_transactions
        (gateway_id,transaction_reference,customer_id,source_bank_account_id,
         transaction_type,payment_mode,transaction_direction,payee_name,payee_identifier,
         purpose,amount,currency,transaction_status,payment_method,
         transaction_date,initiated_at,completed_at)
        VALUES (:gid,:ref,:cid,:aid,'WALLET_TOPUP','UPI','DEBIT','Bharat Wallet',
                :target,'Demo wallet top-up',:amount,'INR','SUCCESS','UPI',:now,:now,:now)
        ON CONFLICT (transaction_reference) DO NOTHING RETURNING transaction_id
    """).scalar_one_or_none()
    if p["tid"] is None:
        raise HTTPException(409, "Request ID conflict")
    query("""
        INSERT INTO public.payment_authorizations
        (transaction_id,authorization_method,authorization_status,authorized_at,created_at)
        VALUES (:tid,'DEMO_APPROVAL','APPROVED',:now,:now)
    """)
    query("SELECT set_config('app.actor_user_id', CAST(:uid AS text), true)")
    b = query("""
        UPDATE public.bank_accounts SET available_balance=available_balance-:amount
        WHERE bank_account_id=:aid AND user_id=:uid AND customer_id=:cid
          AND available_balance>=:amount RETURNING available_balance
    """).scalar_one()
    w = query("""
        UPDATE public.wallet_accounts SET wallet_balance=wallet_balance+:amount
        WHERE wallet_id=:wid AND customer_id=:cid AND wallet_status='ACTIVE'
        RETURNING wallet_balance
    """).scalar_one()
    if b != bank["available_balance"] - data.amount or w != wallet["wallet_balance"] + data.amount:
        raise HTTPException(409, "Balance check failed")
    return result(p["tid"], False, b, w)


def apply_demo_wallet_to_bank(db, user_id, data):
    """Caller controls the transaction. Serialize limits on the bank and wallet rows."""
    from decimal import Decimal
    from app.services.home_services import _link
    from fastapi import HTTPException
    from sqlalchemy import text

    url = db.get_bind().url
    if (url.database != "banking_profile_api_test"
            or url.host not in {"localhost", "127.0.0.1", "::1"}
            or db.scalar(text("SELECT current_database()")) != "banking_profile_api_test"):
        raise HTTPException(403, "Local demo only")
    cid = _link(db, user_id, required=False)
    if not cid:
        raise HTTPException(404, "Wallet not found")
    ref = f"W2B-{user_id}-{data.request_id.hex}"
    p = dict(uid=user_id, cid=cid, aid=data.account_id, amount=data.amount, ref=ref)

    def query(sql):
        return db.execute(text(sql), p)

    bank = query("""
        SELECT b.available_balance, b.account_last_four_digits
        FROM public.bank_accounts b
        JOIN public.customers c ON c.customer_id=b.customer_id
        WHERE b.bank_account_id=:aid AND b.user_id=:uid AND b.customer_id=:cid
          AND b.account_status='ACTIVE' AND c.customer_status='ACTIVE'
          AND b.verified_at IS NOT NULL AND b.removed_at IS NULL
          AND b.payment_provider_name='DEMO_PROVIDER'
        FOR UPDATE OF b
    """).mappings().one_or_none()
    if not bank:
        raise HTTPException(404, "Demo bank account not found")
    wallet = query("""
        SELECT wallet_id, wallet_balance, monthly_limit FROM public.wallet_accounts
        WHERE customer_id=:cid AND wallet_status='ACTIVE' FOR UPDATE
    """).mappings().one_or_none()
    if not wallet:
        raise HTTPException(404, "Active wallet not found")
    p["wid"] = wallet["wallet_id"]
    p["label"] = "Own bank **** " + str(bank["account_last_four_digits"])
    p["target"] = f"bank:{data.account_id}"
    prior = query("""
        SELECT t.transaction_id, t.amount, t.source_wallet_id,
               t.payee_identifier, t.transaction_status, a.authorization_status
        FROM public.payment_transactions t
        JOIN public.payment_authorizations a USING(transaction_id)
        WHERE t.transaction_reference=:ref AND t.customer_id=:cid
          AND t.transaction_type='WALLET_TO_BANK'
    """).mappings().one_or_none()
    # Balances in the response are current, even for retries.
    def result(tid, duplicate, b, w):
        return dict(transaction_id=tid, transaction_reference=ref,
                    transaction_status="SUCCESS", amount=data.amount, currency="INR",
                    bank_balance=b, wallet_balance=w, already_processed=duplicate)

    if prior:
        if (prior["amount"] != data.amount or prior["source_wallet_id"] != p["wid"]
                or prior["payee_identifier"] != p["target"]
                or prior["transaction_status"] != "SUCCESS"
                or prior["authorization_status"] != "APPROVED"):
            raise HTTPException(409, "Request ID already used for different details")
        return result(prior["transaction_id"], True, bank["available_balance"], wallet["wallet_balance"])

    amount = data.amount
    if not wallet["wallet_balance"].is_finite() or wallet["wallet_balance"] < amount:
        raise HTTPException(400, "Insufficient wallet balance")
    if (bank["available_balance"] is None or not bank["available_balance"].is_finite()
            or bank["available_balance"] + amount > Decimal("9999999999999.99")):
        raise HTTPException(409, "Destination balance unavailable or too large")
    p["now"] = query("SELECT clock_timestamp() AT TIME ZONE 'Asia/Kolkata'").scalar_one()
    # Demo policy: cap successful wallet debits in the current IST month.
    monthly = query("""
        SELECT COALESCE(SUM(amount),0)
        FROM public.payment_transactions
        WHERE source_wallet_id=:wid AND transaction_status='SUCCESS'
          AND transaction_direction='DEBIT'
          AND completed_at >= date_trunc('month', CAST(:now AS timestamp))
          AND completed_at < date_trunc('month', CAST(:now AS timestamp)) + interval '1 month'
    """).scalar_one()
    limit = wallet["monthly_limit"]
    if limit is None or not limit.is_finite() or monthly + amount > limit:
        raise HTTPException(400, "Monthly wallet debit limit exceeded or missing")
    p["gid"] = query("""
        SELECT g.gateway_id FROM public.payment_gateways g
        JOIN public.payment_rails r ON r.rail_id=g.rail_id
        WHERE g.gateway_code='DEMO_UPI_GATEWAY' AND g.gateway_status='ACTIVE'
          AND r.rail_code='DEMO_UPI' AND r.status='ACTIVE'
    """).scalar_one_or_none()
    if p["gid"] is None:
        raise HTTPException(409, "Demo gateway unavailable")
    p["tid"] = query("""
        INSERT INTO public.payment_transactions
        (gateway_id,transaction_reference,customer_id,source_wallet_id,
         transaction_type,payment_mode,transaction_direction,payee_name,payee_identifier,
         purpose,amount,currency,transaction_status,payment_method,
         transaction_date,initiated_at,completed_at)
        VALUES (:gid,:ref,:cid,:wid,'WALLET_TO_BANK','UPI','DEBIT',:label,
                :target,'Demo wallet to own bank',:amount,'INR','SUCCESS','UPI',:now,:now,:now)
        ON CONFLICT (transaction_reference) DO NOTHING RETURNING transaction_id
    """).scalar_one_or_none()
    if p["tid"] is None:
        raise HTTPException(409, "Request ID conflict")
    query("""
        INSERT INTO public.payment_authorizations
        (transaction_id,authorization_method,authorization_status,authorized_at,created_at)
        VALUES (:tid,'DEMO_APPROVAL','APPROVED',:now,:now)
    """)
    query("SELECT set_config('app.actor_user_id', CAST(:uid AS text), true)")
    w = query("""
        UPDATE public.wallet_accounts SET wallet_balance=wallet_balance-:amount
        WHERE wallet_id=:wid AND customer_id=:cid AND wallet_status='ACTIVE'
          AND wallet_balance>=:amount RETURNING wallet_balance
    """).scalar_one()
    b = query("""
        UPDATE public.bank_accounts SET available_balance=available_balance+:amount
        WHERE bank_account_id=:aid AND user_id=:uid AND customer_id=:cid
        RETURNING available_balance
    """).scalar_one()
    if b != bank["available_balance"] + amount or w != wallet["wallet_balance"] - amount:
        raise HTTPException(409, "Balance check failed")
    return result(p["tid"], False, b, w)


def save_demo_auto_top_up(db, user_id, data):
    """Save preferences only. Omitted amounts retain their existing value."""
    from app.services.home_services import _link
    from fastapi import HTTPException
    from sqlalchemy import text

    cid = _link(db, user_id, required=False)
    if not cid:
        raise HTTPException(404, "Active wallet not found")
    wallet = db.execute(text("""
        SELECT wallet_id, auto_top_up_amount, monthly_limit
        FROM public.wallet_accounts
        WHERE customer_id=:cid AND wallet_status='ACTIVE'
        FOR UPDATE
    """), {"cid": cid}).mappings().one_or_none()
    if not wallet:
        raise HTTPException(404, "Active wallet not found")
    amount = data.auto_top_up_amount
    if amount is None:
        amount = wallet["auto_top_up_amount"]
    if data.auto_top_up_enabled or data.auto_top_up_amount is not None:
        if amount is None or not amount.is_finite() or amount <= 0:
            raise HTTPException(422, "Specify a positive refill amount")
        limit = wallet["monthly_limit"]
        if limit is not None and (not limit.is_finite() or amount > limit):
            raise HTTPException(422, "Refill exceeds the wallet monthly limit")
    db.execute(text("""
        UPDATE public.wallet_accounts
        SET auto_top_up_enabled=:enabled,
            auto_top_up_threshold=COALESCE(:threshold, auto_top_up_threshold),
            auto_top_up_amount=COALESCE(:amount, auto_top_up_amount)
        WHERE wallet_id=:wid AND customer_id=:cid AND wallet_status='ACTIVE'
        RETURNING wallet_id
    """), dict(enabled=data.auto_top_up_enabled, threshold=data.auto_top_up_threshold,
              amount=data.auto_top_up_amount, wid=wallet["wallet_id"], cid=cid)).scalar_one()
    return get_payment_wallet(db, user_id)



def lookup_demo_bank_account(db, user_id, data):
    """Only match synthetic examples, never infer ownership from the last four digits."""
    from fastapi import HTTPException
    from sqlalchemy import text
    from app.services.home_services import _link

    url = db.get_bind().url
    if (url.host not in {"localhost", "127.0.0.1", "::1"}
            or url.database != "banking_profile_api_test"
            or db.scalar(text("SELECT current_database()")) != "banking_profile_api_test"):
        raise HTTPException(403, "Local demo only")
    cid = _link(db, user_id, required=False)
    if not cid:
        raise HTTPException(404, "Demo customer unavailable")

    branch = db.execute(text("""
        SELECT b.bank_name, br.branch_name, br.ifsc_code
        FROM public.bank_branches br
        JOIN public.banks b ON b.bank_id = br.bank_id
        WHERE br.ifsc_code = :ifsc AND br.is_active AND b.is_active
          AND EXISTS (
              SELECT 1 FROM public.customers c
              WHERE c.customer_id = :cid AND c.customer_status = 'ACTIVE'
          )
    """), {"ifsc": data.ifsc_code, "cid": cid}).mappings().one_or_none()
    if not branch:
        raise HTTPException(404, "Active demo branch or customer not found")

    # Synthetic examples only. Never populate this mapping with real account numbers.
    fixtures = {
        ("HDFC0DEMO01", "123456789012"): "Amit Kumar",
    }
    name = fixtures.get((data.ifsc_code, data.account_number))
    if name is None:
        raise HTTPException(404, "No matching demo account for this IFSC")
    return dict(branch, account_holder_name=name,
                masked_account_number="**** " + data.account_number[-4:],
                verification_source="LOCAL_DEMO_FIXTURE", provider_verified=False)



def preview_demo_bank_transfer(db, user_id, data):
    """Read-only estimate. This neither reserves funds nor calls a payment rail."""
    from decimal import Decimal
    from fastapi import HTTPException
    from sqlalchemy import text
    from app.services.home_services import _link

    recipient = lookup_demo_bank_account(db, user_id, data)
    cid = _link(db, user_id, required=False)
    row = db.execute(text("""
        WITH bounds AS (
            SELECT date_trunc('day', CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata') AS start_at
        )
        SELECT bank.bank_name, b.account_last_four_digits, b.available_balance,
               b.daily_transfer_limit, dest.instant_payment_supported,
               COALESCE((
                   SELECT SUM(t.amount) FROM public.payment_transactions t
                   WHERE t.source_bank_account_id=b.bank_account_id
                     AND t.transaction_status='SUCCESS'
                     AND t.transaction_direction='DEBIT'
                     AND t.completed_at >= bounds.start_at
                     AND t.completed_at < bounds.start_at + interval '1 day'
               ), 0) AS spent
        FROM public.bank_accounts b
        JOIN public.bank_branches src ON src.branch_id=b.branch_id AND src.is_active
        JOIN public.banks bank ON bank.bank_id=src.bank_id AND bank.is_active
        JOIN public.bank_branches dest ON dest.ifsc_code=:ifsc AND dest.is_active
        CROSS JOIN bounds
        WHERE b.bank_account_id=:aid AND b.user_id=:uid AND b.customer_id=:cid
          AND b.account_status='ACTIVE' AND b.verified_at IS NOT NULL
          AND b.removed_at IS NULL AND b.payment_provider_name='DEMO_PROVIDER'
    """), dict(aid=data.account_id, uid=user_id, cid=cid,
               ifsc=data.ifsc_code)).mappings().one_or_none()
    if not row:
        raise HTTPException(404, "Eligible source account not found")
    if data.payment_mode == "IMPS" and not row["instant_payment_supported"]:
        raise HTTPException(409, "Instant payment unavailable at this demo branch")
    balance, limit = row["available_balance"], row["daily_transfer_limit"]
    amount = data.amount.quantize(Decimal("0.01"))
    if balance is None or not balance.is_finite() or amount > balance:
        raise HTTPException(400, "Insufficient or unavailable bank balance")
    if (limit is None or not limit.is_finite() or not row["spent"].is_finite()
            or row["spent"] + amount > limit):
        raise HTTPException(400, "Daily bank limit exceeded or unavailable")
    return dict(account_id=data.account_id, source_bank_name=row["bank_name"],
                source_account_masked="**** " + row["account_last_four_digits"],
                recipient=recipient, payment_mode=data.payment_mode,
                available_balance=balance, transfer_amount=amount,
                convenience_fee=Decimal("0.00"), total_payable=amount,
                estimated_remaining_balance=balance-amount,
                daily_transfer_limit=limit, remarks=data.remarks,
                currency="INR", status="PREVIEW_ONLY")



def initiate_demo_bank_transfer(db, user_id, data):
    """Create a pending demo instruction. Never authorize or debit here."""
    from app.services.home_services import _link
    from fastapi import HTTPException
    from sqlalchemy import text

    cid = _link(db, user_id, required=False)
    if not cid:
        raise HTTPException(404, "Demo customer unavailable")
    # API 19 checks the local database and matches the complete synthetic pair.
    recipient = lookup_demo_bank_account(db, user_id, data)
    mode = data.payment_mode
    rail = "DEMO_" + mode
    ref = f"BANK-{user_id}-{data.request_id.hex}"
    target = data.ifsc_code + "/" + recipient["masked_account_number"]
    p = dict(cid=cid, uid=user_id, aid=data.account_id, ref=ref, mode=mode,
             amount=data.amount, purpose=data.remarks, target=target,
             name=recipient["account_holder_name"], rail=rail, gateway=rail+"_GATEWAY")

    def query(sql):
        return db.execute(text(sql), p)

    def existing(duplicate):
        row = query("""
            SELECT t.transaction_id, t.transaction_reference, t.transaction_status,
                   a.authorization_status, t.source_bank_account_id AS account_id,
                   t.payee_name AS beneficiary_name, t.payee_identifier,
                   t.amount, t.payment_mode, t.currency, t.purpose
            FROM public.payment_transactions t
            JOIN public.payment_authorizations a ON a.transaction_id=t.transaction_id
            JOIN public.bank_accounts b ON b.bank_account_id=t.source_bank_account_id
            WHERE t.transaction_reference=:ref AND t.customer_id=:cid
              AND b.user_id=:uid AND b.customer_id=:cid AND t.transaction_type='TRANSFER'
              AND t.transaction_direction='DEBIT'
        """).mappings().one_or_none()
        if not row:
            return None
        if (row["account_id"] != data.account_id or row["payment_mode"] != mode
                or row["amount"] != data.amount or row["purpose"] != data.remarks
                or row["payee_identifier"] != target or row["beneficiary_name"] != p["name"]):
            raise HTTPException(409, "Request ID already used with different transfer details")
        return dict(row, duplicate_request=duplicate, provider_verified=False)

    previous = existing(True)
    if previous:
        return previous
    preview_demo_bank_transfer(db, user_id, data)
    p["gid"] = query("""
        SELECT g.gateway_id FROM public.payment_gateways g
        JOIN public.payment_rails r ON r.rail_id=g.rail_id
        WHERE r.rail_code=:rail AND g.gateway_code=:gateway
          AND r.status='ACTIVE' AND g.gateway_status='ACTIVE'
          AND g.provider_name='DEMO_PROVIDER' AND g.endpoint_url IS NULL
    """).scalar_one_or_none()
    if p["gid"] is None:
        raise HTTPException(409, "Local demo gateway unavailable")
    p["tid"] = query("""
        INSERT INTO public.payment_transactions
        (gateway_id,transaction_reference,customer_id,source_bank_account_id,
         transaction_type,payment_mode,transaction_direction,payee_name,payee_identifier,
         purpose,transaction_date,amount,currency,transaction_status,payment_method,initiated_at)
        VALUES (:gid,:ref,:cid,:aid,'TRANSFER',:mode,'DEBIT',:name,:target,:purpose,
                CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata',:amount,'INR','PENDING',:mode,
                CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')
        ON CONFLICT (transaction_reference) DO NOTHING RETURNING transaction_id
    """).scalar_one_or_none()
    if p["tid"] is not None:
        query("""
            INSERT INTO public.payment_authorizations
            (transaction_id,authorization_method,authorization_status,created_at)
            VALUES (:tid,'DEMO_APPROVAL','PENDING',CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Kolkata')
        """)
    result = existing(p["tid"] is None)
    if not result:
        raise HTTPException(409, "Conflicting transaction reference")
    return result



def approve_demo_bank_transfer(db, user_id, transaction_id, data):
    """Simulate the sender debit only. Caller commits or rolls back all three writes."""
    from fastapi import HTTPException
    from sqlalchemy import text
    from app.services.home_services import _link

    cid = _link(db, user_id, required=False)
    if not cid:
        raise HTTPException(404, "Demo bank transfer not found")
    if db.scalar(text("SELECT current_database()")) != "banking_profile_api_test":
        raise HTTPException(403, "Local demo only")
    p = dict(tid=transaction_id, uid=user_id, cid=cid)
    def query(sql):
        return db.execute(text(sql), p)

    row = query("""
        SELECT t.transaction_reference, t.transaction_status, a.authorization_status,
               t.source_bank_account_id, b.available_balance, b.daily_transfer_limit,
               t.payee_name, t.payee_identifier, t.payment_mode, t.amount
        FROM public.payment_transactions t
        JOIN public.payment_authorizations a ON a.transaction_id=t.transaction_id
        JOIN public.bank_accounts b ON b.bank_account_id=t.source_bank_account_id
        JOIN public.customers c ON c.customer_id=t.customer_id
        JOIN public.payment_gateways g ON g.gateway_id=t.gateway_id
        JOIN public.payment_rails r ON r.rail_id=g.rail_id
        WHERE t.transaction_id=:tid AND t.customer_id=:cid
          AND b.user_id=:uid AND b.customer_id=:cid AND c.customer_status='ACTIVE'
          AND b.account_status='ACTIVE' AND b.removed_at IS NULL AND b.verified_at IS NOT NULL
          AND b.payment_provider_name='DEMO_PROVIDER' AND t.source_wallet_id IS NULL
          AND t.transaction_type='TRANSFER' AND t.transaction_direction='DEBIT'
          AND t.payment_mode IN ('IMPS','NEFT') AND t.payment_method=t.payment_mode
          AND t.currency='INR' AND t.amount>0 AND a.authorization_method='DEMO_APPROVAL'
          AND g.gateway_code=('DEMO_' || t.payment_mode || '_GATEWAY')
          AND g.provider_name='DEMO_PROVIDER' AND g.endpoint_url IS NULL
          AND g.gateway_status='ACTIVE' AND r.rail_code=('DEMO_' || t.payment_mode)
          AND r.status='ACTIVE'
        FOR UPDATE OF t,a,b
    """).mappings().one_or_none()
    if not row:
        raise HTTPException(404, "Demo bank transfer not found")
    if (data.confirmation != "APPROVE_DEMO"
            or not data.transaction_reference.startswith(f"BANK-{user_id}-")
            or data.transaction_reference != row["transaction_reference"]
            or data.expected_amount != row["amount"]
            or data.expected_mode != row["payment_mode"]
            or data.expected_payee != row["payee_identifier"]):
        raise HTTPException(409, "Approval details differ from the pending transfer")

    def result(balance, replay):
        return dict(transaction_id=transaction_id, transaction_reference=row["transaction_reference"],
                    beneficiary_name=row["payee_name"], payee_identifier=row["payee_identifier"],
                    payment_mode=row["payment_mode"], amount=row["amount"], currency="INR",
                    available_balance=balance, transaction_status="SUCCESS",
                    authorization_status="APPROVED", already_processed=replay, provider_verified=False)

    state = (row["transaction_status"], row["authorization_status"])
    if state == ("SUCCESS", "APPROVED"):
        return result(row["available_balance"], True)
    if state != ("PENDING", "PENDING"):
        raise HTTPException(409, "Transfer is no longer pending")

    # API 19 currently has exactly one synthetic recipient. Fail closed for any other.
    if row["payee_name"] != "Amit Kumar" or row["payee_identifier"] != "HDFC0DEMO01/**** 9012":
        raise HTTPException(409, "Unsupported demo recipient")
    p.update(aid=row["source_bank_account_id"], amount=row["amount"], mode=row["payment_mode"])
    if not query("""
        SELECT EXISTS (
            SELECT 1 FROM public.bank_branches br JOIN public.banks bank USING(bank_id)
            WHERE br.ifsc_code='HDFC0DEMO01' AND br.is_active AND bank.is_active
              AND (:mode='NEFT' OR br.instant_payment_supported)
        ) AND EXISTS (
            SELECT 1 FROM public.bank_accounts b
            JOIN public.bank_branches br ON br.branch_id=b.branch_id
            JOIN public.banks bank ON bank.bank_id=br.bank_id
            WHERE b.bank_account_id=:aid AND br.is_active AND bank.is_active
        )
    """).scalar_one():
        raise HTTPException(409, "Demo branch unavailable")
    p["now"] = query("SELECT clock_timestamp() AT TIME ZONE 'Asia/Kolkata'").scalar_one()
    spent = query("""
        SELECT COALESCE(SUM(amount),0) FROM public.payment_transactions
        WHERE source_bank_account_id=:aid AND transaction_direction='DEBIT'
          AND transaction_status='SUCCESS'
          AND completed_at >= date_trunc('day', CAST(:now AS timestamp))
          AND completed_at < date_trunc('day', CAST(:now AS timestamp)) + interval '1 day'
    """).scalar_one()
    limit = row["daily_transfer_limit"]
    if limit is None or not limit.is_finite() or not spent.is_finite() or spent+p["amount"] > limit:
        raise HTTPException(400, "Daily bank limit exceeded or unavailable")
    before = row["available_balance"]
    if before is None or not before.is_finite() or before < p["amount"]:
        raise HTTPException(400, "Insufficient bank balance")
    query("SELECT set_config('app.actor_user_id', CAST(:uid AS text), true)")
    balance = query("""
        UPDATE public.bank_accounts SET available_balance=available_balance-:amount
        WHERE bank_account_id=:aid AND user_id=:uid AND customer_id=:cid
          AND available_balance>=:amount RETURNING available_balance
    """).scalar_one_or_none()
    if balance != before-p["amount"]:
        raise HTTPException(409, "Balance update failed")
    if query("""
        UPDATE public.payment_authorizations SET authorization_status='APPROVED', authorized_at=:now
        WHERE transaction_id=:tid AND authorization_status='PENDING'
    """).rowcount != 1:
        raise HTTPException(409, "Authorization changed")
    if query("""
        UPDATE public.payment_transactions SET transaction_status='SUCCESS', completed_at=:now
        WHERE transaction_id=:tid AND customer_id=:cid AND transaction_status='PENDING'
    """).rowcount != 1:
        raise HTTPException(409, "Transfer changed")
    return result(balance, False)

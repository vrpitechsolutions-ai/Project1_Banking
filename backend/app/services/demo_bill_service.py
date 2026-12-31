
from datetime import date
from decimal import Decimal
from typing import Literal
from uuid import UUID
from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import text
from app.services.home_services import _link


class DemoBillRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    request_id: UUID
    bill_id: str = Field(min_length=1, max_length=60)
    source: Literal["BANK", "WALLET"]
    account_id: int | None = Field(default=None, gt=0, strict=True)
    amount: Decimal = Field(gt=0, max_digits=15, decimal_places=2)
    confirmation: Literal["APPROVE_DEMO"]


def demo_customer(db, uid):
    url = db.get_bind().url
    if (url.host not in {"localhost","127.0.0.1","::1"}
            or url.database != "banking_profile_api_test"
            or db.scalar(text("SELECT current_database()")) != url.database):
        raise HTTPException(403, "Local test database only")
    if uid != 2 or _link(db, uid, required=False) != 1:
        raise HTTPException(404, "Demo customer unavailable")
    return 1


def bill_key(cid, item):
    return f"{cid}/{item['bill_id']}/{item['due_date']}"


def unpaid(db, cid):
    paid = set(db.scalars(text("""
        SELECT merchant_reference FROM public.payment_transactions
        WHERE customer_id=:cid AND transaction_type='BILL_PAYMENT'
          AND transaction_status='SUCCESS'
    """), {"cid": cid}))
    return [item for item in BILLS if bill_key(cid, item) not in paid]


def pay_bill(db, uid, data):
    cid = demo_customer(db, uid)
    bill = next((i for i in BILLS if i["bill_id"] == data.bill_id), None)
    if not bill or bill["status"] != "UNPAID" or not bill["due_date"]:
        raise HTTPException(422, "Select an unpaid dated bill")
    if (data.source == "BANK") != (data.account_id is not None):
        raise HTTPException(422, "Supply account_id only for BANK")
    if data.amount != Decimal(str(bill["amount"])):
        raise HTTPException(409, "Bill amount changed")
    p = dict(cid=cid, uid=uid, aid=data.account_id, wid=None, amount=data.amount,
             ref=f"BILL-{uid}-{data.request_id.hex}", key=bill_key(cid, bill),
             provider=bill["provider"], category=bill["category"],
             due=date.fromisoformat(bill["due_date"]), source=data.source,
             target=data.bill_id)

    def query(sql):
        return db.execute(text(sql), p)

    # Serialize requests across sources for this demo customer.
    if not query("""SELECT customer_id FROM public.customers WHERE customer_id=:cid
                    AND customer_status='ACTIVE' FOR UPDATE""").scalar():
        raise HTTPException(404, "Customer unavailable")
    old = query("""SELECT transaction_id, transaction_reference, merchant_reference,
                          source_bank_account_id, source_wallet_id, amount, transaction_status
                   FROM public.payment_transactions
                   WHERE transaction_reference=:ref OR
                   (customer_id=:cid AND merchant_reference=:key
                    AND transaction_type='BILL_PAYMENT' AND transaction_status='SUCCESS')""").mappings().all()
    if old:
        row = old[0]
        if (len(old) != 1 or row["transaction_reference"] != p["ref"]
                or row["merchant_reference"] != p["key"] or row["amount"] != data.amount
                or row["transaction_status"] != "SUCCESS"
                or row["source_bank_account_id"] != data.account_id
                or (row["source_wallet_id"] is not None) != (data.source == "WALLET")):
            raise HTTPException(409, "Bill already paid or request ID reused")
        tid = row["transaction_id"]
    else:
        p["gid"] = query("""SELECT g.gateway_id FROM public.payment_gateways g
            JOIN public.payment_rails r ON r.rail_id=g.rail_id
            WHERE g.gateway_code='DEMO_UPI_GATEWAY' AND g.gateway_status='ACTIVE'
            AND r.rail_code='DEMO_UPI' AND r.status='ACTIVE'""").scalar()
        if not p["gid"]:
            raise HTTPException(409, "Demo gateway unavailable")
        if data.source == "BANK":
            src = query("""SELECT available_balance, daily_transfer_limit
                FROM public.bank_accounts WHERE bank_account_id=:aid AND user_id=:uid
                AND customer_id=:cid AND account_status='ACTIVE' AND removed_at IS NULL
                AND verified_at IS NOT NULL AND payment_provider_name='DEMO_PROVIDER'
                FOR UPDATE""").first()
        else:
            src = query("""SELECT wallet_balance, monthly_limit, wallet_id
                FROM public.wallet_accounts WHERE customer_id=:cid
                AND wallet_status='ACTIVE' FOR UPDATE""").first()
            if src:
                p["wid"] = src[2]
        if not src:
            raise HTTPException(404, "Source unavailable")
        if src[0] is None or not src[0].is_finite() or src[0] < data.amount:
            raise HTTPException(409, "Insufficient balance")
        spent = query("""SELECT COALESCE(SUM(amount),0) FROM public.payment_transactions
            WHERE customer_id=:cid AND transaction_direction='DEBIT'
            AND transaction_status='SUCCESS' AND
            ((source_bank_account_id=:aid AND completed_at>=CURRENT_DATE)
            OR (source_wallet_id=:wid AND completed_at>=date_trunc('month',CURRENT_DATE)))""").scalar()
        if src[1] is None or not src[1].is_finite() or spent + data.amount > src[1]:
            raise HTTPException(409, "Payment limit exceeded")
        tid = query("""INSERT INTO public.payment_transactions
            (gateway_id,transaction_reference,customer_id,source_bank_account_id,
             source_wallet_id,transaction_type,payment_mode,transaction_direction,
             payee_name,payee_identifier,purpose,amount,currency,transaction_status,
             payment_method,transaction_date,completed_at,merchant_reference)
            VALUES (:gid,:ref,:cid,:aid,:wid,'BILL_PAYMENT','UPI','DEBIT',
             :provider,:target,:category,:amount,'INR','SUCCESS',:source,
             LOCALTIMESTAMP,LOCALTIMESTAMP,:key) RETURNING transaction_id""").scalar_one()
        p["tid"] = tid
        query("""INSERT INTO public.payment_authorizations
            (transaction_id,authorization_method,authorization_status,authorized_at)
            VALUES (:tid,'DEMO_APPROVAL','APPROVED',LOCALTIMESTAMP)""")
        query("""INSERT INTO public.bill_payments
            (transaction_id,bill_category,provider_name,due_date,bill_status)
            VALUES (:tid,:category,:provider,:due,'PAID')""")
        if data.source == "BANK":
            query("SELECT set_config('app.actor_user_id', CAST(:uid AS text), true)")
            query("""UPDATE public.bank_accounts SET available_balance=available_balance-:amount
                WHERE bank_account_id=:aid AND customer_id=:cid AND user_id=:uid
                AND available_balance>=:amount RETURNING available_balance""").scalar_one()
        else:
            query("""UPDATE public.wallet_accounts SET wallet_balance=wallet_balance-:amount
                WHERE wallet_id=:wid AND customer_id=:cid AND wallet_balance>=:amount
                RETURNING wallet_balance""").scalar_one()
    return dict(transaction_id=tid, transaction_reference=p["ref"], bill_id=data.bill_id,
                amount=str(data.amount.quantize(Decimal("0.01"))), currency="INR",
                source=data.source, transaction_status="SUCCESS", bill_status="PAID",
                already_processed=bool(old), demo_data=True)


BILLS = [
        {
            "bill_id": "bill-bescom",
            "category": "Electricity",
            "provider": "BESCOM Electricity",
            "amount": 1840,
            "due_date": "2026-12-28",
            "status": "UNPAID"
        },
        {
            "bill_id": "bill-jio",
            "category": "Mobile Postpaid",
            "provider": "Jio Postpaid Family",
            "amount": 699,
            "due_date": "2027-01-02",
            "status": "UNPAID"
        },
        {
            "bill_id": "bill-act",
            "category": "Broadband",
            "provider": "ACT Fibernet 300 Mbps",
            "amount": 1179,
            "due_date": "2027-01-05",
            "status": "UNPAID"
        },
        {
            "bill_id": "bill-fastag",
            "category": "FASTag Recharge",
            "provider": "HDFC FASTag",
            "amount": 500,
            "due_date": None,
            "status": "LOW_BALANCE"
        },
        {
            "bill_id": "bill-gas",
            "category": "Piped Gas",
            "provider": "GAIL Gas Bengaluru",
            "amount": 920,
            "due_date": "2027-01-10",
            "status": "UNPAID"
        }
    ]

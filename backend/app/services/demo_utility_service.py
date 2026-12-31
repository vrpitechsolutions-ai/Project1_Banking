
"""Local simulation of wallet utility payments. No provider calls."""
import re
from decimal import Decimal
from typing import Literal
from uuid import UUID
from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, model_validator
from sqlalchemy import text
from app.services.demo_bill_service import demo_customer

PROVIDERS = {
    "mobile": ("Mobile Postpaid", "Jio 5G Postpaid"),
    "fastag": ("FASTag", "NHAI Tollway FASTag"),
    "electricity": ("Electricity", "BESCOM Electricity"),
    "broadband": ("Broadband", "ACT Fibernet"),
    "water": ("Water Bill", "BWSSB Water Board"),
    "dth": ("DTH Cable", "Tata Play DTH"),
    "lpg": ("LPG Cylinder", "HP Gas Refill"),
}


class UtilityRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    request_id: UUID
    biller_id: Literal["mobile","fastag","electricity","broadband","water","dth","lpg"]
    consumer_id: str = Field(min_length=1, max_length=100)
    amount: int = Field(strict=True, ge=10, le=100000)
    confirmation: Literal["APPROVE_DEMO"]

    @model_validator(mode="after")
    def validate_consumer(self):
        value = self.consumer_id.strip()
        if self.biller_id == "mobile":
            if not re.fullmatch(r"[6-9][0-9]{9}", value):
                raise ValueError("Use a 10 digit demo mobile number starting with 6-9")
        elif self.biller_id == "fastag":
            if not re.fullmatch(r"[A-Za-z0-9 -]+", value):
                raise ValueError("Invalid vehicle number")
            value = re.sub("[ -]", "", value).upper()
            if not re.fullmatch(r"[A-Z]{2}[0-9]{1,2}[A-Z]{1,3}[0-9]{4}", value):
                raise ValueError("Invalid vehicle number")
        elif not re.fullmatch(r"[a-zA-Z0-9 -]{6,20}", value) or not re.search("[a-zA-Z0-9]", value):
            raise ValueError("Use a 6-20 character consumer ID")
        self.consumer_id = value
        return self


def reward_for(amount):
    return max(10, (amount + 50) // 100)


def add_utility_rewards(db, user_id, summary):
    url = db.get_bind().url
    if (user_id != 2 or url.database != "banking_profile_api_test"
            or url.host not in {"localhost","127.0.0.1","::1"}):
        return summary
    cid = demo_customer(db, user_id)
    earned = db.scalar(text("""
        SELECT COALESCE(SUM(CAST(response_details->>'utility_reward' AS numeric)),0)
        FROM public.payment_transactions
        WHERE customer_id=:cid AND transaction_type='BILL_PAYMENT'
          AND payment_method='DEMO_UTILITY' AND transaction_status='SUCCESS'
          AND to_char(transaction_date,'YYYY-MM')=:month
    """), dict(cid=cid, month=summary["month"]))
    if earned:
        summary = dict(summary)
        summary["cashback_earned"] = (Decimal(str(summary["cashback_earned"])) + earned).quantize(Decimal("0.01"))
    return summary


def pay_utility(db, uid, data):
    cid = demo_customer(db, uid)
    category, provider = PROVIDERS[data.biller_id]
    reward = reward_for(data.amount)
    masked = "**** " + data.consumer_id[-4:]
    p = dict(cid=cid, ref=f"UTIL-{uid}-{data.request_id.hex}", amount=data.amount,
             provider=provider, category=category, consumer=data.consumer_id,
             masked=masked, reward=reward, biller=data.biller_id)

    def sql(statement):
        return db.execute(text(statement), p)

    if not sql("""SELECT customer_id FROM public.customers
        WHERE customer_id=:cid AND customer_status='ACTIVE' FOR UPDATE""").scalar():
        raise HTTPException(404, "Customer unavailable")
    prior = sql("""SELECT t.transaction_id,t.amount,t.merchant_reference,
                   b.consumer_reference,t.transaction_status,b.bill_status,
                   t.response_details->>'utility_reward' AS reward
        FROM public.payment_transactions t JOIN public.bill_payments b USING(transaction_id)
        WHERE t.customer_id=:cid AND t.transaction_reference=:ref
          AND t.payment_method='DEMO_UTILITY'""").mappings().one_or_none()
    if prior:
        if (prior["amount"] != data.amount or prior["merchant_reference"] != data.biller_id
                or prior["consumer_reference"] != data.consumer_id
                or prior["transaction_status"] != "SUCCESS" or prior["bill_status"] != "PAID"):
            raise HTTPException(409, "Request ID already used for another payment")
        tid = prior["transaction_id"]
        reward = int(prior["reward"])
    else:
        wallet = sql("""SELECT wallet_id,wallet_balance,monthly_limit
            FROM public.wallet_accounts WHERE customer_id=:cid AND wallet_status='ACTIVE'
            FOR UPDATE""").one_or_none()
        if wallet is None:
            raise HTTPException(404, "Active wallet required")
        p["wid"], balance, limit = wallet
        if not balance.is_finite() or balance < data.amount:
            raise HTTPException(409, "Insufficient wallet balance")
        p["now"] = sql("SELECT clock_timestamp() AT TIME ZONE 'Asia/Kolkata'").scalar_one()
        spent = sql("""SELECT COALESCE(sum(amount),0) FROM public.payment_transactions
            WHERE source_wallet_id=:wid AND customer_id=:cid AND transaction_direction='DEBIT'
            AND transaction_status='SUCCESS'
            AND completed_at>=date_trunc('month',CAST(:now AS timestamp))
            AND completed_at<date_trunc('month',CAST(:now AS timestamp))+interval '1 month'""").scalar_one()
        if limit is None or not limit.is_finite() or spent + data.amount > limit:
            raise HTTPException(409, "Wallet monthly limit exceeded")
        p["gid"] = sql("""SELECT g.gateway_id FROM public.payment_gateways g
            JOIN public.payment_rails r USING(rail_id)
            WHERE g.gateway_code='DEMO_UPI_GATEWAY' AND g.gateway_status='ACTIVE'
            AND r.rail_code='DEMO_UPI' AND r.status='ACTIVE'""").scalar_one_or_none()
        if p["gid"] is None:
            raise HTTPException(409, "Demo gateway unavailable")
        tid = sql("""INSERT INTO public.payment_transactions
            (customer_id,gateway_id,source_wallet_id,transaction_reference,merchant_reference,
             transaction_type,payment_mode,payment_method,transaction_direction,amount,currency,
             payee_name,payee_identifier,purpose,transaction_status,transaction_date,
             initiated_at,completed_at,response_details)
            VALUES (:cid,:gid,:wid,:ref,:biller,'BILL_PAYMENT','UPI','DEMO_UTILITY','DEBIT',
             :amount,'INR',:provider,:masked,:category,'SUCCESS',:now,:now,:now,
             jsonb_build_object('utility_reward',CAST(:reward AS integer)))
            ON CONFLICT (transaction_reference) DO NOTHING RETURNING transaction_id""").scalar_one_or_none()
        if tid is None:
            raise HTTPException(409, "Request conflict")
        p["tid"] = tid
        sql("""INSERT INTO public.payment_authorizations
            (transaction_id,authorization_method,authorization_status,authorized_at,created_at)
            VALUES (:tid,'DEMO_APPROVAL','APPROVED',:now,:now)""")
        sql("""INSERT INTO public.bill_payments
            (transaction_id,bill_category,provider_name,consumer_reference,bill_status,created_at)
            VALUES (:tid,:category,:provider,:consumer,'PAID',:now)""")
        sql("""UPDATE public.wallet_accounts SET wallet_balance=wallet_balance-:amount
            WHERE wallet_id=:wid AND customer_id=:cid AND wallet_status='ACTIVE'
            AND wallet_balance>=:amount RETURNING wallet_balance""").scalar_one()
    return dict(transaction_id=tid, transaction_reference=p["ref"], biller_id=data.biller_id,
                provider=provider, consumer_masked=masked, amount=data.amount, currency="INR",
                reward_earned=reward, source="WALLET", transaction_status="SUCCESS",
                already_processed=prior is not None, demo_data=True)

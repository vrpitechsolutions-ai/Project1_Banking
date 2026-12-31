from app.services.payment_statement_service import generate_payment_statement
from fastapi.responses import Response
from app.services.payment_receipt_service import generate_payment_receipt
from app.schemas.payments_transfers import MonthlyPaymentSummaryResponse
from app.services.payments_transfers_service import get_monthly_payment_summary
from datetime import date
from fastapi import Query
from app.schemas.payments_transfers import TransactionHistoryResponse
from app.services.payments_transfers_service import get_transaction_history
from app.schemas.payments_transfers import TransactionStatusResponse
from app.services.payments_transfers_service import get_transaction_status
from app.schemas.payments_transfers import CancelPaymentRequest, CancelPaymentResponse
from app.services.payments_transfers_service import cancel_payment
from app.schemas.payments_transfers import AuthorizePaymentRequest, AuthorizePaymentResponse
from app.services.payments_transfers_service import authorize_payment
from app.schemas.payments_transfers import InitiateTransferRequest, InitiateTransferResponse
from app.services.payments_transfers_service import initiate_transfer
from app.schemas.payments_transfers import TransferPreviewRequest, TransferPreviewResponse
from app.services.payments_transfers_service import preview_transfer
from app.schemas.payments_transfers import VerifyPayeeRequest, VerifyPayeeResponse
from app.services.payments_transfers_service import verify_payee
from app.schemas.payments_transfers import RecentBeneficiaryResponse
from app.services.payments_transfers_service import get_recent_beneficiaries
from app.schemas.payments_transfers import BankBalanceResponse
from app.services.payments_transfers_service import get_bank_balance
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.dependencies import get_current_user
from app.db.session import get_db
from app.models.user import User
from app.schemas.payments_transfers import PaymentBankAccountResponse
from app.services.payments_transfers_service import get_bank_accounts


router = APIRouter(
    prefix="/api/payments",
    tags=["Payments and Transfers"]
)


@router.get(
    "/accounts",
    response_model=list[PaymentBankAccountResponse],
    summary="Get linked bank accounts"
)
def list_bank_accounts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_bank_accounts(db, current_user.user_id)


@router.post(
    "/accounts/{account_id}/balance",
    response_model=BankBalanceResponse,
    summary="Check stored test bank balance"
)
def check_bank_balance(
    account_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_bank_balance(
        db,
        current_user.user_id,
        account_id
    )


@router.get(
    "/beneficiaries/recent",
    response_model=list[RecentBeneficiaryResponse],
    summary="Get recent beneficiaries"
)
def recent_beneficiaries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_recent_beneficiaries(
        db,
        current_user.user_id
    )


@router.post(
    "/verify-payee",
    response_model=VerifyPayeeResponse,
    summary="Look up a saved payee by UPI ID or mobile"
)
def verify_payment_payee(
    data: VerifyPayeeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return verify_payee(
        db,
        current_user.user_id,
        data.identifier
    )


@router.post(
    "/transfers/preview",
    response_model=TransferPreviewResponse,
    summary="Preview a simulated UPI transfer"
)
def transfer_preview(
    data: TransferPreviewRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return preview_transfer(
        db,
        current_user.user_id,
        data
    )


@router.post(
    "/transfers",
    response_model=InitiateTransferResponse,
    summary="Initiate a local simulated UPI transfer"
)
def create_payment_transfer(
    data: InitiateTransferRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return initiate_transfer(
        db,
        current_user.user_id,
        data
    )


@router.post(
    "/transfers/{transaction_id}/authorize",
    response_model=AuthorizePaymentResponse,
    summary="Authorize a simulated local payment"
)
def authorize_demo_transfer(
    transaction_id: int,
    data: AuthorizePaymentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return authorize_payment(
        db,
        current_user.user_id,
        transaction_id,
        data
    )


@router.post(
    "/transfers/{transaction_id}/cancel",
    response_model=CancelPaymentResponse,
    summary="Cancel a pending simulated transfer"
)
def cancel_demo_transfer(
    transaction_id: int,
    data: CancelPaymentRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return cancel_payment(
        db,
        current_user.user_id,
        transaction_id,
        data
    )


@router.get(
    "/transfers/{transaction_id}/status",
    response_model=TransactionStatusResponse,
    summary="Get bank transfer status"
)
def read_transaction_status(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_transaction_status(
        db,
        current_user.user_id,
        transaction_id
    )


@router.get(
    "/transactions",
    response_model=TransactionHistoryResponse,
    summary="Get payment transaction history"
)
def read_transaction_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(5, ge=1, le=100),
    search: str | None = Query(None, max_length=100),
    status: str | None = Query(None, max_length=30),
    transaction_type: str | None = Query(None, max_length=50),
    start_date: date | None = None,
    end_date: date | None = None,
    sort: str = Query(
        "date_desc",
        pattern="^(date_desc|date_asc|amount_desc|amount_asc)$"
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_transaction_history(
        db=db,
        user_id=current_user.user_id,
        page=page,
        page_size=page_size,
        search=search,
        status=status,
        transaction_type=transaction_type,
        start_date=start_date,
        end_date=end_date,
        sort=sort
    )


@router.get(
    "/summary",
    response_model=MonthlyPaymentSummaryResponse,
    summary="Get monthly payment summary"
)
def read_monthly_payment_summary(
    month: str | None = Query(
        None,
        pattern=r"^[0-9]{4}-(0[1-9]|1[0-2])$"
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return get_monthly_payment_summary(
        db,
        current_user.user_id,
        month
    )


@router.get(
    "/transactions/{transaction_id}/receipt",
    response_class=Response,
    responses={
        200: {
            "content": {"application/pdf": {}},
            "description": "Download simulated payment receipt"
        }
    },
    summary="Download PDF payment receipt"
)
def download_payment_receipt(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    content = generate_payment_receipt(
        db,
        current_user.user_id,
        transaction_id
    )

    filename = f"Payment_Receipt_{transaction_id}.pdf"

    return Response(
        content=content,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
                f'attachment; filename="{filename}"',
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff"
        }
    )


@router.get(
    "/transactions/export",
    response_class=Response,
    responses={
        200: {
            "content": {"text/csv": {}},
            "description": "Download transaction CSV statement"
        }
    },
    summary="Download payment statement as CSV"
)
def download_payment_statement(
    search: str | None = Query(None, max_length=100),
    status: str | None = Query(None, max_length=30),
    transaction_type: str | None = Query(None, max_length=50),
    start_date: date | None = None,
    end_date: date | None = None,
    sort: str = Query(
        "date_desc",
        pattern="^(date_desc|date_asc|amount_desc|amount_asc)$"
    ),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    content = generate_payment_statement(
        db=db,
        user_id=current_user.user_id,
        search=search,
        status=status,
        transaction_type=transaction_type,
        start_date=start_date,
        end_date=end_date,
        sort=sort
    )

    return Response(
        content=content,
        media_type="text/csv",
        headers={
            "Content-Disposition":
                'attachment; filename="Bharat_Payment_Statement.csv"',
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff"
        }
    )


from app.schemas.payments_transfers import ConsolidatedBalanceResponse
from app.services.payments_transfers_service import get_consolidated_balance
from fastapi import Response


@router.get(
    "/consolidated-balance",
    response_model=ConsolidatedBalanceResponse,
    summary="Get primary bank and wallet balance"
)
def read_consolidated_balance(
    response: Response,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    response.headers["Cache-Control"] = "private, no-store"

    return get_consolidated_balance(
        db,
        current_user.user_id
    )


from app.schemas.payments_transfers import PaymentWalletResponse
from app.services.payments_transfers_service import get_payment_wallet


@router.get(
    "/wallet",
    response_model=PaymentWalletResponse,
    summary="Get payment wallet details"
)
def read_payment_wallet(
    response: Response,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    response.headers["Cache-Control"] = "private, no-store"

    return get_payment_wallet(
        db,
        current_user.user_id
    )


from app.schemas.payments_transfers import WalletTopUpRequest, WalletTopUpResponse
from app.services.payments_transfers_service import apply_demo_topup


@router.post("/wallet/add-money", response_model=WalletTopUpResponse,
             summary="Simulate a bank-to-wallet top-up in the local test database")
def add_demo_wallet_money(data: WalletTopUpRequest, response: Response,
                          db: Session = Depends(get_db),
                          current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        result = WalletTopUpResponse.model_validate(
            apply_demo_topup(db, current_user.user_id, data)
        )
        db.commit()
        return result
    except Exception:
        db.rollback()
        raise


from app.schemas.payments_transfers import WalletToBankRequest, WalletToBankResponse
from app.services.payments_transfers_service import apply_demo_wallet_to_bank


@router.post("/wallet/send-to-bank", response_model=WalletToBankResponse,
             summary="Simulate a wallet-to-bank transfer in the local test database")
def send_demo_wallet_to_bank(data: WalletToBankRequest, response: Response,
                          db: Session = Depends(get_db),
                          current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        result = WalletToBankResponse.model_validate(
            apply_demo_wallet_to_bank(db, current_user.user_id, data)
        )
        db.commit()
        return result
    except Exception:
        db.rollback()
        raise


from app.schemas.payments_transfers import AutoTopUpSettingsRequest
from app.services.payments_transfers_service import save_demo_auto_top_up


@router.patch("/wallet/auto-top-up", response_model=PaymentWalletResponse,
              summary="Save demo wallet preferences without moving money")
def update_wallet_auto_top_up(data: AutoTopUpSettingsRequest, response: Response,
                              db: Session = Depends(get_db),
                              current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        result = PaymentWalletResponse.model_validate(
            save_demo_auto_top_up(db, current_user.user_id, data)
        )
        db.commit()
        return result
    except Exception:
        db.rollback()
        raise



from app.schemas.payments_transfers import DemoBankLookupRequest, DemoBankLookupResponse
from app.services.payments_transfers_service import lookup_demo_bank_account


@router.post("/verify-bank-account", response_model=DemoBankLookupResponse,
             summary="Match a synthetic bank account and active demo IFSC",
             description="Demo only. Do not submit real account numbers. No provider verification.")
def verify_demo_bank_account(data: DemoBankLookupRequest, response: Response,
                             db: Session = Depends(get_db),
                             current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    return lookup_demo_bank_account(db, current_user.user_id, data)



from app.schemas.payments_transfers import DemoBankPreviewRequest, DemoBankPreviewResponse
from app.services.payments_transfers_service import preview_demo_bank_transfer


@router.post("/bank-transfers/preview", response_model=DemoBankPreviewResponse,
             summary="Preview a simulated IMPS or NEFT transfer",
             description="Synthetic bank data only. No provider verification or transfer.")
def read_demo_bank_preview(data: DemoBankPreviewRequest, response: Response,
                           db: Session = Depends(get_db),
                           current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    return preview_demo_bank_transfer(db, current_user.user_id, data)



from app.schemas.payments_transfers import DemoBankInitiateRequest, DemoBankInitiateResponse
from app.services.payments_transfers_service import initiate_demo_bank_transfer


@router.post("/bank-transfers", response_model=DemoBankInitiateResponse,
             summary="Create a pending local IMPS or NEFT demo transfer")
def create_demo_bank_transfer(data: DemoBankInitiateRequest, response: Response,
                              db: Session = Depends(get_db),
                              current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        result = DemoBankInitiateResponse.model_validate(
            initiate_demo_bank_transfer(db, current_user.user_id, data)
        )
        db.commit()
        return result
    except Exception:
        db.rollback()
        raise



from fastapi import Path as BankTransferPath
from app.schemas.payments_transfers import DemoBankApprovalRequest, DemoBankApprovalResponse
from app.services.payments_transfers_service import approve_demo_bank_transfer


@router.post("/bank-transfers/{transaction_id}/authorize", response_model=DemoBankApprovalResponse,
             summary="Approve a local simulated IMPS or NEFT sender debit")
def authorize_demo_bank_transfer(data: DemoBankApprovalRequest, response: Response,
                                transaction_id: int = BankTransferPath(gt=0, le=9223372036854775807),
                                db: Session = Depends(get_db),
                                current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        result = DemoBankApprovalResponse.model_validate(
            approve_demo_bank_transfer(db, current_user.user_id, transaction_id, data)
        )
        db.commit()
        return result
    except Exception:
        db.rollback()
        raise


# API 23 - Upcoming bills (local demo only)

from app.services.demo_bill_service import DemoBillRequest, demo_customer, unpaid, pay_bill


@router.get("/bills/upcoming", summary="Outstanding bills and recharge alerts - demo")
def get_upcoming_bills(response: Response, db: Session = Depends(get_db),
                       current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    bills = unpaid(db, demo_customer(db, current_user.user_id))
    return dict(total_records=len(bills), currency="INR", demo_data=True, bills=bills,
                total_due=sum(b["amount"] for b in bills if b["status"]=="UNPAID"),
                suggested_recharge=sum(b["amount"] for b in bills if b["status"]=="LOW_BALANCE"))


@router.post("/bills/pay", summary="Pay a dated bill - local demo only")
def pay_demo_bill(data: DemoBillRequest, response: Response, db: Session = Depends(get_db),
                  current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        result = pay_bill(db, current_user.user_id, data)
        db.commit()
        return result
    except Exception:
        db.rollback()
        raise

from app.services.demo_utility_service import UtilityRequest, pay_utility


@router.post("/utilities/pay", summary="Simulate a wallet utility payment")
def submit_demo_utility(data: UtilityRequest, response: Response,
                        db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    response.headers["Cache-Control"] = "private, no-store"
    try:
        result = pay_utility(db, current_user.user_id, data)
        db.commit()
        return result
    except Exception:
        db.rollback()
        raise

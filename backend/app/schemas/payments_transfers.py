from datetime import datetime
from typing import Literal
from uuid import UUID
from pydantic import Field
from decimal import Decimal

from pydantic import BaseModel


class PaymentBankAccountResponse(BaseModel):
    account_id: int
    bank_name: str
    bank_code: str
    branch_name: str
    ifsc_code: str
    account_type: str
    masked_account_number: str
    upi_id: str | None
    daily_transfer_limit: Decimal | None
    is_primary: bool
    is_verified: bool


class BankBalanceResponse(BaseModel):
    account_id: int
    bank_name: str
    masked_account_number: str
    available_balance: Decimal
    currency: str = "INR"


class RecentBeneficiaryResponse(BaseModel):
    beneficiary_id: int
    beneficiary_name: str
    upi_id: str | None
    mobile_number: str | None
    bank_name: str | None
    account_number_last4: str | None
    ifsc_code: str | None
    beneficiary_type: str | None
    is_favorite: bool


class VerifyPayeeRequest(BaseModel):
    identifier: str = Field(min_length=3, max_length=100)


class VerifyPayeeResponse(BaseModel):
    beneficiary_id: int
    beneficiary_name: str
    upi_id: str | None
    mobile_number: str | None
    beneficiary_type: str | None
    verification_source: str
    provider_verified: bool


class TransferPreviewRequest(BaseModel):
    account_id: int = Field(gt=0)
    identifier: str = Field(min_length=3, max_length=100)
    amount: Decimal = Field(
        gt=0,
        max_digits=15,
        decimal_places=2
    )
    remarks: str | None = Field(default=None, max_length=150)


class TransferPreviewResponse(BaseModel):
    account_id: int
    bank_name: str
    masked_account_number: str
    beneficiary_id: int
    beneficiary_name: str
    upi_id: str
    available_balance: Decimal
    transfer_amount: Decimal
    convenience_fee: Decimal
    total_payable: Decimal
    estimated_remaining_balance: Decimal
    daily_transfer_limit: Decimal
    remarks: str | None
    payment_mode: str
    currency: str
    provider_verified: bool
    status: str


class InitiateTransferRequest(TransferPreviewRequest):
    request_id: UUID


class InitiateTransferResponse(BaseModel):
    transaction_id: int
    transaction_reference: str
    beneficiary_name: str
    payee_identifier: str
    amount: Decimal
    currency: str
    payment_mode: str
    transaction_status: str
    authorization_status: str
    duplicate_request: bool


class AuthorizePaymentRequest(BaseModel):
    confirmation: Literal["APPROVE_DEMO"]
    transaction_reference: str = Field(
        min_length=1, max_length=100
    )
    expected_amount: Decimal = Field(
        gt=0, max_digits=15, decimal_places=2
    )


class AuthorizePaymentResponse(BaseModel):
    transaction_id: int
    transaction_reference: str
    beneficiary_name: str
    amount: Decimal
    currency: str
    transaction_status: str
    authorization_status: str
    available_balance: Decimal
    already_processed: bool
    message: str


class CancelPaymentRequest(BaseModel):
    transaction_reference: str = Field(
        min_length=1,
        max_length=100
    )


class CancelPaymentResponse(BaseModel):
    transaction_id: int
    transaction_reference: str
    beneficiary_name: str
    amount: Decimal
    currency: str
    transaction_status: str
    authorization_status: str
    already_cancelled: bool
    message: str


class TransactionStatusResponse(BaseModel):
    transaction_id: int
    transaction_reference: str
    beneficiary_name: str | None
    payee_identifier: str | None
    bank_name: str
    masked_account_number: str
    amount: Decimal
    currency: str
    payment_mode: str | None
    transaction_type: str | None
    transaction_status: str
    authorization_status: str | None
    purpose: str | None
    initiated_at: datetime | None
    completed_at: datetime | None


class TransactionHistoryItem(BaseModel):
    transaction_id: int
    transaction_reference: str
    beneficiary_name: str | None
    payee_identifier: str | None
    amount: Decimal
    currency: str
    payment_mode: str | None
    transaction_type: str | None
    transaction_direction: str | None
    transaction_status: str
    authorization_status: str | None
    purpose: str | None
    transaction_date: datetime | None
    completed_at: datetime | None
    bank_name: str | None
    masked_account_number: str | None


class TransactionHistoryResponse(BaseModel):
    total_records: int
    page: int
    page_size: int
    total_pages: int
    transactions: list[TransactionHistoryItem]


class MonthlyPaymentSummaryResponse(BaseModel):
    month: str
    currency: str
    total_spent: Decimal
    total_received: Decimal
    cashback_earned: Decimal
    successful_transactions: int
    cancelled_transactions: int
    pending_transactions: int


from decimal import Decimal
from pydantic import BaseModel


class ConsolidatedBalanceResponse(BaseModel):
    primary_account_id: int
    bank_name: str
    masked_account_number: str
    bank_balance: Decimal
    wallet_balance: Decimal
    consolidated_balance: Decimal
    currency: str


class PaymentWalletResponse(BaseModel):
    wallet_id: int
    wallet_balance: Decimal
    monthly_limit: Decimal | None
    auto_top_up_enabled: bool
    auto_top_up_amount: Decimal | None
    auto_top_up_threshold: Decimal | None
    wallet_status: str
    currency: str


from pydantic import ConfigDict, UUID4


class WalletTopUpRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    request_id: UUID4
    account_id: int = Field(gt=0, le=9223372036854775807, strict=True)
    amount: Decimal = Field(gt=0, max_digits=15, decimal_places=2, allow_inf_nan=False)
    confirmation: Literal["APPROVE_DEMO"]


class WalletTopUpResponse(BaseModel):
    transaction_id: int
    transaction_reference: str
    transaction_status: Literal["SUCCESS"]
    amount: Decimal
    bank_balance: Decimal
    wallet_balance: Decimal
    currency: Literal["INR"]
    already_processed: bool


from pydantic import ConfigDict, UUID4


class WalletToBankRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    request_id: UUID4
    account_id: int = Field(gt=0, le=9223372036854775807, strict=True)
    amount: Decimal = Field(gt=0, max_digits=15, decimal_places=2, allow_inf_nan=False)
    confirmation: Literal["APPROVE_DEMO"]


class WalletToBankResponse(BaseModel):
    transaction_id: int
    transaction_reference: str
    transaction_status: Literal["SUCCESS"]
    amount: Decimal
    bank_balance: Decimal
    wallet_balance: Decimal
    currency: Literal["INR"]
    already_processed: bool


from pydantic import StrictBool, model_validator


class AutoTopUpSettingsRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    auto_top_up_enabled: StrictBool
    auto_top_up_threshold: Decimal | None = Field(
        default=None, gt=0, max_digits=15, decimal_places=2, allow_inf_nan=False
    )
    auto_top_up_amount: Decimal | None = Field(
        default=None, gt=0, max_digits=15, decimal_places=2, allow_inf_nan=False
    )

    @model_validator(mode="after")
    def require_trigger(self):
        if self.auto_top_up_enabled and self.auto_top_up_threshold is None:
            raise ValueError("Specify the balance threshold to enable auto top-up")
        return self



from typing import Literal
from pydantic import BaseModel, ConfigDict, Field, field_validator


class DemoBankLookupRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    account_number: str = Field(pattern=r"^[0-9]{9,18}$", repr=False)
    ifsc_code: str = Field(pattern=r"^[A-Z]{4}0[A-Z0-9]{6}$")

    @field_validator("ifsc_code", mode="before")
    @classmethod
    def normalize_ifsc(cls, value):
        return value.strip().upper() if isinstance(value, str) else value

    @field_validator("account_number")
    @classmethod
    def reject_zeros(cls, value):
        if not value.strip("0"):
            raise ValueError("Account number cannot be all zeros")
        return value


class DemoBankLookupResponse(BaseModel):
    account_holder_name: str
    masked_account_number: str
    bank_name: str
    branch_name: str
    ifsc_code: str
    verification_source: Literal["LOCAL_DEMO_FIXTURE"]
    provider_verified: Literal[False]



from decimal import Decimal


class DemoBankPreviewRequest(DemoBankLookupRequest):
    account_id: int = Field(strict=True, gt=0, le=9223372036854775807)
    amount: Decimal = Field(gt=0, max_digits=15, decimal_places=2, allow_inf_nan=False)
    payment_mode: Literal["IMPS", "NEFT"]
    remarks: str | None = Field(default=None, max_length=150)


class DemoBankPreviewResponse(BaseModel):
    account_id: int
    source_bank_name: str
    source_account_masked: str
    recipient: DemoBankLookupResponse
    payment_mode: Literal["IMPS", "NEFT"]
    available_balance: Decimal
    transfer_amount: Decimal
    convenience_fee: Decimal
    total_payable: Decimal
    estimated_remaining_balance: Decimal
    daily_transfer_limit: Decimal
    remarks: str | None
    currency: Literal["INR"]
    status: Literal["PREVIEW_ONLY"]



from pydantic import UUID4


class DemoBankInitiateRequest(DemoBankPreviewRequest):
    request_id: UUID4


class DemoBankInitiateResponse(BaseModel):
    transaction_id: int
    transaction_reference: str
    transaction_status: str
    authorization_status: str
    account_id: int
    beneficiary_name: str
    payee_identifier: str
    amount: Decimal
    payment_mode: Literal["IMPS", "NEFT"]
    currency: Literal["INR"]
    duplicate_request: bool
    provider_verified: Literal[False] = False



class DemoBankApprovalRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    confirmation: Literal["APPROVE_DEMO"]
    transaction_reference: str = Field(pattern=r"^BANK-[0-9]+-[0-9a-f]{32}$", max_length=100)
    expected_amount: Decimal = Field(gt=0, max_digits=15, decimal_places=2, allow_inf_nan=False)
    expected_mode: Literal["IMPS", "NEFT"]
    expected_payee: str = Field(min_length=1, max_length=150)


class DemoBankApprovalResponse(BaseModel):
    transaction_id: int
    transaction_reference: str
    beneficiary_name: str
    payee_identifier: str
    payment_mode: Literal["IMPS", "NEFT"]
    amount: Decimal
    available_balance: Decimal
    currency: Literal["INR"]
    transaction_status: Literal["SUCCESS"]
    authorization_status: Literal["APPROVED"]
    already_processed: bool
    provider_verified: Literal[False]

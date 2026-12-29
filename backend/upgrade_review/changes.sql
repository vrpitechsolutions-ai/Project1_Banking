-- Run only through rehearse.py. For a disposable clone of the 75-table test database.
DO $$ BEGIN
 IF current_database() <> 'banking_upgrade_rehearsal_112' OR
    (SELECT version_num FROM public.alembic_version) IS DISTINCT FROM 'cf75bade2301'
 THEN RAISE EXCEPTION 'Wrong database or revision'; END IF;
END $$;
CREATE TABLE courier_pickup_agents (
    agent_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    agent_name VARCHAR(100) NOT NULL, 
    mobile_number VARCHAR(15) NOT NULL, 
    email VARCHAR(150), 
    vehicle_number VARCHAR(20), 
    agent_status VARCHAR(30) DEFAULT 'ACTIVE' NOT NULL, 
    availability_status VARCHAR(30) DEFAULT 'AVAILABLE' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (agent_id), 
    CONSTRAINT chk_courier_pickup_agent_status CHECK (agent_status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED')), 
    CONSTRAINT chk_courier_pickup_agent_availability CHECK (availability_status IN ('AVAILABLE', 'BUSY', 'OFFLINE')), 
    CONSTRAINT uq_courier_pickup_agent_email UNIQUE (email), 
    CONSTRAINT uq_courier_pickup_agent_mobile UNIQUE (mobile_number)
);

CREATE TABLE gift_card_brands (
    brand_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    brand_name VARCHAR(100) NOT NULL, 
    brand_logo_url VARCHAR(500), 
    description VARCHAR(500), 
    is_active BOOLEAN DEFAULT true NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (brand_id), 
    UNIQUE (brand_name)
);

CREATE TABLE support_agents (
    agent_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    agent_name VARCHAR(150) NOT NULL, 
    designation VARCHAR(100), 
    specialist_category VARCHAR(100), 
    mobile_number VARCHAR(15), 
    is_verified BOOLEAN DEFAULT false NOT NULL, 
    availability_status VARCHAR(30) DEFAULT 'OFFLINE' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (agent_id)
);

CREATE TABLE beneficiaries (
    beneficiary_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    customer_id BIGINT NOT NULL, 
    beneficiary_name VARCHAR(150) NOT NULL, 
    upi_id VARCHAR(100), 
    mobile_number VARCHAR(15), 
    bank_name VARCHAR(100), 
    account_number_last4 CHAR(4), 
    ifsc_code VARCHAR(11), 
    beneficiary_type VARCHAR(30), 
    is_favorite BOOLEAN DEFAULT false NOT NULL, 
    beneficiary_status VARCHAR(20) DEFAULT 'ACTIVE' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (beneficiary_id), 
    CONSTRAINT fk_beneficiary_customer FOREIGN KEY(customer_id) REFERENCES customers (customer_id)
);

CREATE INDEX idx_beneficiary_customer ON beneficiaries (customer_id);

CREATE TABLE courier_shipments (
    shipment_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    customer_id BIGINT NOT NULL, 
    awb_number VARCHAR(50) NOT NULL, 
    shipment_type VARCHAR(30) NOT NULL, 
    shipment_status VARCHAR(30) DEFAULT 'BOOKED' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (shipment_id), 
    CONSTRAINT chk_courier_shipment_status CHECK (shipment_status IN ('BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED')), 
    CONSTRAINT chk_courier_shipment_type CHECK (shipment_type IN ('STANDARD', 'EXPRESS')), 
    CONSTRAINT fk_courier_shipment_customer FOREIGN KEY(customer_id) REFERENCES customers (customer_id), 
    CONSTRAINT uq_courier_shipment_awb UNIQUE (awb_number)
);

CREATE INDEX idx_courier_shipment_customer ON courier_shipments (customer_id);

CREATE INDEX idx_courier_shipment_status ON courier_shipments (shipment_status);

CREATE TABLE gift_card_bulk_orders (
    bulk_order_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    customer_id BIGINT NOT NULL, 
    company_name VARCHAR(150) NOT NULL, 
    contact_person VARCHAR(150) NOT NULL, 
    contact_email VARCHAR(150) NOT NULL, 
    contact_mobile VARCHAR(15) NOT NULL, 
    expected_quantity INTEGER NOT NULL, 
    branding_required BOOLEAN DEFAULT false NOT NULL, 
    gst_invoice_required BOOLEAN DEFAULT true NOT NULL, 
    additional_rebate NUMERIC(5, 2), 
    estimated_total_amount NUMERIC(12, 2), 
    order_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (bulk_order_id), 
    FOREIGN KEY(customer_id) REFERENCES customers (customer_id)
);

CREATE TABLE gift_card_orders (
    order_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    customer_id BIGINT NOT NULL, 
    order_number VARCHAR(50) NOT NULL, 
    recipient_name VARCHAR(150) NOT NULL, 
    recipient_email VARCHAR(150) NOT NULL, 
    recipient_mobile VARCHAR(15) NOT NULL, 
    occasion VARCHAR(50), 
    greeting_message VARCHAR(500), 
    personalized_gifting BOOLEAN DEFAULT false NOT NULL, 
    delivery_type VARCHAR(30) NOT NULL, 
    scheduled_delivery_at TIMESTAMP WITHOUT TIME ZONE, 
    quantity INTEGER DEFAULT 1 NOT NULL, 
    subtotal NUMERIC(12, 2) NOT NULL, 
    brand_discount NUMERIC(12, 2) DEFAULT 0 NOT NULL, 
    coupon_discount NUMERIC(12, 2) DEFAULT 0 NOT NULL, 
    convenience_fee NUMERIC(12, 2) DEFAULT 0 NOT NULL, 
    sms_fee NUMERIC(12, 2) DEFAULT 0 NOT NULL, 
    total_savings NUMERIC(12, 2) DEFAULT 0 NOT NULL, 
    net_payable NUMERIC(12, 2) NOT NULL, 
    payment_method VARCHAR(50) NOT NULL, 
    payment_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    order_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (order_id), 
    FOREIGN KEY(customer_id) REFERENCES customers (customer_id), 
    UNIQUE (order_number)
);

CREATE TABLE gift_card_products (
    product_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    brand_id BIGINT NOT NULL, 
    product_name VARCHAR(150) NOT NULL, 
    description VARCHAR(500), 
    category VARCHAR(50) NOT NULL, 
    voucher_type VARCHAR(50) NOT NULL, 
    rating FLOAT, 
    is_active BOOLEAN DEFAULT true NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (product_id), 
    FOREIGN KEY(brand_id) REFERENCES gift_card_brands (brand_id)
);

CREATE TABLE notification_preferences (
    preference_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    customer_id BIGINT NOT NULL, 
    notification_type VARCHAR(50) NOT NULL, 
    is_enabled BOOLEAN DEFAULT true NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (preference_id), 
    CONSTRAINT fk_notification_preference_customer FOREIGN KEY(customer_id) REFERENCES customers (customer_id), 
    CONSTRAINT uq_customer_notification_type UNIQUE (customer_id, notification_type)
);

CREATE TABLE notifications (
    notification_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    customer_id BIGINT NOT NULL, 
    notification_title VARCHAR(150) NOT NULL, 
    notification_message TEXT NOT NULL, 
    notification_type VARCHAR(50) NOT NULL, 
    related_entity_type VARCHAR(50), 
    related_entity_id BIGINT, 
    is_read BOOLEAN DEFAULT false NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    read_at TIMESTAMP WITHOUT TIME ZONE, 
    PRIMARY KEY (notification_id), 
    CONSTRAINT fk_notification_customer FOREIGN KEY(customer_id) REFERENCES customers (customer_id)
);

CREATE INDEX idx_notifications_customer_date ON notifications (customer_id, created_at DESC);

CREATE INDEX idx_notifications_customer_read ON notifications (customer_id, is_read);

ALTER TABLE support_tickets ADD COLUMN agent_id BIGINT;

ALTER TABLE support_tickets ADD COLUMN resolution_summary VARCHAR(1000);

ALTER TABLE support_tickets ADD COLUMN closed_at TIMESTAMP WITHOUT TIME ZONE;

ALTER TABLE support_tickets ADD FOREIGN KEY(agent_id) REFERENCES support_agents (agent_id);

CREATE TABLE wallet_accounts (
    wallet_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    customer_id BIGINT NOT NULL, 
    wallet_balance NUMERIC(15, 2) DEFAULT 0 NOT NULL, 
    monthly_limit NUMERIC(15, 2), 
    auto_top_up_enabled BOOLEAN DEFAULT false NOT NULL, 
    auto_top_up_amount NUMERIC(15, 2), 
    wallet_status VARCHAR(20) DEFAULT 'ACTIVE' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (wallet_id), 
    CONSTRAINT chk_wallet_balance CHECK (wallet_balance >= 0), 
    CONSTRAINT fk_wallet_customer FOREIGN KEY(customer_id) REFERENCES customers (customer_id), 
    CONSTRAINT wallet_accounts_customer_id_key UNIQUE (customer_id)
);

ALTER TABLE bank_accounts ADD COLUMN customer_id BIGINT;

ALTER TABLE bank_accounts ADD COLUMN upi_id VARCHAR(100);

ALTER TABLE bank_accounts ADD COLUMN available_balance NUMERIC(15, 2);

ALTER TABLE bank_accounts ADD COLUMN daily_transfer_limit NUMERIC(15, 2);

ALTER TABLE bank_accounts ADD COLUMN account_status VARCHAR(20);

ALTER TABLE bank_accounts ADD FOREIGN KEY(customer_id) REFERENCES customers (customer_id);

CREATE INDEX ix_bank_accounts_customer_id ON bank_accounts (customer_id);

CREATE TABLE courier_delivery_addresses (
    delivery_address_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    recipient_name VARCHAR(100) NOT NULL, 
    recipient_phone VARCHAR(15) NOT NULL, 
    address_line VARCHAR(255) NOT NULL, 
    city VARCHAR(100) NOT NULL, 
    state VARCHAR(100) NOT NULL, 
    pincode VARCHAR(10) NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (delivery_address_id), 
    CONSTRAINT fk_courier_delivery_address_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id), 
    CONSTRAINT uq_courier_delivery_address_shipment UNIQUE (shipment_id)
);

CREATE TABLE courier_delivery_details (
    delivery_detail_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    estimated_delivery_at TIMESTAMP WITHOUT TIME ZONE, 
    actual_delivery_at TIMESTAMP WITHOUT TIME ZONE, 
    received_by VARCHAR(100), 
    delivery_otp_verified BOOLEAN DEFAULT false NOT NULL, 
    proof_of_delivery_url VARCHAR(500), 
    delivery_remarks TEXT, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (delivery_detail_id), 
    CONSTRAINT fk_courier_delivery_detail_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id), 
    CONSTRAINT uq_courier_delivery_detail_shipment UNIQUE (shipment_id)
);

CREATE TABLE courier_eway_bill_logs (
    eway_log_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    eway_bill_number VARCHAR(50), 
    eway_bill_date TIMESTAMP WITHOUT TIME ZONE, 
    valid_until TIMESTAMP WITHOUT TIME ZONE, 
    document_url VARCHAR(500), 
    verification_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    response_message TEXT, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (eway_log_id), 
    CONSTRAINT chk_courier_eway_verification_status CHECK (verification_status IN ('PENDING', 'VERIFIED', 'REJECTED', 'EXPIRED')), 
    CONSTRAINT fk_courier_eway_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id)
);

CREATE INDEX idx_courier_eway_shipment ON courier_eway_bill_logs (shipment_id);

CREATE TABLE courier_packages (
    package_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    package_category VARCHAR(50) NOT NULL, 
    weight_kg NUMERIC(10, 2) NOT NULL, 
    length_cm NUMERIC(10, 2) NOT NULL, 
    width_cm NUMERIC(10, 2) NOT NULL, 
    height_cm NUMERIC(10, 2) NOT NULL, 
    declared_value NUMERIC(12, 2) NOT NULL, 
    is_insured BOOLEAN DEFAULT false NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (package_id), 
    CONSTRAINT chk_courier_package_declared_value CHECK (declared_value >= 0), 
    CONSTRAINT chk_courier_package_dimensions CHECK (length_cm > 0 AND width_cm > 0 AND height_cm > 0), 
    CONSTRAINT chk_courier_package_weight CHECK (weight_kg > 0), 
    CONSTRAINT fk_courier_package_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id)
);

CREATE INDEX idx_courier_package_shipment ON courier_packages (shipment_id);

CREATE TABLE courier_pickup_addresses (
    pickup_address_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    contact_name VARCHAR(100) NOT NULL, 
    contact_phone VARCHAR(15) NOT NULL, 
    address_line VARCHAR(255) NOT NULL, 
    city VARCHAR(100) NOT NULL, 
    state VARCHAR(100) NOT NULL, 
    pincode VARCHAR(10) NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (pickup_address_id), 
    CONSTRAINT fk_courier_pickup_address_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id), 
    CONSTRAINT uq_courier_pickup_address_shipment UNIQUE (shipment_id)
);

CREATE INDEX idx_courier_pickup_address_shipment ON courier_pickup_addresses (shipment_id);

CREATE TABLE courier_pickup_assignments (
    assignment_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    agent_id BIGINT NOT NULL, 
    assigned_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    assignment_status VARCHAR(30) DEFAULT 'ASSIGNED' NOT NULL, 
    pickup_completed_at TIMESTAMP WITHOUT TIME ZONE, 
    remarks TEXT, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (assignment_id), 
    CONSTRAINT chk_courier_assignment_status CHECK (assignment_status IN ('ASSIGNED', 'ACCEPTED', 'PICKED_UP', 'COMPLETED', 'CANCELLED')), 
    CONSTRAINT fk_courier_assignment_agent FOREIGN KEY(agent_id) REFERENCES courier_pickup_agents (agent_id), 
    CONSTRAINT fk_courier_assignment_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id)
);

CREATE INDEX idx_courier_assignment_agent ON courier_pickup_assignments (agent_id);

CREATE INDEX idx_courier_assignment_shipment ON courier_pickup_assignments (shipment_id);

CREATE TABLE courier_pickup_schedules (
    schedule_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    pickup_date DATE NOT NULL, 
    time_window_start TIME WITHOUT TIME ZONE NOT NULL, 
    time_window_end TIME WITHOUT TIME ZONE NOT NULL, 
    pickup_status VARCHAR(30) DEFAULT 'SCHEDULED' NOT NULL, 
    rescheduled_at TIMESTAMP WITHOUT TIME ZONE, 
    cancellation_reason VARCHAR(255), 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (schedule_id), 
    CONSTRAINT chk_courier_pickup_status CHECK (pickup_status IN ('SCHEDULED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED')), 
    CONSTRAINT chk_courier_pickup_time_window CHECK (time_window_end > time_window_start), 
    CONSTRAINT fk_courier_pickup_schedule_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id)
);

CREATE INDEX idx_courier_pickup_schedule_date ON courier_pickup_schedules (pickup_date);

CREATE INDEX idx_courier_pickup_schedule_shipment ON courier_pickup_schedules (shipment_id);

CREATE TABLE courier_shipment_charges (
    charge_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    base_charge NUMERIC(12, 2) NOT NULL, 
    express_fee NUMERIC(12, 2) DEFAULT 0 NOT NULL, 
    insurance_charge NUMERIC(12, 2) DEFAULT 0 NOT NULL, 
    gst_amount NUMERIC(12, 2) DEFAULT 0 NOT NULL, 
    discount_amount NUMERIC(12, 2) DEFAULT 0 NOT NULL, 
    total_amount NUMERIC(12, 2) NOT NULL, 
    currency CHAR(3) DEFAULT 'INR' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (charge_id), 
    CONSTRAINT chk_courier_shipment_charge_amounts CHECK (base_charge >= 0 AND express_fee >= 0 AND insurance_charge >= 0 AND gst_amount >= 0 AND discount_amount >= 0 AND total_amount >= 0), 
    CONSTRAINT fk_courier_shipment_charge_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id), 
    CONSTRAINT uq_courier_shipment_charge_shipment UNIQUE (shipment_id)
);

CREATE TABLE courier_tracking_events (
    tracking_event_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    tracking_status VARCHAR(30) NOT NULL, 
    location VARCHAR(255), 
    description TEXT, 
    event_timestamp TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_by VARCHAR(100), 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (tracking_event_id), 
    CONSTRAINT chk_courier_tracking_status CHECK (tracking_status IN ('BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED')), 
    CONSTRAINT fk_courier_tracking_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id)
);

CREATE INDEX idx_courier_tracking_shipment_time ON courier_tracking_events (shipment_id, event_timestamp DESC);

CREATE TABLE courier_tracking_links (
    tracking_link_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    customer_id BIGINT NOT NULL, 
    token_hash VARCHAR(255) NOT NULL, 
    expires_at TIMESTAMP WITHOUT TIME ZONE, 
    is_active BOOLEAN DEFAULT true NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (tracking_link_id), 
    CONSTRAINT fk_courier_tracking_link_customer FOREIGN KEY(customer_id) REFERENCES customers (customer_id), 
    CONSTRAINT fk_courier_tracking_link_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id), 
    CONSTRAINT uq_courier_tracking_link_token_hash UNIQUE (token_hash)
);

CREATE INDEX idx_courier_tracking_link_customer ON courier_tracking_links (customer_id);

CREATE INDEX idx_courier_tracking_link_shipment ON courier_tracking_links (shipment_id);

CREATE TABLE courier_transit_disputes (
    dispute_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    customer_id BIGINT NOT NULL, 
    dispute_type VARCHAR(50) NOT NULL, 
    dispute_description TEXT NOT NULL, 
    dispute_status VARCHAR(30) DEFAULT 'OPEN' NOT NULL, 
    resolution_notes TEXT, 
    resolved_at TIMESTAMP WITHOUT TIME ZONE, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (dispute_id), 
    CONSTRAINT chk_courier_dispute_status CHECK (dispute_status IN ('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'REJECTED', 'CLOSED')), 
    CONSTRAINT fk_courier_dispute_customer FOREIGN KEY(customer_id) REFERENCES customers (customer_id), 
    CONSTRAINT fk_courier_dispute_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id)
);

CREATE INDEX idx_courier_dispute_customer ON courier_transit_disputes (customer_id);

CREATE INDEX idx_courier_dispute_shipment ON courier_transit_disputes (shipment_id);

CREATE TABLE gift_card_deliveries (
    delivery_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    order_id BIGINT NOT NULL, 
    delivery_method VARCHAR(30) NOT NULL, 
    recipient_email VARCHAR(150), 
    recipient_mobile VARCHAR(15), 
    scheduled_delivery_at TIMESTAMP WITHOUT TIME ZONE, 
    email_delivery_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    sms_delivery_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    delivered_at TIMESTAMP WITHOUT TIME ZONE, 
    retry_count BIGINT DEFAULT 0 NOT NULL, 
    last_error_message VARCHAR(500), 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (delivery_id), 
    FOREIGN KEY(order_id) REFERENCES gift_card_orders (order_id)
);

CREATE TABLE gift_card_denominations (
    denomination_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    product_id BIGINT NOT NULL, 
    denomination_amount NUMERIC(12, 2) NOT NULL, 
    is_custom_amount_allowed BOOLEAN DEFAULT false NOT NULL, 
    minimum_amount NUMERIC(12, 2), 
    maximum_amount NUMERIC(12, 2), 
    is_active BOOLEAN DEFAULT true NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (denomination_id), 
    FOREIGN KEY(product_id) REFERENCES gift_card_products (product_id)
);

CREATE TABLE gift_card_discounts (
    discount_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    brand_id BIGINT, 
    product_id BIGINT, 
    discount_name VARCHAR(150) NOT NULL, 
    discount_type VARCHAR(30) NOT NULL, 
    discount_value NUMERIC(12, 2) NOT NULL, 
    minimum_purchase_amount NUMERIC(12, 2), 
    maximum_discount_amount NUMERIC(12, 2), 
    coupon_code VARCHAR(50), 
    valid_from TIMESTAMP WITHOUT TIME ZONE, 
    valid_until TIMESTAMP WITHOUT TIME ZONE, 
    is_active BOOLEAN DEFAULT true NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (discount_id), 
    FOREIGN KEY(brand_id) REFERENCES gift_card_brands (brand_id), 
    FOREIGN KEY(product_id) REFERENCES gift_card_products (product_id), 
    UNIQUE (coupon_code)
);

CREATE TABLE support_call_requests (
    call_request_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    ticket_id BIGINT NOT NULL, 
    customer_id BIGINT NOT NULL, 
    agent_id BIGINT, 
    registered_mobile_number VARCHAR(15) NOT NULL, 
    request_type VARCHAR(30) DEFAULT 'IMMEDIATE_CALLBACK' NOT NULL, 
    callback_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    requested_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    completed_at TIMESTAMP WITHOUT TIME ZONE, 
    PRIMARY KEY (call_request_id), 
    FOREIGN KEY(agent_id) REFERENCES support_agents (agent_id), 
    FOREIGN KEY(customer_id) REFERENCES customers (customer_id), 
    FOREIGN KEY(ticket_id) REFERENCES support_tickets (ticket_id)
);

CREATE TABLE support_call_schedules (
    schedule_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    ticket_id BIGINT NOT NULL, 
    customer_id BIGINT NOT NULL, 
    scheduled_date DATE NOT NULL, 
    scheduled_time TIME WITHOUT TIME ZONE NOT NULL, 
    preferred_language VARCHAR(50) NOT NULL, 
    schedule_status VARCHAR(30) DEFAULT 'SCHEDULED' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (schedule_id), 
    FOREIGN KEY(customer_id) REFERENCES customers (customer_id), 
    FOREIGN KEY(ticket_id) REFERENCES support_tickets (ticket_id)
);

CREATE TABLE support_conversations (
    conversation_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    ticket_id BIGINT NOT NULL, 
    customer_id BIGINT NOT NULL, 
    agent_id BIGINT, 
    conversation_status VARCHAR(30) DEFAULT 'ACTIVE' NOT NULL, 
    started_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    ended_at TIMESTAMP WITHOUT TIME ZONE, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (conversation_id), 
    FOREIGN KEY(agent_id) REFERENCES support_agents (agent_id), 
    FOREIGN KEY(customer_id) REFERENCES customers (customer_id), 
    FOREIGN KEY(ticket_id) REFERENCES support_tickets (ticket_id)
);

CREATE TABLE support_escalations (
    escalation_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    ticket_id BIGINT NOT NULL, 
    escalated_by_agent_id BIGINT, 
    assigned_agent_id BIGINT, 
    escalation_reason TEXT NOT NULL, 
    escalation_level VARCHAR(30) DEFAULT 'LEVEL_1' NOT NULL, 
    escalation_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    escalated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    resolved_at TIMESTAMP WITHOUT TIME ZONE, 
    PRIMARY KEY (escalation_id), 
    FOREIGN KEY(assigned_agent_id) REFERENCES support_agents (agent_id), 
    FOREIGN KEY(escalated_by_agent_id) REFERENCES support_agents (agent_id), 
    FOREIGN KEY(ticket_id) REFERENCES support_tickets (ticket_id)
);

CREATE TABLE courier_handover_otps (
    handover_otp_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    shipment_id BIGINT NOT NULL, 
    assignment_id BIGINT NOT NULL, 
    otp_hash VARCHAR(255) NOT NULL, 
    expires_at TIMESTAMP WITHOUT TIME ZONE NOT NULL, 
    verified_at TIMESTAMP WITHOUT TIME ZONE, 
    attempt_count INTEGER DEFAULT 0 NOT NULL, 
    otp_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (handover_otp_id), 
    CONSTRAINT chk_courier_otp_status CHECK (otp_status IN ('PENDING', 'VERIFIED', 'EXPIRED', 'FAILED')), 
    CONSTRAINT chk_courier_otp_attempt_count CHECK (attempt_count >= 0), 
    CONSTRAINT fk_courier_handover_otp_assignment FOREIGN KEY(assignment_id) REFERENCES courier_pickup_assignments (assignment_id), 
    CONSTRAINT fk_courier_handover_otp_shipment FOREIGN KEY(shipment_id) REFERENCES courier_shipments (shipment_id)
);

CREATE INDEX idx_courier_handover_otp_assignment ON courier_handover_otps (assignment_id);

CREATE INDEX idx_courier_handover_otp_shipment ON courier_handover_otps (shipment_id);

CREATE TABLE gift_card_order_items (
    order_item_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    order_id BIGINT NOT NULL, 
    product_id BIGINT NOT NULL, 
    denomination_id BIGINT, 
    denomination_amount NUMERIC(12, 2) NOT NULL, 
    quantity INTEGER DEFAULT 1 NOT NULL, 
    unit_price NUMERIC(12, 2) NOT NULL, 
    total_price NUMERIC(12, 2) NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (order_item_id), 
    FOREIGN KEY(denomination_id) REFERENCES gift_card_denominations (denomination_id), 
    FOREIGN KEY(order_id) REFERENCES gift_card_orders (order_id), 
    FOREIGN KEY(product_id) REFERENCES gift_card_products (product_id)
);

ALTER TABLE payment_transactions ADD COLUMN customer_id BIGINT;

ALTER TABLE payment_transactions ADD COLUMN source_bank_account_id BIGINT;

ALTER TABLE payment_transactions ADD COLUMN source_wallet_id BIGINT;

ALTER TABLE payment_transactions ADD COLUMN beneficiary_id BIGINT;

ALTER TABLE payment_transactions ADD COLUMN transaction_type VARCHAR(50);

ALTER TABLE payment_transactions ADD COLUMN payment_mode VARCHAR(50);

ALTER TABLE payment_transactions ADD COLUMN transaction_direction VARCHAR(10);

ALTER TABLE payment_transactions ADD COLUMN payee_name VARCHAR(150);

ALTER TABLE payment_transactions ADD COLUMN payee_identifier VARCHAR(150);

ALTER TABLE payment_transactions ADD COLUMN purpose VARCHAR(255);

ALTER TABLE payment_transactions ADD COLUMN transaction_date TIMESTAMP WITHOUT TIME ZONE;

ALTER TABLE payment_transactions ADD COLUMN receipt_url VARCHAR(500);

ALTER TABLE payment_transactions ADD CONSTRAINT chk_transaction_direction CHECK (transaction_direction IN ('DEBIT', 'CREDIT'));

ALTER TABLE payment_transactions ADD FOREIGN KEY(beneficiary_id) REFERENCES beneficiaries (beneficiary_id);

ALTER TABLE payment_transactions ADD FOREIGN KEY(customer_id) REFERENCES customers (customer_id);

ALTER TABLE payment_transactions ADD FOREIGN KEY(source_bank_account_id) REFERENCES bank_accounts (bank_account_id);

ALTER TABLE payment_transactions ADD FOREIGN KEY(source_wallet_id) REFERENCES wallet_accounts (wallet_id);

CREATE INDEX idx_transaction_customer_date ON payment_transactions (customer_id, transaction_date DESC);

CREATE INDEX idx_transaction_status ON payment_transactions (transaction_status);

CREATE TABLE support_call_queue (
    queue_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    call_request_id BIGINT NOT NULL, 
    customer_id BIGINT NOT NULL, 
    agent_id BIGINT, 
    queue_position INTEGER NOT NULL, 
    estimated_wait_minutes INTEGER, 
    connection_status VARCHAR(30) DEFAULT 'WAITING' NOT NULL, 
    joined_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    connected_at TIMESTAMP WITHOUT TIME ZONE, 
    completed_at TIMESTAMP WITHOUT TIME ZONE, 
    PRIMARY KEY (queue_id), 
    FOREIGN KEY(agent_id) REFERENCES support_agents (agent_id), 
    FOREIGN KEY(call_request_id) REFERENCES support_call_requests (call_request_id), 
    FOREIGN KEY(customer_id) REFERENCES customers (customer_id)
);

CREATE TABLE support_messages (
    message_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    conversation_id BIGINT NOT NULL, 
    sender_type VARCHAR(20) NOT NULL, 
    sender_id BIGINT, 
    message_content TEXT NOT NULL, 
    message_status VARCHAR(20) DEFAULT 'SENT' NOT NULL, 
    sent_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    edited_at TIMESTAMP WITHOUT TIME ZONE, 
    PRIMARY KEY (message_id), 
    FOREIGN KEY(conversation_id) REFERENCES support_conversations (conversation_id)
);

CREATE TABLE bill_payments (
    bill_payment_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    transaction_id BIGINT NOT NULL, 
    bill_category VARCHAR(50) NOT NULL, 
    provider_name VARCHAR(150) NOT NULL, 
    consumer_reference VARCHAR(100), 
    registered_mobile VARCHAR(15), 
    billing_period VARCHAR(50), 
    due_date DATE, 
    bill_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (bill_payment_id), 
    CONSTRAINT fk_bill_transaction FOREIGN KEY(transaction_id) REFERENCES payment_transactions (transaction_id), 
    CONSTRAINT bill_payments_transaction_id_key UNIQUE (transaction_id)
);

CREATE INDEX idx_bill_category ON bill_payments (bill_category);

CREATE TABLE gift_card_vouchers (
    voucher_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    order_item_id BIGINT NOT NULL, 
    voucher_code_encrypted VARCHAR(500) NOT NULL, 
    voucher_code_hash VARCHAR(64) NOT NULL, 
    security_pin_encrypted VARCHAR(500), 
    voucher_value NUMERIC(12, 2) NOT NULL, 
    issued_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    valid_until TIMESTAMP WITHOUT TIME ZONE, 
    voucher_status VARCHAR(30) DEFAULT 'ACTIVE' NOT NULL, 
    is_revealed BOOLEAN DEFAULT false NOT NULL, 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (voucher_id), 
    FOREIGN KEY(order_item_id) REFERENCES gift_card_order_items (order_item_id), 
    UNIQUE (voucher_code_hash)
);

CREATE TABLE payment_authorizations (
    authorization_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    transaction_id BIGINT NOT NULL, 
    authorization_method VARCHAR(50), 
    authorization_status VARCHAR(30) DEFAULT 'PENDING' NOT NULL, 
    authorized_at TIMESTAMP WITHOUT TIME ZONE, 
    failure_reason VARCHAR(255), 
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (authorization_id), 
    CONSTRAINT fk_authorization_transaction FOREIGN KEY(transaction_id) REFERENCES payment_transactions (transaction_id), 
    UNIQUE (transaction_id)
);

CREATE TABLE support_attachments (
    attachment_id BIGINT GENERATED ALWAYS AS IDENTITY, 
    message_id BIGINT NOT NULL, 
    file_name VARCHAR(255) NOT NULL, 
    file_path VARCHAR(500) NOT NULL, 
    file_type VARCHAR(100), 
    file_size_bytes BIGINT, 
    uploaded_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL, 
    PRIMARY KEY (attachment_id), 
    FOREIGN KEY(message_id) REFERENCES support_messages (message_id)
);


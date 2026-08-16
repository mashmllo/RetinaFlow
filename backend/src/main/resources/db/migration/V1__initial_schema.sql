create table app_user (
    id uuid primary key,
    email varchar(320) not null unique,
    password_hash varchar(255) not null,
    display_name varchar(120) not null,
    application_role varchar(32) not null,
    medical_rank varchar(32),
    active boolean not null,
    created_at timestamptz not null,
    updated_at timestamptz not null,
    constraint chk_user_medical_rank check (
        (application_role = 'CLINICIAN' and medical_rank is not null)
        or (application_role <> 'CLINICIAN' and medical_rank is null)
    )
);

create table patient (
    id uuid primary key,
    patient_code varchar(24) not null unique,
    synthetic_name varchar(120) not null,
    date_of_birth date,
    sex varchar(32),
    notes text,
    created_by uuid not null references app_user(id),
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create table screening_case (
    id uuid primary key,
    case_code varchar(24) not null unique,
    patient_id uuid not null references patient(id),
    status varchar(40) not null,
    required_signoff_rank varchar(32) not null,
    current_reviewer_id uuid references app_user(id),
    lock_version bigint not null default 0,
    created_by uuid not null references app_user(id),
    submitted_at timestamptz,
    signed_off_at timestamptz,
    closed_at timestamptz,
    created_at timestamptz not null,
    updated_at timestamptz not null
);

create index idx_screening_case_patient on screening_case(patient_id);
create index idx_screening_case_queue on screening_case(status, required_signoff_rank);

create table audit_event (
    id uuid primary key,
    case_id uuid references screening_case(id),
    actor_id uuid references app_user(id),
    actor_type varchar(20) not null,
    event_type varchar(80) not null,
    entity_type varchar(80) not null,
    entity_id uuid not null,
    details text,
    correlation_id varchar(80) not null,
    occurred_at timestamptz not null
);

create index idx_audit_event_case_time on audit_event(case_id, occurred_at);
create index idx_audit_event_correlation on audit_event(correlation_id);

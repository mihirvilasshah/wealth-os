export type Json = string | number | boolean | null | {
    [key: string]: Json | undefined;
} | Json[];
export type Database = {
    "graphql_public": {
        Tables: {
            [_ in never]: never;
        };
        Views: {
            [_ in never]: never;
        };
        Functions: {
            "graphql": {
                Args: {
                    "extensions"?: Json;
                    "operationName"?: string;
                    "query"?: string;
                    "variables"?: Json;
                };
                Returns: Json;
            };
        };
        Enums: {
            [_ in never]: never;
        };
        CompositeTypes: {
            [_ in never]: never;
        };
    };
    "public": {
        Tables: {
            "asset_categories": {
                Row: {
                    "id": string;
                    "is_investment": boolean;
                    "kind": string;
                    "label": string;
                };
                ComputedFields: never;
                Insert: {
                    "id": string;
                    "is_investment"?: boolean;
                    "kind": string;
                    "label": string;
                };
                Update: {
                    "id"?: string;
                    "is_investment"?: boolean;
                    "kind"?: string;
                    "label"?: string;
                };
                Relationships: [
                ];
            };
            "asset_valuations": {
                Row: {
                    "amount": number;
                    "amount_text": string | null;
                    "asset_id": string;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "portfolio_id": string;
                    "source": string;
                    "verified_by": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount": number;
                    "amount_text"?: never;
                    "asset_id": string;
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "portfolio_id": string;
                    "source": string;
                    "verified_by"?: string;
                };
                Update: {
                    "amount"?: number;
                    "amount_text"?: never;
                    "asset_id"?: string;
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "portfolio_id"?: string;
                    "source"?: string;
                    "verified_by"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "asset_valuations_asset_id_portfolio_id_fkey";
                        columns: [
                            "asset_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "assets";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "asset_valuations_verified_by_fkey";
                        columns: [
                            "verified_by"
                        ];
                        isOneToOne: false;
                        referencedRelation: "profiles";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "assets": {
                Row: {
                    "archived_at": string | null;
                    "category_id": string;
                    "created_at": string;
                    "currency": string;
                    "id": string;
                    "kind": string;
                    "name": string;
                    "portfolio_id": string;
                    "record_mode": string;
                    "source_label": string;
                };
                ComputedFields: never;
                Insert: {
                    "archived_at"?: string | null;
                    "category_id": string;
                    "created_at"?: string;
                    "currency"?: string;
                    "id"?: string;
                    "kind": string;
                    "name": string;
                    "portfolio_id": string;
                    "record_mode"?: string;
                    "source_label": string;
                };
                Update: {
                    "archived_at"?: string | null;
                    "category_id"?: string;
                    "created_at"?: string;
                    "currency"?: string;
                    "id"?: string;
                    "kind"?: string;
                    "name"?: string;
                    "portfolio_id"?: string;
                    "record_mode"?: string;
                    "source_label"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "assets_category_id_kind_fkey";
                        columns: [
                            "category_id",
                            "kind"
                        ];
                        isOneToOne: false;
                        referencedRelation: "asset_categories";
                        referencedColumns: [
                            "id",
                            "kind"
                        ];
                    },
                    {
                        foreignKeyName: "assets_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "audit_logs": {
                Row: {
                    "actor_id": string;
                    "created_at": string;
                    "entity_id": string;
                    "entity_table": string;
                    "id": number;
                    "operation": string;
                    "portfolio_id": string;
                };
                ComputedFields: never;
                Insert: {
                    "actor_id": string;
                    "created_at"?: string;
                    "entity_id": string;
                    "entity_table": string;
                    "id"?: never;
                    "operation": string;
                    "portfolio_id": string;
                };
                Update: {
                    "actor_id"?: string;
                    "created_at"?: string;
                    "entity_id"?: string;
                    "entity_table"?: string;
                    "id"?: never;
                    "operation"?: string;
                    "portfolio_id"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "audit_logs_actor_id_fkey";
                        columns: [
                            "actor_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "profiles";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "audit_logs_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "exchange_rates": {
                Row: {
                    "created_at": string;
                    "currency": string;
                    "effective_on": string;
                    "id": string;
                    "portfolio_id": string;
                    "rate": number;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "currency": string;
                    "effective_on": string;
                    "id"?: string;
                    "portfolio_id": string;
                    "rate": number;
                    "source": string;
                };
                Update: {
                    "created_at"?: string;
                    "currency"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "portfolio_id"?: string;
                    "rate"?: number;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "exchange_rates_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "import_jobs": {
                Row: {
                    "created_at": string;
                    "draft": NonNullable<Json>;
                    "id": string;
                    "imported_count": number;
                    "portfolio_id": string;
                    "source": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "draft": NonNullable<Json>;
                    "id"?: string;
                    "imported_count"?: number;
                    "portfolio_id": string;
                    "source": string;
                    "status": string;
                };
                Update: {
                    "created_at"?: string;
                    "draft"?: NonNullable<Json>;
                    "id"?: string;
                    "imported_count"?: number;
                    "portfolio_id"?: string;
                    "source"?: string;
                    "status"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "import_jobs_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "instruments": {
                Row: {
                    "category_id": string;
                    "created_at": string;
                    "currency": string;
                    "id": string;
                    "identifier": string;
                    "name": string;
                    "portfolio_id": string;
                };
                ComputedFields: never;
                Insert: {
                    "category_id": string;
                    "created_at"?: string;
                    "currency": string;
                    "id"?: string;
                    "identifier": string;
                    "name": string;
                    "portfolio_id": string;
                };
                Update: {
                    "category_id"?: string;
                    "created_at"?: string;
                    "currency"?: string;
                    "id"?: string;
                    "identifier"?: string;
                    "name"?: string;
                    "portfolio_id"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "instruments_category_id_fkey";
                        columns: [
                            "category_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "asset_categories";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "instruments_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "integration_connections": {
                Row: {
                    "created_at": string;
                    "id": string;
                    "is_live_adapter": boolean;
                    "key_fingerprint": string | null;
                    "label": string;
                    "last_attempt_at": string | null;
                    "last_error_code": string | null;
                    "last_success_at": string | null;
                    "mode": string;
                    "portfolio_id": string;
                    "provider": string;
                    "record_count": number;
                    "scopes": (string)[];
                    "status": string;
                    "updated_at": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "id"?: string;
                    "is_live_adapter"?: boolean;
                    "key_fingerprint"?: string | null;
                    "label": string;
                    "last_attempt_at"?: string | null;
                    "last_error_code"?: string | null;
                    "last_success_at"?: string | null;
                    "mode": string;
                    "portfolio_id": string;
                    "provider": string;
                    "record_count"?: number;
                    "scopes"?: (string)[];
                    "status": string;
                    "updated_at"?: string;
                };
                Update: {
                    "created_at"?: string;
                    "id"?: string;
                    "is_live_adapter"?: boolean;
                    "key_fingerprint"?: string | null;
                    "label"?: string;
                    "last_attempt_at"?: string | null;
                    "last_error_code"?: string | null;
                    "last_success_at"?: string | null;
                    "mode"?: string;
                    "portfolio_id"?: string;
                    "provider"?: string;
                    "record_count"?: number;
                    "scopes"?: (string)[];
                    "status"?: string;
                    "updated_at"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "integration_connections_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "integration_credentials": {
                Row: {
                    "connection_id": string;
                    "created_at": string;
                    "encrypted_payload": string;
                    "fingerprint": string;
                    "id": string;
                    "key_version": number;
                    "nonce": string;
                    "portfolio_id": string;
                    "updated_at": string;
                };
                ComputedFields: never;
                Insert: {
                    "connection_id": string;
                    "created_at"?: string;
                    "encrypted_payload": string;
                    "fingerprint": string;
                    "id"?: string;
                    "key_version": number;
                    "nonce": string;
                    "portfolio_id": string;
                    "updated_at"?: string;
                };
                Update: {
                    "connection_id"?: string;
                    "created_at"?: string;
                    "encrypted_payload"?: string;
                    "fingerprint"?: string;
                    "id"?: string;
                    "key_version"?: number;
                    "nonce"?: string;
                    "portfolio_id"?: string;
                    "updated_at"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "integration_credentials_connection_id_portfolio_id_fkey";
                        columns: [
                            "connection_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "integration_connections";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "integration_observations": {
                Row: {
                    "connection_id": string;
                    "external_id": string;
                    "id": string;
                    "kind": string;
                    "observed_on": string;
                    "payload": NonNullable<Json>;
                    "portfolio_id": string;
                    "provider": string;
                    "recorded_at": string;
                    "source_ref": string;
                };
                ComputedFields: never;
                Insert: {
                    "connection_id": string;
                    "external_id": string;
                    "id"?: string;
                    "kind": string;
                    "observed_on": string;
                    "payload": NonNullable<Json>;
                    "portfolio_id": string;
                    "provider": string;
                    "recorded_at"?: string;
                    "source_ref": string;
                };
                Update: {
                    "connection_id"?: string;
                    "external_id"?: string;
                    "id"?: string;
                    "kind"?: string;
                    "observed_on"?: string;
                    "payload"?: NonNullable<Json>;
                    "portfolio_id"?: string;
                    "provider"?: string;
                    "recorded_at"?: string;
                    "source_ref"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "integration_observations_connection_id_portfolio_id_fkey";
                        columns: [
                            "connection_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "integration_connections";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "integration_sync_attempts": {
                Row: {
                    "completed_at": string | null;
                    "connection_id": string;
                    "cursor_value": string | null;
                    "error_code": string | null;
                    "id": string;
                    "payload": NonNullable<Json>;
                    "portfolio_id": string;
                    "record_count": number;
                    "started_at": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "completed_at"?: string | null;
                    "connection_id": string;
                    "cursor_value"?: string | null;
                    "error_code"?: string | null;
                    "id"?: string;
                    "payload"?: NonNullable<Json>;
                    "portfolio_id": string;
                    "record_count"?: number;
                    "started_at"?: string;
                    "status": string;
                };
                Update: {
                    "completed_at"?: string | null;
                    "connection_id"?: string;
                    "cursor_value"?: string | null;
                    "error_code"?: string | null;
                    "id"?: string;
                    "payload"?: NonNullable<Json>;
                    "portfolio_id"?: string;
                    "record_count"?: number;
                    "started_at"?: string;
                    "status"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "integration_sync_attempts_connection_id_portfolio_id_fkey";
                        columns: [
                            "connection_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "integration_connections";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "ledger_accounts": {
                Row: {
                    "created_at": string;
                    "currency": string;
                    "id": string;
                    "name": string;
                    "platform": string;
                    "portfolio_id": string;
                    "replaces_asset_id": string | null;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "currency": string;
                    "id"?: string;
                    "name": string;
                    "platform": string;
                    "portfolio_id": string;
                    "replaces_asset_id"?: string | null;
                };
                Update: {
                    "created_at"?: string;
                    "currency"?: string;
                    "id"?: string;
                    "name"?: string;
                    "platform"?: string;
                    "portfolio_id"?: string;
                    "replaces_asset_id"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "ledger_accounts_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "ledger_accounts_replaces_asset_id_portfolio_id_fkey";
                        columns: [
                            "replaces_asset_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "assets";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "ledger_postings": {
                Row: {
                    "account_id": string | null;
                    "bucket": string;
                    "commodity": string;
                    "id": number;
                    "portfolio_id": string;
                    "transaction_id": string;
                    "units": number;
                };
                ComputedFields: never;
                Insert: {
                    "account_id"?: string | null;
                    "bucket": string;
                    "commodity": string;
                    "id"?: never;
                    "portfolio_id": string;
                    "transaction_id": string;
                    "units": number;
                };
                Update: {
                    "account_id"?: string | null;
                    "bucket"?: string;
                    "commodity"?: string;
                    "id"?: never;
                    "portfolio_id"?: string;
                    "transaction_id"?: string;
                    "units"?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "ledger_postings_account_id_portfolio_id_fkey";
                        columns: [
                            "account_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "ledger_accounts";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "ledger_postings_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "ledger_postings_transaction_id_portfolio_id_fkey";
                        columns: [
                            "transaction_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "transaction_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "ledger_postings_transaction_id_portfolio_id_fkey";
                        columns: [
                            "transaction_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "transactions";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "market_prices": {
                Row: {
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "instrument_id": string;
                    "portfolio_id": string;
                    "price": number;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "instrument_id": string;
                    "portfolio_id": string;
                    "price": number;
                    "source": string;
                };
                Update: {
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "instrument_id"?: string;
                    "portfolio_id"?: string;
                    "price"?: number;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "market_prices_instrument_id_portfolio_id_fkey";
                        columns: [
                            "instrument_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "instruments";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "market_prices_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "portfolio_members": {
                Row: {
                    "created_at": string;
                    "portfolio_id": string;
                    "role": string;
                    "user_id": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "portfolio_id": string;
                    "role": string;
                    "user_id": string;
                };
                Update: {
                    "created_at"?: string;
                    "portfolio_id"?: string;
                    "role"?: string;
                    "user_id"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "portfolio_members_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "portfolio_members_user_id_fkey";
                        columns: [
                            "user_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "profiles";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "portfolio_snapshots": {
                Row: {
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "payload": NonNullable<Json>;
                    "portfolio_id": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "payload": NonNullable<Json>;
                    "portfolio_id": string;
                };
                Update: {
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "payload"?: NonNullable<Json>;
                    "portfolio_id"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "portfolio_snapshots_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "portfolios": {
                Row: {
                    "created_at": string;
                    "id": string;
                    "name": string;
                    "owner_id": string;
                    "reporting_currency": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "id"?: string;
                    "name": string;
                    "owner_id": string;
                    "reporting_currency"?: string;
                };
                Update: {
                    "created_at"?: string;
                    "id"?: string;
                    "name"?: string;
                    "owner_id"?: string;
                    "reporting_currency"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "portfolios_owner_id_fkey";
                        columns: [
                            "owner_id"
                        ];
                        isOneToOne: true;
                        referencedRelation: "profiles";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "profiles": {
                Row: {
                    "created_at": string;
                    "id": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "id": string;
                };
                Update: {
                    "created_at"?: string;
                    "id"?: string;
                };
                Relationships: [
                ];
            };
            "transactions": {
                Row: {
                    "account_id": string;
                    "actor_id": string;
                    "amount": number;
                    "created_at": string;
                    "external_id": string;
                    "fee": number;
                    "fee_quantity": number;
                    "id": string;
                    "import_job_id": string;
                    "instrument_id": string | null;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "quantity": number;
                    "receive_amount": number;
                    "reverses_id": string | null;
                    "seq": number;
                    "source": string;
                    "to_account_id": string | null;
                };
                ComputedFields: never;
                Insert: {
                    "account_id": string;
                    "actor_id"?: string;
                    "amount"?: number;
                    "created_at"?: string;
                    "external_id": string;
                    "fee"?: number;
                    "fee_quantity"?: number;
                    "id"?: string;
                    "import_job_id": string;
                    "instrument_id"?: string | null;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "quantity"?: number;
                    "receive_amount"?: number;
                    "reverses_id"?: string | null;
                    "seq"?: never;
                    "source": string;
                    "to_account_id"?: string | null;
                };
                Update: {
                    "account_id"?: string;
                    "actor_id"?: string;
                    "amount"?: number;
                    "created_at"?: string;
                    "external_id"?: string;
                    "fee"?: number;
                    "fee_quantity"?: number;
                    "id"?: string;
                    "import_job_id"?: string;
                    "instrument_id"?: string | null;
                    "kind"?: string;
                    "occurred_on"?: string;
                    "portfolio_id"?: string;
                    "quantity"?: number;
                    "receive_amount"?: number;
                    "reverses_id"?: string | null;
                    "seq"?: never;
                    "source"?: string;
                    "to_account_id"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "transactions_account_id_portfolio_id_fkey";
                        columns: [
                            "account_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "ledger_accounts";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_actor_id_fkey";
                        columns: [
                            "actor_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "profiles";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_import_job_id_fkey";
                        columns: [
                            "import_job_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "import_jobs";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_instrument_id_portfolio_id_fkey";
                        columns: [
                            "instrument_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "instruments";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_reverses_id_portfolio_id_fkey";
                        columns: [
                            "reverses_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "transaction_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_reverses_id_portfolio_id_fkey";
                        columns: [
                            "reverses_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "transactions";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_to_account_id_portfolio_id_fkey";
                        columns: [
                            "to_account_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "ledger_accounts";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
        };
        Views: {
            "current_asset_valuations": {
                Row: {
                    "amount_text": string | null;
                    "asset_id": string;
                    "created_at": string;
                    "effective_on": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Relationships: [
                    {
                        foreignKeyName: "asset_valuations_asset_id_portfolio_id_fkey";
                        columns: [
                            "asset_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "assets";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "fx_entries": {
                Row: {
                    "created_at": string;
                    "currency": string;
                    "effective_on": string;
                    "id": string;
                    "portfolio_id": string;
                    "rate": string | null;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string | null;
                    "currency"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "portfolio_id"?: string | null;
                    "rate"?: never;
                    "source"?: string | null;
                };
                Update: {
                    "created_at"?: string | null;
                    "currency"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "portfolio_id"?: string | null;
                    "rate"?: never;
                    "source"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "exchange_rates_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "price_entries": {
                Row: {
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "instrument_id": string;
                    "portfolio_id": string;
                    "price": string | null;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "instrument_id"?: string | null;
                    "portfolio_id"?: string | null;
                    "price"?: never;
                    "source"?: string | null;
                };
                Update: {
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "instrument_id"?: string | null;
                    "portfolio_id"?: string | null;
                    "price"?: never;
                    "source"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "market_prices_instrument_id_portfolio_id_fkey";
                        columns: [
                            "instrument_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "instruments";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "market_prices_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "transaction_entries": {
                Row: {
                    "account_id": string;
                    "amount": string | null;
                    "created_at": string;
                    "external_id": string;
                    "fee": string | null;
                    "fee_quantity": string | null;
                    "id": string;
                    "instrument_id": string | null;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "quantity": string | null;
                    "receive_amount": string | null;
                    "reverses_id": string | null;
                    "seq": number;
                    "source": string;
                    "to_account_id": string | null;
                };
                ComputedFields: never;
                Insert: {
                    "account_id"?: string | null;
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "fee_quantity"?: never;
                    "id"?: string | null;
                    "instrument_id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "quantity"?: never;
                    "receive_amount"?: never;
                    "reverses_id"?: string | null;
                    "seq"?: number | null;
                    "source"?: string | null;
                    "to_account_id"?: string | null;
                };
                Update: {
                    "account_id"?: string | null;
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "fee_quantity"?: never;
                    "id"?: string | null;
                    "instrument_id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "quantity"?: never;
                    "receive_amount"?: never;
                    "reverses_id"?: string | null;
                    "seq"?: number | null;
                    "source"?: string | null;
                    "to_account_id"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "transactions_account_id_portfolio_id_fkey";
                        columns: [
                            "account_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "ledger_accounts";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_instrument_id_portfolio_id_fkey";
                        columns: [
                            "instrument_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "instruments";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_reverses_id_portfolio_id_fkey";
                        columns: [
                            "reverses_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "transaction_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_reverses_id_portfolio_id_fkey";
                        columns: [
                            "reverses_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "transactions";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "transactions_to_account_id_portfolio_id_fkey";
                        columns: [
                            "to_account_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "ledger_accounts";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
        };
        Functions: {
            "add_manual_valuation": {
                Args: {
                    "target_asset": string;
                    "target_portfolio": string;
                    "valuation_amount": string;
                    "valuation_date": string;
                    "valuation_source": string;
                };
                Returns: undefined;
            };
            "capture_portfolio_snapshot": {
                Args: {
                    "snapshot_date": string;
                    "target": string;
                };
                Returns: string;
            };
            "create_integration_connection": {
                Args: {
                    "label": string;
                    "mode": string;
                    "provider": string;
                    "scopes": (string)[];
                    "target": string;
                };
                Returns: string;
            };
            "create_ledger_entity": {
                Args: {
                    "data": Json;
                    "entity_kind": string;
                    "target": string;
                };
                Returns: string;
            };
            "create_manual_asset": {
                Args: {
                    "asset_kind": string;
                    "asset_name": string;
                    "category": string;
                    "platform_label": string;
                    "target_portfolio": string;
                    "valuation_amount"?: string;
                    "valuation_date"?: string;
                    "valuation_source"?: string;
                };
                Returns: string;
            };
            "create_portfolio": {
                Args: {
                    "portfolio_name": string;
                };
                Returns: string;
            };
            "disconnect_integration": {
                Args: {
                    "connection": string;
                    "target": string;
                };
                Returns: undefined;
            };
            "get_integration_secret": {
                Args: {
                    "connection": string;
                    "target": string;
                };
                Returns: {
                    "ciphertext": string;
                    "fingerprint": string;
                    "key_version": number;
                    "nonce": string;
                }[];
            };
            "post_ledger_events": {
                Args: {
                    "review_job"?: string;
                    "rows": Json;
                    "target": string;
                };
                Returns: number;
            };
            "record_integration_attempt": {
                Args: {
                    "attempt_status": string;
                    "connection": string;
                    "cursor_value": string;
                    "error_code": string;
                    "observation_payload": Json;
                    "record_count": number;
                    "target": string;
                };
                Returns: string;
            };
            "record_integration_observations": {
                Args: {
                    "connection": string;
                    "observations": Json;
                    "observed_on": string;
                    "target": string;
                };
                Returns: number;
            };
            "save_observation": {
                Args: {
                    "data": Json;
                    "observation_kind": string;
                    "target": string;
                };
                Returns: string;
            };
            "stage_ledger_import": {
                Args: {
                    "rows": Json;
                    "source_name": string;
                    "target": string;
                };
                Returns: string;
            };
            "store_integration_secret": {
                Args: {
                    "ciphertext": string;
                    "connection": string;
                    "fingerprint": string;
                    "key_version": number;
                    "nonce": string;
                    "target": string;
                };
                Returns: undefined;
            };
        };
        Enums: {
            [_ in never]: never;
        };
        CompositeTypes: {
            [_ in never]: never;
        };
    };
};
type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;
type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];
export type Tables<DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) | {
    schema: keyof DatabaseWithoutInternals;
}, TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] & DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"]) : never = never> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] & DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
    Row: infer R;
} ? R : never : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"]) ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
    Row: infer R;
} ? R : never : never;
export type TablesInsert<DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | {
    schema: keyof DatabaseWithoutInternals;
}, TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] : never = never> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
    Insert: infer I;
} ? I : never : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
    Insert: infer I;
} ? I : never : never;
export type TablesUpdate<DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] | {
    schema: keyof DatabaseWithoutInternals;
}, TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] : never = never> = DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
    Update: infer U;
} ? U : never : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"] ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
    Update: infer U;
} ? U : never : never;
export type Enums<DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] | {
    schema: keyof DatabaseWithoutInternals;
}, EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"] : never = never> = DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName] : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"] ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions] : never;
export type CompositeTypes<PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"] | {
    schema: keyof DatabaseWithoutInternals;
}, CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"] : never = never> = PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
} ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName] : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"] ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions] : never;
export const Constants = {
    "graphql_public": {
        Enums: {}
    }, "public": {
        Enums: {}
    }
} as const;

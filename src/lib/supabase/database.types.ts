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
            "ai_consent": {
                Row: {
                    "consented_at": string;
                    "id": string;
                    "portfolio_id": string;
                    "provider": string;
                    "revoked_at": string | null;
                    "scope": (string)[];
                };
                ComputedFields: never;
                Insert: {
                    "consented_at"?: string;
                    "id"?: string;
                    "portfolio_id": string;
                    "provider": string;
                    "revoked_at"?: string | null;
                    "scope"?: (string)[];
                };
                Update: {
                    "consented_at"?: string;
                    "id"?: string;
                    "portfolio_id"?: string;
                    "provider"?: string;
                    "revoked_at"?: string | null;
                    "scope"?: (string)[];
                };
                Relationships: [
                    {
                        foreignKeyName: "ai_consent_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: true;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "ai_usage": {
                Row: {
                    "created_at": string;
                    "error_code": string | null;
                    "id": string;
                    "model": string;
                    "portfolio_id": string;
                    "prompt_chars": number;
                    "provider": string;
                    "response_chars": number;
                    "status": string;
                    "tool_names": (string)[];
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "error_code"?: string | null;
                    "id"?: string;
                    "model": string;
                    "portfolio_id": string;
                    "prompt_chars": number;
                    "provider": string;
                    "response_chars"?: number;
                    "status": string;
                    "tool_names"?: (string)[];
                };
                Update: {
                    "created_at"?: string;
                    "error_code"?: string | null;
                    "id"?: string;
                    "model"?: string;
                    "portfolio_id"?: string;
                    "prompt_chars"?: number;
                    "provider"?: string;
                    "response_chars"?: number;
                    "status"?: string;
                    "tool_names"?: (string)[];
                };
                Relationships: [
                    {
                        foreignKeyName: "ai_usage_portfolio_id_fkey";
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
            "alternative_events": {
                Row: {
                    "amount": number;
                    "created_at": string;
                    "external_id": string;
                    "fee": number;
                    "id": string;
                    "investment_id": string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount": number;
                    "created_at"?: string;
                    "external_id": string;
                    "fee"?: number;
                    "id"?: string;
                    "investment_id": string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "source": string;
                };
                Update: {
                    "amount"?: number;
                    "created_at"?: string;
                    "external_id"?: string;
                    "fee"?: number;
                    "id"?: string;
                    "investment_id"?: string;
                    "kind"?: string;
                    "occurred_on"?: string;
                    "portfolio_id"?: string;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "alternative_events_investment_id_portfolio_id_fkey";
                        columns: [
                            "investment_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "alternative_investment_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "alternative_events_investment_id_portfolio_id_fkey";
                        columns: [
                            "investment_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "alternative_investments";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "alternative_investments": {
                Row: {
                    "commitment": number;
                    "created_at": string;
                    "currency": string;
                    "id": string;
                    "issuer": string;
                    "kind": string;
                    "name": string;
                    "portfolio_id": string;
                    "source": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "commitment"?: number;
                    "created_at"?: string;
                    "currency": string;
                    "id"?: string;
                    "issuer": string;
                    "kind": string;
                    "name": string;
                    "portfolio_id": string;
                    "source": string;
                    "status"?: string;
                };
                Update: {
                    "commitment"?: number;
                    "created_at"?: string;
                    "currency"?: string;
                    "id"?: string;
                    "issuer"?: string;
                    "kind"?: string;
                    "name"?: string;
                    "portfolio_id"?: string;
                    "source"?: string;
                    "status"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "alternative_investments_portfolio_id_fkey";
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
            "alternative_valuations": {
                Row: {
                    "amount": number;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "investment_id": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount": number;
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "investment_id": string;
                    "portfolio_id": string;
                    "source": string;
                };
                Update: {
                    "amount"?: number;
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "investment_id"?: string;
                    "portfolio_id"?: string;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "alternative_valuations_investment_id_portfolio_id_fkey";
                        columns: [
                            "investment_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "alternative_investment_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "alternative_valuations_investment_id_portfolio_id_fkey";
                        columns: [
                            "investment_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "alternative_investments";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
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
            "mutual_fund_documents": {
                Row: {
                    "byte_size": number;
                    "created_at": string;
                    "extraction_error_code": string | null;
                    "extraction_method": string;
                    "id": string;
                    "mime_type": string;
                    "original_name": string;
                    "payload": NonNullable<Json>;
                    "portfolio_id": string;
                    "sha256": string;
                    "source": string;
                    "status": string;
                    "storage_path": string;
                    "updated_at": string;
                };
                ComputedFields: never;
                Insert: {
                    "byte_size": number;
                    "created_at"?: string;
                    "extraction_error_code"?: string | null;
                    "extraction_method": string;
                    "id"?: string;
                    "mime_type": string;
                    "original_name": string;
                    "payload"?: NonNullable<Json>;
                    "portfolio_id": string;
                    "sha256": string;
                    "source": string;
                    "status": string;
                    "storage_path": string;
                    "updated_at"?: string;
                };
                Update: {
                    "byte_size"?: number;
                    "created_at"?: string;
                    "extraction_error_code"?: string | null;
                    "extraction_method"?: string;
                    "id"?: string;
                    "mime_type"?: string;
                    "original_name"?: string;
                    "payload"?: NonNullable<Json>;
                    "portfolio_id"?: string;
                    "sha256"?: string;
                    "source"?: string;
                    "status"?: string;
                    "storage_path"?: string;
                    "updated_at"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "mutual_fund_documents_portfolio_id_fkey";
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
            "mutual_fund_folios": {
                Row: {
                    "account_label": string;
                    "created_at": string;
                    "folio_number": string;
                    "id": string;
                    "portfolio_id": string;
                    "scheme_id": string;
                    "source": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "account_label": string;
                    "created_at"?: string;
                    "folio_number": string;
                    "id"?: string;
                    "portfolio_id": string;
                    "scheme_id": string;
                    "source": string;
                    "status"?: string;
                };
                Update: {
                    "account_label"?: string;
                    "created_at"?: string;
                    "folio_number"?: string;
                    "id"?: string;
                    "portfolio_id"?: string;
                    "scheme_id"?: string;
                    "source"?: string;
                    "status"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "mutual_fund_folios_scheme_id_portfolio_id_fkey";
                        columns: [
                            "scheme_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "mutual_fund_schemes";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "mutual_fund_nav": {
                Row: {
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "nav": number;
                    "portfolio_id": string;
                    "scheme_id": string;
                    "source": string;
                    "source_ref": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "nav": number;
                    "portfolio_id": string;
                    "scheme_id": string;
                    "source": string;
                    "source_ref"?: string;
                };
                Update: {
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "nav"?: number;
                    "portfolio_id"?: string;
                    "scheme_id"?: string;
                    "source"?: string;
                    "source_ref"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "mutual_fund_nav_scheme_id_portfolio_id_fkey";
                        columns: [
                            "scheme_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "mutual_fund_schemes";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "mutual_fund_schemes": {
                Row: {
                    "amfi_code": string | null;
                    "category": string;
                    "created_at": string;
                    "fund_house": string;
                    "id": string;
                    "isin": string | null;
                    "name": string;
                    "plan": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "amfi_code"?: string | null;
                    "category": string;
                    "created_at"?: string;
                    "fund_house": string;
                    "id"?: string;
                    "isin"?: string | null;
                    "name": string;
                    "plan"?: string;
                    "portfolio_id": string;
                    "source": string;
                };
                Update: {
                    "amfi_code"?: string | null;
                    "category"?: string;
                    "created_at"?: string;
                    "fund_house"?: string;
                    "id"?: string;
                    "isin"?: string | null;
                    "name"?: string;
                    "plan"?: string;
                    "portfolio_id"?: string;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "mutual_fund_schemes_portfolio_id_fkey";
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
            "mutual_fund_transactions": {
                Row: {
                    "amount": number;
                    "created_at": string;
                    "external_id": string;
                    "fee": number;
                    "folio_id": string;
                    "id": string;
                    "import_job_id": string | null;
                    "kind": string;
                    "nav": number;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "source": string;
                    "units": number;
                };
                ComputedFields: never;
                Insert: {
                    "amount": number;
                    "created_at"?: string;
                    "external_id": string;
                    "fee"?: number;
                    "folio_id": string;
                    "id"?: string;
                    "import_job_id"?: string | null;
                    "kind": string;
                    "nav": number;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "source": string;
                    "units": number;
                };
                Update: {
                    "amount"?: number;
                    "created_at"?: string;
                    "external_id"?: string;
                    "fee"?: number;
                    "folio_id"?: string;
                    "id"?: string;
                    "import_job_id"?: string | null;
                    "kind"?: string;
                    "nav"?: number;
                    "occurred_on"?: string;
                    "portfolio_id"?: string;
                    "source"?: string;
                    "units"?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "mutual_fund_transactions_folio_id_portfolio_id_fkey";
                        columns: [
                            "folio_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "mutual_fund_folios";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "other_asset_events": {
                Row: {
                    "amount": number;
                    "created_at": string;
                    "external_id": string;
                    "fee": number;
                    "id": string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "position_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount": number;
                    "created_at"?: string;
                    "external_id": string;
                    "fee"?: number;
                    "id"?: string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "position_id": string;
                    "source": string;
                };
                Update: {
                    "amount"?: number;
                    "created_at"?: string;
                    "external_id"?: string;
                    "fee"?: number;
                    "id"?: string;
                    "kind"?: string;
                    "occurred_on"?: string;
                    "portfolio_id"?: string;
                    "position_id"?: string;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "other_asset_events_position_id_portfolio_id_fkey";
                        columns: [
                            "position_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "other_asset_position_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "other_asset_events_position_id_portfolio_id_fkey";
                        columns: [
                            "position_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "other_asset_positions";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "other_asset_observations": {
                Row: {
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "portfolio_id": string;
                    "position_id": string;
                    "source": string;
                    "value": number;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "portfolio_id": string;
                    "position_id": string;
                    "source": string;
                    "value": number;
                };
                Update: {
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "portfolio_id"?: string;
                    "position_id"?: string;
                    "source"?: string;
                    "value"?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "other_asset_observations_position_id_portfolio_id_fkey";
                        columns: [
                            "position_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "other_asset_position_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "other_asset_observations_position_id_portfolio_id_fkey";
                        columns: [
                            "position_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "other_asset_positions";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "other_asset_positions": {
                Row: {
                    "created_at": string;
                    "currency": string;
                    "id": string;
                    "institution": string;
                    "interest_rate": number;
                    "kind": string;
                    "maturity_on": string | null;
                    "name": string;
                    "portfolio_id": string;
                    "principal": number;
                    "quantity": number;
                    "source": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "currency": string;
                    "id"?: string;
                    "institution": string;
                    "interest_rate"?: number;
                    "kind": string;
                    "maturity_on"?: string | null;
                    "name": string;
                    "portfolio_id": string;
                    "principal"?: number;
                    "quantity"?: number;
                    "source": string;
                    "status"?: string;
                };
                Update: {
                    "created_at"?: string;
                    "currency"?: string;
                    "id"?: string;
                    "institution"?: string;
                    "interest_rate"?: number;
                    "kind"?: string;
                    "maturity_on"?: string | null;
                    "name"?: string;
                    "portfolio_id"?: string;
                    "principal"?: number;
                    "quantity"?: number;
                    "source"?: string;
                    "status"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "other_asset_positions_portfolio_id_fkey";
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
            "portfolio_alert_preferences": {
                Row: {
                    "enabled": boolean;
                    "id": string;
                    "maturity_days": number;
                    "portfolio_id": string;
                    "sync_stale_hours": number;
                    "updated_at": string;
                    "valuation_stale_days": number;
                };
                ComputedFields: never;
                Insert: {
                    "enabled"?: boolean;
                    "id"?: string;
                    "maturity_days"?: number;
                    "portfolio_id": string;
                    "sync_stale_hours"?: number;
                    "updated_at"?: string;
                    "valuation_stale_days"?: number;
                };
                Update: {
                    "enabled"?: boolean;
                    "id"?: string;
                    "maturity_days"?: number;
                    "portfolio_id"?: string;
                    "sync_stale_hours"?: number;
                    "updated_at"?: string;
                    "valuation_stale_days"?: number;
                };
                Relationships: [
                    {
                        foreignKeyName: "portfolio_alert_preferences_portfolio_id_fkey";
                        columns: [
                            "portfolio_id"
                        ];
                        isOneToOne: true;
                        referencedRelation: "portfolios";
                        referencedColumns: [
                            "id"
                        ];
                    }
                ];
            };
            "portfolio_alerts": {
                Row: {
                    "acknowledged_at": string | null;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "kind": string;
                    "message": string;
                    "portfolio_id": string;
                    "severity": string;
                    "source_ref": string | null;
                    "title": string;
                };
                ComputedFields: never;
                Insert: {
                    "acknowledged_at"?: string | null;
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "kind": string;
                    "message": string;
                    "portfolio_id": string;
                    "severity": string;
                    "source_ref"?: string | null;
                    "title": string;
                };
                Update: {
                    "acknowledged_at"?: string | null;
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "kind"?: string;
                    "message"?: string;
                    "portfolio_id"?: string;
                    "severity"?: string;
                    "source_ref"?: string | null;
                    "title"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "portfolio_alerts_portfolio_id_fkey";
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
            "properties": {
                Row: {
                    "acquired_on": string | null;
                    "acquisition_cost": number;
                    "address": string;
                    "area": number;
                    "area_unit": string;
                    "city": string;
                    "created_at": string;
                    "id": string;
                    "kind": string;
                    "name": string;
                    "portfolio_id": string;
                    "source": string;
                    "state": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "acquired_on"?: string | null;
                    "acquisition_cost"?: number;
                    "address": string;
                    "area": number;
                    "area_unit": string;
                    "city": string;
                    "created_at"?: string;
                    "id"?: string;
                    "kind": string;
                    "name": string;
                    "portfolio_id": string;
                    "source": string;
                    "state": string;
                    "status"?: string;
                };
                Update: {
                    "acquired_on"?: string | null;
                    "acquisition_cost"?: number;
                    "address"?: string;
                    "area"?: number;
                    "area_unit"?: string;
                    "city"?: string;
                    "created_at"?: string;
                    "id"?: string;
                    "kind"?: string;
                    "name"?: string;
                    "portfolio_id"?: string;
                    "source"?: string;
                    "state"?: string;
                    "status"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "properties_portfolio_id_fkey";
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
            "property_comparables": {
                Row: {
                    "address": string;
                    "area": number;
                    "area_unit": string;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "name": string;
                    "portfolio_id": string;
                    "price": number;
                    "property_id": string;
                    "source": string;
                    "transaction_type": string;
                };
                ComputedFields: never;
                Insert: {
                    "address": string;
                    "area": number;
                    "area_unit": string;
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "name": string;
                    "portfolio_id": string;
                    "price": number;
                    "property_id": string;
                    "source": string;
                    "transaction_type": string;
                };
                Update: {
                    "address"?: string;
                    "area"?: number;
                    "area_unit"?: string;
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "name"?: string;
                    "portfolio_id"?: string;
                    "price"?: number;
                    "property_id"?: string;
                    "source"?: string;
                    "transaction_type"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_comparables_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "properties";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_comparables_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "property_events": {
                Row: {
                    "amount": number;
                    "created_at": string;
                    "external_id": string;
                    "fee": number;
                    "id": string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "property_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount": number;
                    "created_at"?: string;
                    "external_id": string;
                    "fee"?: number;
                    "id"?: string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "property_id": string;
                    "source": string;
                };
                Update: {
                    "amount"?: number;
                    "created_at"?: string;
                    "external_id"?: string;
                    "fee"?: number;
                    "id"?: string;
                    "kind"?: string;
                    "occurred_on"?: string;
                    "portfolio_id"?: string;
                    "property_id"?: string;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_events_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "properties";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_events_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "property_loan_observations": {
                Row: {
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "loan_id": string;
                    "outstanding": number;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "loan_id": string;
                    "outstanding": number;
                    "portfolio_id": string;
                    "source": string;
                };
                Update: {
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "loan_id"?: string;
                    "outstanding"?: number;
                    "portfolio_id"?: string;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_loan_observations_loan_id_portfolio_id_fkey";
                        columns: [
                            "loan_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_loan_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_loan_observations_loan_id_portfolio_id_fkey";
                        columns: [
                            "loan_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_loans";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "property_loans": {
                Row: {
                    "account_identifier": string;
                    "created_at": string;
                    "current_outstanding": number;
                    "emi": number;
                    "id": string;
                    "interest_rate": number;
                    "lender": string;
                    "portfolio_id": string;
                    "principal": number;
                    "property_id": string;
                    "source": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "account_identifier": string;
                    "created_at"?: string;
                    "current_outstanding": number;
                    "emi"?: number;
                    "id"?: string;
                    "interest_rate": number;
                    "lender": string;
                    "portfolio_id": string;
                    "principal": number;
                    "property_id": string;
                    "source": string;
                    "status"?: string;
                };
                Update: {
                    "account_identifier"?: string;
                    "created_at"?: string;
                    "current_outstanding"?: number;
                    "emi"?: number;
                    "id"?: string;
                    "interest_rate"?: number;
                    "lender"?: string;
                    "portfolio_id"?: string;
                    "principal"?: number;
                    "property_id"?: string;
                    "source"?: string;
                    "status"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_loans_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "properties";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_loans_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "property_valuations": {
                Row: {
                    "amount": number;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "is_override": boolean;
                    "portfolio_id": string;
                    "property_id": string;
                    "source": string;
                    "valuation_type": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount": number;
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "is_override"?: boolean;
                    "portfolio_id": string;
                    "property_id": string;
                    "source": string;
                    "valuation_type": string;
                };
                Update: {
                    "amount"?: number;
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "is_override"?: boolean;
                    "portfolio_id"?: string;
                    "property_id"?: string;
                    "source"?: string;
                    "valuation_type"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_valuations_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "properties";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_valuations_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "retirement_accounts": {
                Row: {
                    "account_identifier": string;
                    "created_at": string;
                    "id": string;
                    "institution": string;
                    "kind": string;
                    "name": string;
                    "opened_on": string | null;
                    "portfolio_id": string;
                    "source": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "account_identifier": string;
                    "created_at"?: string;
                    "id"?: string;
                    "institution": string;
                    "kind": string;
                    "name": string;
                    "opened_on"?: string | null;
                    "portfolio_id": string;
                    "source": string;
                    "status"?: string;
                };
                Update: {
                    "account_identifier"?: string;
                    "created_at"?: string;
                    "id"?: string;
                    "institution"?: string;
                    "kind"?: string;
                    "name"?: string;
                    "opened_on"?: string | null;
                    "portfolio_id"?: string;
                    "source"?: string;
                    "status"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "retirement_accounts_portfolio_id_fkey";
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
            "retirement_balance_observations": {
                Row: {
                    "account_id": string;
                    "amount": number;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "account_id": string;
                    "amount": number;
                    "created_at"?: string;
                    "effective_on": string;
                    "id"?: string;
                    "portfolio_id": string;
                    "source": string;
                };
                Update: {
                    "account_id"?: string;
                    "amount"?: number;
                    "created_at"?: string;
                    "effective_on"?: string;
                    "id"?: string;
                    "portfolio_id"?: string;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "retirement_balance_observations_account_id_portfolio_id_fkey";
                        columns: [
                            "account_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "retirement_accounts";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "retirement_events": {
                Row: {
                    "account_id": string;
                    "amount": number;
                    "created_at": string;
                    "external_id": string;
                    "fee": number;
                    "id": string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "account_id": string;
                    "amount": number;
                    "created_at"?: string;
                    "external_id": string;
                    "fee"?: number;
                    "id"?: string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "source": string;
                };
                Update: {
                    "account_id"?: string;
                    "amount"?: number;
                    "created_at"?: string;
                    "external_id"?: string;
                    "fee"?: number;
                    "id"?: string;
                    "kind"?: string;
                    "occurred_on"?: string;
                    "portfolio_id"?: string;
                    "source"?: string;
                };
                Relationships: [
                    {
                        foreignKeyName: "retirement_events_account_id_portfolio_id_fkey";
                        columns: [
                            "account_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "retirement_accounts";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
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
            "alternative_event_entries": {
                Row: {
                    "amount": string | null;
                    "created_at": string;
                    "external_id": string;
                    "fee": string | null;
                    "id": string;
                    "investment_id": string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "id"?: string | null;
                    "investment_id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Update: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "id"?: string | null;
                    "investment_id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "alternative_events_investment_id_portfolio_id_fkey";
                        columns: [
                            "investment_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "alternative_investment_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "alternative_events_investment_id_portfolio_id_fkey";
                        columns: [
                            "investment_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "alternative_investments";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "alternative_investment_entries": {
                Row: {
                    "commitment": string | null;
                    "created_at": string;
                    "currency": string;
                    "id": string;
                    "issuer": string;
                    "kind": string;
                    "name": string;
                    "portfolio_id": string;
                    "source": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "commitment"?: never;
                    "created_at"?: string | null;
                    "currency"?: string | null;
                    "id"?: string | null;
                    "issuer"?: string | null;
                    "kind"?: string | null;
                    "name"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                    "status"?: string | null;
                };
                Update: {
                    "commitment"?: never;
                    "created_at"?: string | null;
                    "currency"?: string | null;
                    "id"?: string | null;
                    "issuer"?: string | null;
                    "kind"?: string | null;
                    "name"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                    "status"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "alternative_investments_portfolio_id_fkey";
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
            "alternative_valuation_entries": {
                Row: {
                    "amount": string | null;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "investment_id": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "investment_id"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Update: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "investment_id"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "alternative_valuations_investment_id_portfolio_id_fkey";
                        columns: [
                            "investment_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "alternative_investment_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "alternative_valuations_investment_id_portfolio_id_fkey";
                        columns: [
                            "investment_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "alternative_investments";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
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
            "mf_nav_entries": {
                Row: {
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "nav": string | null;
                    "portfolio_id": string;
                    "scheme_id": string;
                    "source": string;
                    "source_ref": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "nav"?: never;
                    "portfolio_id"?: string | null;
                    "scheme_id"?: string | null;
                    "source"?: string | null;
                    "source_ref"?: string | null;
                };
                Update: {
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "nav"?: never;
                    "portfolio_id"?: string | null;
                    "scheme_id"?: string | null;
                    "source"?: string | null;
                    "source_ref"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "mutual_fund_nav_scheme_id_portfolio_id_fkey";
                        columns: [
                            "scheme_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "mutual_fund_schemes";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "mf_transaction_entries": {
                Row: {
                    "amount": string | null;
                    "created_at": string;
                    "external_id": string;
                    "fee": string | null;
                    "folio_id": string;
                    "id": string;
                    "import_job_id": string | null;
                    "kind": string;
                    "nav": string | null;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "source": string;
                    "units": string | null;
                };
                ComputedFields: never;
                Insert: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "folio_id"?: string | null;
                    "id"?: string | null;
                    "import_job_id"?: string | null;
                    "kind"?: string | null;
                    "nav"?: never;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                    "units"?: never;
                };
                Update: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "folio_id"?: string | null;
                    "id"?: string | null;
                    "import_job_id"?: string | null;
                    "kind"?: string | null;
                    "nav"?: never;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                    "units"?: never;
                };
                Relationships: [
                    {
                        foreignKeyName: "mutual_fund_transactions_folio_id_portfolio_id_fkey";
                        columns: [
                            "folio_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "mutual_fund_folios";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "other_asset_event_entries": {
                Row: {
                    "amount": string | null;
                    "created_at": string;
                    "external_id": string;
                    "fee": string | null;
                    "id": string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "position_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "position_id"?: string | null;
                    "source"?: string | null;
                };
                Update: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "position_id"?: string | null;
                    "source"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "other_asset_events_position_id_portfolio_id_fkey";
                        columns: [
                            "position_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "other_asset_position_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "other_asset_events_position_id_portfolio_id_fkey";
                        columns: [
                            "position_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "other_asset_positions";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "other_asset_observation_entries": {
                Row: {
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "portfolio_id": string;
                    "position_id": string;
                    "source": string;
                    "value": string | null;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "portfolio_id"?: string | null;
                    "position_id"?: string | null;
                    "source"?: string | null;
                    "value"?: never;
                };
                Update: {
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "portfolio_id"?: string | null;
                    "position_id"?: string | null;
                    "source"?: string | null;
                    "value"?: never;
                };
                Relationships: [
                    {
                        foreignKeyName: "other_asset_observations_position_id_portfolio_id_fkey";
                        columns: [
                            "position_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "other_asset_position_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "other_asset_observations_position_id_portfolio_id_fkey";
                        columns: [
                            "position_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "other_asset_positions";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "other_asset_position_entries": {
                Row: {
                    "created_at": string;
                    "currency": string;
                    "id": string;
                    "institution": string;
                    "interest_rate": string | null;
                    "kind": string;
                    "maturity_on": string | null;
                    "name": string;
                    "portfolio_id": string;
                    "principal": string | null;
                    "quantity": string | null;
                    "source": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string | null;
                    "currency"?: string | null;
                    "id"?: string | null;
                    "institution"?: string | null;
                    "interest_rate"?: never;
                    "kind"?: string | null;
                    "maturity_on"?: string | null;
                    "name"?: string | null;
                    "portfolio_id"?: string | null;
                    "principal"?: never;
                    "quantity"?: never;
                    "source"?: string | null;
                    "status"?: string | null;
                };
                Update: {
                    "created_at"?: string | null;
                    "currency"?: string | null;
                    "id"?: string | null;
                    "institution"?: string | null;
                    "interest_rate"?: never;
                    "kind"?: string | null;
                    "maturity_on"?: string | null;
                    "name"?: string | null;
                    "portfolio_id"?: string | null;
                    "principal"?: never;
                    "quantity"?: never;
                    "source"?: string | null;
                    "status"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "other_asset_positions_portfolio_id_fkey";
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
            "property_comparable_entries": {
                Row: {
                    "address": string;
                    "area": string | null;
                    "area_unit": string;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "name": string;
                    "portfolio_id": string;
                    "price": string | null;
                    "property_id": string;
                    "source": string;
                    "transaction_type": string;
                };
                ComputedFields: never;
                Insert: {
                    "address"?: string | null;
                    "area"?: never;
                    "area_unit"?: string | null;
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "name"?: string | null;
                    "portfolio_id"?: string | null;
                    "price"?: never;
                    "property_id"?: string | null;
                    "source"?: string | null;
                    "transaction_type"?: string | null;
                };
                Update: {
                    "address"?: string | null;
                    "area"?: never;
                    "area_unit"?: string | null;
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "name"?: string | null;
                    "portfolio_id"?: string | null;
                    "price"?: never;
                    "property_id"?: string | null;
                    "source"?: string | null;
                    "transaction_type"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_comparables_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "properties";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_comparables_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "property_entries": {
                Row: {
                    "acquired_on": string | null;
                    "acquisition_cost": string | null;
                    "address": string;
                    "area": string | null;
                    "area_unit": string;
                    "city": string;
                    "created_at": string;
                    "id": string;
                    "kind": string;
                    "name": string;
                    "portfolio_id": string;
                    "source": string;
                    "state": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "acquired_on"?: string | null;
                    "acquisition_cost"?: never;
                    "address"?: string | null;
                    "area"?: never;
                    "area_unit"?: string | null;
                    "city"?: string | null;
                    "created_at"?: string | null;
                    "id"?: string | null;
                    "kind"?: string | null;
                    "name"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                    "state"?: string | null;
                    "status"?: string | null;
                };
                Update: {
                    "acquired_on"?: string | null;
                    "acquisition_cost"?: never;
                    "address"?: string | null;
                    "area"?: never;
                    "area_unit"?: string | null;
                    "city"?: string | null;
                    "created_at"?: string | null;
                    "id"?: string | null;
                    "kind"?: string | null;
                    "name"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                    "state"?: string | null;
                    "status"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "properties_portfolio_id_fkey";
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
            "property_event_entries": {
                Row: {
                    "amount": string | null;
                    "created_at": string;
                    "external_id": string;
                    "fee": string | null;
                    "id": string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "property_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "property_id"?: string | null;
                    "source"?: string | null;
                };
                Update: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "property_id"?: string | null;
                    "source"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_events_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "properties";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_events_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "property_loan_entries": {
                Row: {
                    "account_identifier": string;
                    "created_at": string;
                    "current_outstanding": string | null;
                    "emi": string | null;
                    "id": string;
                    "interest_rate": string | null;
                    "lender": string;
                    "portfolio_id": string;
                    "principal": string | null;
                    "property_id": string;
                    "source": string;
                    "status": string;
                };
                ComputedFields: never;
                Insert: {
                    "account_identifier"?: string | null;
                    "created_at"?: string | null;
                    "current_outstanding"?: never;
                    "emi"?: never;
                    "id"?: string | null;
                    "interest_rate"?: never;
                    "lender"?: string | null;
                    "portfolio_id"?: string | null;
                    "principal"?: never;
                    "property_id"?: string | null;
                    "source"?: string | null;
                    "status"?: string | null;
                };
                Update: {
                    "account_identifier"?: string | null;
                    "created_at"?: string | null;
                    "current_outstanding"?: never;
                    "emi"?: never;
                    "id"?: string | null;
                    "interest_rate"?: never;
                    "lender"?: string | null;
                    "portfolio_id"?: string | null;
                    "principal"?: never;
                    "property_id"?: string | null;
                    "source"?: string | null;
                    "status"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_loans_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "properties";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_loans_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "property_loan_observation_entries": {
                Row: {
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "loan_id": string;
                    "outstanding": string | null;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "loan_id"?: string | null;
                    "outstanding"?: never;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Update: {
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "loan_id"?: string | null;
                    "outstanding"?: never;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_loan_observations_loan_id_portfolio_id_fkey";
                        columns: [
                            "loan_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_loan_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_loan_observations_loan_id_portfolio_id_fkey";
                        columns: [
                            "loan_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_loans";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "property_valuation_entries": {
                Row: {
                    "amount": string | null;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "is_override": boolean;
                    "portfolio_id": string;
                    "property_id": string;
                    "source": string;
                    "valuation_type": string;
                };
                ComputedFields: never;
                Insert: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "is_override"?: boolean | null;
                    "portfolio_id"?: string | null;
                    "property_id"?: string | null;
                    "source"?: string | null;
                    "valuation_type"?: string | null;
                };
                Update: {
                    "amount"?: never;
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "is_override"?: boolean | null;
                    "portfolio_id"?: string | null;
                    "property_id"?: string | null;
                    "source"?: string | null;
                    "valuation_type"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "property_valuations_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "properties";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    },
                    {
                        foreignKeyName: "property_valuations_property_id_portfolio_id_fkey";
                        columns: [
                            "property_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "property_entries";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "retirement_balance_entries": {
                Row: {
                    "account_id": string;
                    "amount": string | null;
                    "created_at": string;
                    "effective_on": string;
                    "id": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "account_id"?: string | null;
                    "amount"?: never;
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Update: {
                    "account_id"?: string | null;
                    "amount"?: never;
                    "created_at"?: string | null;
                    "effective_on"?: string | null;
                    "id"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "retirement_balance_observations_account_id_portfolio_id_fkey";
                        columns: [
                            "account_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "retirement_accounts";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
                        ];
                    }
                ];
            };
            "retirement_event_entries": {
                Row: {
                    "account_id": string;
                    "amount": string | null;
                    "created_at": string;
                    "external_id": string;
                    "fee": string | null;
                    "id": string;
                    "kind": string;
                    "occurred_on": string;
                    "portfolio_id": string;
                    "source": string;
                };
                ComputedFields: never;
                Insert: {
                    "account_id"?: string | null;
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Update: {
                    "account_id"?: string | null;
                    "amount"?: never;
                    "created_at"?: string | null;
                    "external_id"?: string | null;
                    "fee"?: never;
                    "id"?: string | null;
                    "kind"?: string | null;
                    "occurred_on"?: string | null;
                    "portfolio_id"?: string | null;
                    "source"?: string | null;
                };
                Relationships: [
                    {
                        foreignKeyName: "retirement_events_account_id_portfolio_id_fkey";
                        columns: [
                            "account_id",
                            "portfolio_id"
                        ];
                        isOneToOne: false;
                        referencedRelation: "retirement_accounts";
                        referencedColumns: [
                            "id",
                            "portfolio_id"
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
            "add_mutual_fund_nav": {
                Args: {
                    "effective_on": string;
                    "nav": string;
                    "scheme": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "ai_usage_allowed": {
                Args: {
                    "request_limit": number;
                    "target": string;
                };
                Returns: boolean;
            };
            "capture_portfolio_snapshot": {
                Args: {
                    "snapshot_date": string;
                    "target": string;
                };
                Returns: string;
            };
            "create_alternative_investment": {
                Args: {
                    "commitment": string;
                    "currency": string;
                    "issuer": string;
                    "kind": string;
                    "name": string;
                    "source": string;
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
            "create_mutual_fund_folio": {
                Args: {
                    "account_label": string;
                    "folio_number": string;
                    "scheme": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "create_mutual_fund_scheme": {
                Args: {
                    "amfi_code": string;
                    "category": string;
                    "fund_house": string;
                    "isin": string;
                    "name": string;
                    "plan": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "create_other_asset_position": {
                Args: {
                    "currency": string;
                    "institution": string;
                    "interest_rate": string;
                    "kind": string;
                    "maturity_on": string;
                    "name": string;
                    "principal": string;
                    "quantity": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "create_portfolio": {
                Args: {
                    "portfolio_name": string;
                };
                Returns: string;
            };
            "create_property": {
                Args: {
                    "acquired_on": string;
                    "acquisition_cost": string;
                    "address": string;
                    "area": string;
                    "area_unit": string;
                    "city": string;
                    "kind": string;
                    "name": string;
                    "source": string;
                    "state": string;
                    "target": string;
                };
                Returns: string;
            };
            "create_property_loan": {
                Args: {
                    "account_identifier": string;
                    "current_outstanding": string;
                    "emi": string;
                    "interest_rate": string;
                    "lender": string;
                    "principal": string;
                    "property": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "create_retirement_account": {
                Args: {
                    "account_identifier": string;
                    "institution": string;
                    "kind": string;
                    "name": string;
                    "opened_on": string;
                    "source": string;
                    "target": string;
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
            "grant_ai_consent": {
                Args: {
                    "provider": string;
                    "target": string;
                };
                Returns: string;
            };
            "post_ledger_events": {
                Args: {
                    "review_job"?: string;
                    "rows": Json;
                    "target": string;
                };
                Returns: number;
            };
            "record_ai_usage": {
                Args: {
                    "error_code": string;
                    "model": string;
                    "prompt_chars": number;
                    "provider": string;
                    "response_chars": number;
                    "status": string;
                    "target": string;
                    "tool_names": (string)[];
                };
                Returns: boolean;
            };
            "record_alternative_event": {
                Args: {
                    "amount": string;
                    "external_id": string;
                    "fee": string;
                    "investment": string;
                    "kind": string;
                    "occurred_on": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "record_alternative_valuation": {
                Args: {
                    "amount": string;
                    "effective_on": string;
                    "investment": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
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
            "record_mutual_fund_document": {
                Args: {
                    "byte_size": number;
                    "extraction_error_code": string;
                    "extraction_method": string;
                    "mime_type": string;
                    "original_name": string;
                    "payload": Json;
                    "sha256": string;
                    "source": string;
                    "status": string;
                    "storage_path": string;
                    "target": string;
                };
                Returns: string;
            };
            "record_mutual_fund_transaction": {
                Args: {
                    "amount": string;
                    "external_id": string;
                    "fee": string;
                    "folio": string;
                    "kind": string;
                    "nav": string;
                    "occurred_on": string;
                    "source": string;
                    "target": string;
                    "units": string;
                };
                Returns: string;
            };
            "record_other_asset_event": {
                Args: {
                    "amount": string;
                    "external_id": string;
                    "fee": string;
                    "kind": string;
                    "occurred_on": string;
                    "position_id": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "record_other_asset_observation": {
                Args: {
                    "effective_on": string;
                    "position_id": string;
                    "source": string;
                    "target": string;
                    "value": string;
                };
                Returns: string;
            };
            "record_portfolio_alert": {
                Args: {
                    "effective_on": string;
                    "kind": string;
                    "message": string;
                    "severity": string;
                    "source_ref": string;
                    "target": string;
                    "title": string;
                };
                Returns: string;
            };
            "record_property_comparable": {
                Args: {
                    "address": string;
                    "area": string;
                    "area_unit": string;
                    "effective_on": string;
                    "name": string;
                    "price": string;
                    "property": string;
                    "source": string;
                    "target": string;
                    "transaction_type": string;
                };
                Returns: string;
            };
            "record_property_event": {
                Args: {
                    "amount": string;
                    "external_id": string;
                    "fee": string;
                    "kind": string;
                    "occurred_on": string;
                    "property": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "record_property_loan_observation": {
                Args: {
                    "effective_on": string;
                    "loan": string;
                    "outstanding": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "record_property_valuation": {
                Args: {
                    "amount": string;
                    "effective_on": string;
                    "is_override": boolean;
                    "property": string;
                    "source": string;
                    "target": string;
                    "valuation_type": string;
                };
                Returns: string;
            };
            "record_retirement_balance": {
                Args: {
                    "account": string;
                    "amount": string;
                    "effective_on": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "record_retirement_event": {
                Args: {
                    "account": string;
                    "amount": string;
                    "external_id": string;
                    "fee": string;
                    "kind": string;
                    "occurred_on": string;
                    "source": string;
                    "target": string;
                };
                Returns: string;
            };
            "revoke_ai_consent": {
                Args: {
                    "target": string;
                };
                Returns: undefined;
            };
            "save_alert_preferences": {
                Args: {
                    "enabled": boolean;
                    "maturity_days": number;
                    "sync_stale_hours": number;
                    "target": string;
                    "valuation_stale_days": number;
                };
                Returns: undefined;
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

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

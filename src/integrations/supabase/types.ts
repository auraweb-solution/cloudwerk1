export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      brandings: {
        Row: {
          accent_color: string
          brand_name: string
          created_at: string
          email_footer: string | null
          email_intro: string | null
          email_sender_name: string | null
          email_show_logo: boolean
          logo_url: string | null
          primary_color: string
          slug: string
          support_email: string | null
          updated_at: string
          user_id: string
          welcome_text: string | null
        }
        ComputedFields: never
        Insert: {
          accent_color?: string
          brand_name: string
          created_at?: string
          email_footer?: string | null
          email_intro?: string | null
          email_sender_name?: string | null
          email_show_logo?: boolean
          logo_url?: string | null
          primary_color?: string
          slug: string
          support_email?: string | null
          updated_at?: string
          user_id: string
          welcome_text?: string | null
        }
        Update: {
          accent_color?: string
          brand_name?: string
          created_at?: string
          email_footer?: string | null
          email_intro?: string | null
          email_sender_name?: string | null
          email_show_logo?: boolean
          logo_url?: string | null
          primary_color?: string
          slug?: string
          support_email?: string | null
          updated_at?: string
          user_id?: string
          welcome_text?: string | null
        }
        Relationships: []
      }
      file_events: {
        Row: {
          created_at: string
          event_type: string
          file_name: string | null
          id: string
          mime_type: string | null
          reason: string | null
          size_bytes: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          file_name?: string | null
          id?: string
          mime_type?: string | null
          reason?: string | null
          size_bytes?: number
          user_id: string
        }
        Update: {
          created_at?: string
          event_type?: string
          file_name?: string | null
          id?: string
          mime_type?: string | null
          reason?: string | null
          size_bytes?: number
          user_id?: string
        }
        Relationships: []
      }
      file_shares: {
        Row: {
          allow_download: boolean
          created_at: string
          expires_at: string | null
          file_id: string
          id: string
          last_accessed_at: string | null
          password_hash: string | null
          token: string
          user_id: string
          view_count: number
        }
        ComputedFields: never
        Insert: {
          allow_download?: boolean
          created_at?: string
          expires_at?: string | null
          file_id: string
          id?: string
          last_accessed_at?: string | null
          password_hash?: string | null
          token: string
          user_id: string
          view_count?: number
        }
        Update: {
          allow_download?: boolean
          created_at?: string
          expires_at?: string | null
          file_id?: string
          id?: string
          last_accessed_at?: string | null
          password_hash?: string | null
          token?: string
          user_id?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "file_shares_file_id_fkey"
            columns: ["file_id"]
            isOneToOne: false
            referencedRelation: "files"
            referencedColumns: ["id"]
          },
        ]
      }
      files: {
        Row: {
          created_at: string
          id: string
          mime_type: string | null
          name: string
          size_bytes: number
          storage_path: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mime_type?: string | null
          name: string
          size_bytes: number
          storage_path: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mime_type?: string | null
          name?: string
          size_bytes?: number
          storage_path?: string
          user_id?: string
        }
        Relationships: []
      }
      mfa_pins: {
        Row: {
          attempts: number
          created_at: string
          expires_at: string
          pin_hash: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          expires_at: string
          pin_hash: string
          session_id: string
          user_id: string
        }
        Update: {
          attempts?: number
          created_at?: string
          expires_at?: string
          pin_hash?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      mfa_verifications: {
        Row: {
          id: string
          session_id: string
          user_agent: string | null
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          session_id: string
          user_agent?: string | null
          user_id: string
          verified_at?: string
        }
        Update: {
          id?: string
          session_id?: string
          user_agent?: string | null
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          account_type: string
          company_name: string | null
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          plan: string
          storage_quota_bytes: number
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_type?: string
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          plan?: string
          storage_quota_bytes?: number
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          account_type?: string
          company_name?: string | null
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          plan?: string
          storage_quota_bytes?: number
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_mfa_verified: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const

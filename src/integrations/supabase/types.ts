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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      diagnostic_usage: {
        Row: {
          attempts: number
          user_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          user_id: string
          window_start?: string
        }
        Update: {
          attempts?: number
          user_id?: string
          window_start?: string
        }
        Relationships: []
      }
      initial_admin_invitation: {
        Row: {
          claimed_at: string | null
          email: string
          id: number
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string | null
          email: string
          id?: number
        }
        Update: {
          claimed_at?: string | null
          email?: string
          id?: number
        }
        Relationships: []
      }
      quote_alert_actions: {
        Row: {
          actor_hash: string
          alert_id: string
          assignee_hash: string | null
          comment_code: string | null
          created_at: string
          id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          actor_hash: string
          alert_id: string
          assignee_hash?: string | null
          comment_code?: string | null
          created_at?: string
          id?: string
          status: string
        }
        Update: {
          actor_hash?: string
          alert_id?: string
          assignee_hash?: string | null
          comment_code?: string | null
          created_at?: string
          id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "quote_alert_actions_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "quote_security_alerts"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_alert_audit_links: {
        Row: {
          alert_id: string
          audit_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          audit_id: string
          created_at?: string
          id?: string
        }
        Update: {
          alert_id?: string
          audit_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quote_alert_audit_links_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "quote_security_alerts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quote_alert_audit_links_audit_id_fkey"
            columns: ["audit_id"]
            isOneToOne: false
            referencedRelation: "quote_audit"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_alert_occurrences: {
        Row: {
          alert_id: string
          created_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          created_at?: string
          id?: string
        }
        Update: {
          alert_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quote_alert_occurrences_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "quote_security_alerts"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_audit: {
        Row: {
          action: string
          actor_hash: string
          created_at: string
          id: string
          result: string
          role: string
          row_count: number
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_hash: string
          created_at?: string
          id?: string
          result?: string
          role?: string
          row_count?: number
        }
        Update: {
          action?: string
          actor_hash?: string
          created_at?: string
          id?: string
          result?: string
          role?: string
          row_count?: number
        }
        Relationships: []
      }
      quote_batch_results: {
        Row: {
          actor_hash: string
          alert_id: string
          batch_id: string | null
          created_at: string
          id: string
          result: string
          status: string
        }
        ComputedFields: never
        Insert: {
          actor_hash: string
          alert_id: string
          batch_id?: string | null
          created_at?: string
          id?: string
          result: string
          status: string
        }
        Update: {
          actor_hash?: string
          alert_id?: string
          batch_id?: string | null
          created_at?: string
          id?: string
          result?: string
          status?: string
        }
        Relationships: []
      }
      quote_event_exports: {
        Row: {
          actor_hash: string
          created_at: string
          expires_at: string
          id: string
          payload: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          actor_hash: string
          created_at?: string
          expires_at: string
          id?: string
          payload: NonNullable<Json>
        }
        Update: {
          actor_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          payload?: NonNullable<Json>
        }
        Relationships: []
      }
      quote_events: {
        Row: {
          created_at: string
          detail: string | null
          event: string
          id: string
          link_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail?: string | null
          event: string
          id?: string
          link_id?: string | null
        }
        Update: {
          created_at?: string
          detail?: string | null
          event?: string
          id?: string
          link_id?: string | null
        }
        Relationships: []
      }
      quote_resume_links: {
        Row: {
          created_at: string
          draft: NonNullable<Json>
          expires_at: string
          failed_attempts: number
          id: string
          replaced_by: string | null
          revoked_at: string | null
          token_hash: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draft: NonNullable<Json>
          expires_at: string
          failed_attempts?: number
          id?: string
          replaced_by?: string | null
          revoked_at?: string | null
          token_hash: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          draft?: NonNullable<Json>
          expires_at?: string
          failed_attempts?: number
          id?: string
          replaced_by?: string | null
          revoked_at?: string | null
          token_hash?: string
          used_at?: string | null
        }
        Relationships: []
      }
      quote_security_alerts: {
        Row: {
          actor_hash: string
          assignee: string | null
          created_at: string
          id: string
          kind: string
          occurrences: number
          severity: string
          status: string
          version: number
        }
        ComputedFields: never
        Insert: {
          actor_hash: string
          assignee?: string | null
          created_at?: string
          id?: string
          kind: string
          occurrences?: number
          severity?: string
          status?: string
          version?: number
        }
        Update: {
          actor_hash?: string
          assignee?: string | null
          created_at?: string
          id?: string
          kind?: string
          occurrences?: number
          severity?: string
          status?: string
          version?: number
        }
        Relationships: []
      }
      quote_security_notifications: {
        Row: {
          alert_id: string
          attempts: number
          created_at: string
          delivery_status: string
          escalation_level: number
          id: string
          kind: string
          last_attempt_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          alert_id: string
          attempts?: number
          created_at?: string
          delivery_status?: string
          escalation_level?: number
          id?: string
          kind: string
          last_attempt_at?: string | null
          user_id: string
        }
        Update: {
          alert_id?: string
          attempts?: number
          created_at?: string
          delivery_status?: string
          escalation_level?: number
          id?: string
          kind?: string
          last_attempt_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quote_security_notifications_alert_id_fkey"
            columns: ["alert_id"]
            isOneToOne: false
            referencedRelation: "quote_security_alerts"
            referencedColumns: ["id"]
          },
        ]
      }
      quote_security_settings: {
        Row: {
          backup_admin: string | null
          denied_threshold: number
          escalation_levels: NonNullable<Json>
          id: number
          reminder_hours: number
          window_minutes: number
        }
        ComputedFields: never
        Insert: {
          backup_admin?: string | null
          denied_threshold?: number
          escalation_levels?: NonNullable<Json>
          id?: number
          reminder_hours?: number
          window_minutes?: number
        }
        Update: {
          backup_admin?: string | null
          denied_threshold?: number
          escalation_levels?: NonNullable<Json>
          id?: number
          reminder_hours?: number
          window_minutes?: number
        }
        Relationships: []
      }
      repair_appointments: {
        Row: {
          client_id: string
          created_at: string
          duration_minutes: number
          id: string
          intervention_id: string
          note: string
          repairer_id: string
          starts_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          duration_minutes: number
          id?: string
          intervention_id: string
          note?: string
          repairer_id: string
          starts_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          intervention_id?: string
          note?: string
          repairer_id?: string
          starts_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "repair_appointments_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "repair_interventions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repair_appointments_repairer_id_fkey"
            columns: ["repairer_id"]
            isOneToOne: false
            referencedRelation: "repairer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_diagnostics: {
        Row: {
          created_at: string
          description: string
          id: string
          intervention_id: string
          photo_count: number
          result: NonNullable<Json>
          review: NonNullable<Json>
          reviewed_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          intervention_id: string
          photo_count?: number
          result: NonNullable<Json>
          review?: NonNullable<Json>
          reviewed_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          intervention_id?: string
          photo_count?: number
          result?: NonNullable<Json>
          review?: NonNullable<Json>
          reviewed_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repair_diagnostics_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "repair_interventions"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_intervention_history: {
        Row: {
          actor_id: string
          created_at: string
          id: string
          intervention_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          actor_id: string
          created_at?: string
          id?: string
          intervention_id: string
          status: string
        }
        Update: {
          actor_id?: string
          created_at?: string
          id?: string
          intervention_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "repair_intervention_history_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "repair_interventions"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_interventions: {
        Row: {
          client_id: string | null
          created_at: string
          id: string
          repairer_id: string
          request_id: string
          status: string
          version: number
        }
        ComputedFields: never
        Insert: {
          client_id?: string | null
          created_at?: string
          id?: string
          repairer_id: string
          request_id: string
          status?: string
          version?: number
        }
        Update: {
          client_id?: string | null
          created_at?: string
          id?: string
          repairer_id?: string
          request_id?: string
          status?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "repair_interventions_repairer_id_fkey"
            columns: ["repairer_id"]
            isOneToOne: false
            referencedRelation: "repairer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repair_interventions_request_id_fkey"
            columns: ["request_id"]
            isOneToOne: false
            referencedRelation: "repair_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_messages: {
        Row: {
          body: string
          created_at: string
          id: string
          intervention_id: string
          sender_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          id?: string
          intervention_id: string
          sender_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          intervention_id?: string
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repair_messages_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "repair_interventions"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_payments: {
        Row: {
          amount_cents: number
          client_id: string
          created_at: string
          id: string
          paid_at: string | null
          quote_id: string
          status: string
          stripe_session_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          client_id: string
          created_at?: string
          id?: string
          paid_at?: string | null
          quote_id: string
          status?: string
          stripe_session_id: string
        }
        Update: {
          amount_cents?: number
          client_id?: string
          created_at?: string
          id?: string
          paid_at?: string | null
          quote_id?: string
          status?: string
          stripe_session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repair_payments_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: true
            referencedRelation: "repair_quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_quotes: {
        Row: {
          amount_cents: number
          created_at: string
          description: string
          id: string
          intervention_id: string
          status: string
          valid_until: string
          version: number
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          description: string
          id?: string
          intervention_id: string
          status?: string
          valid_until: string
          version?: number
        }
        Update: {
          amount_cents?: number
          created_at?: string
          description?: string
          id?: string
          intervention_id?: string
          status?: string
          valid_until?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "repair_quotes_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "repair_interventions"
            referencedColumns: ["id"]
          },
        ]
      }
      repair_requests: {
        Row: {
          brand: string
          category: string
          city: string
          created_at: string
          description: string
          email: string
          full_name: string
          id: string
          issue: string
          model: string
          phone: string | null
          photo_paths: string[]
          postal_code: string
          status: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          brand: string
          category: string
          city: string
          created_at?: string
          description: string
          email: string
          full_name: string
          id?: string
          issue: string
          model: string
          phone?: string | null
          photo_paths?: string[]
          postal_code: string
          status?: string
          user_id?: string | null
        }
        Update: {
          brand?: string
          category?: string
          city?: string
          created_at?: string
          description?: string
          email?: string
          full_name?: string
          id?: string
          issue?: string
          model?: string
          phone?: string | null
          photo_paths?: string[]
          postal_code?: string
          status?: string
          user_id?: string | null
        }
        Relationships: []
      }
      repair_video_rooms: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string
          id: string
          intervention_id: string
          room_key: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          expires_at?: string
          id?: string
          intervention_id: string
          room_key?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          intervention_id?: string
          room_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "repair_video_rooms_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: true
            referencedRelation: "repair_interventions"
            referencedColumns: ["id"]
          },
        ]
      }
      repairer_appointment_settings: {
        Row: {
          repairer_id: string
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          repairer_id: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          repairer_id?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "repairer_appointment_settings_repairer_id_fkey"
            columns: ["repairer_id"]
            isOneToOne: true
            referencedRelation: "repairer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      repairer_notification_preferences: {
        Row: {
          intervention_reminder: boolean
          new_intervention: boolean
          quote_response: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          intervention_reminder?: boolean
          new_intervention?: boolean
          quote_response?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          intervention_reminder?: boolean
          new_intervention?: boolean
          quote_response?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      repairer_notifications: {
        Row: {
          created_at: string
          dedupe_key: string
          id: string
          intervention_id: string
          quote_id: string | null
          read_at: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dedupe_key: string
          id?: string
          intervention_id: string
          quote_id?: string | null
          read_at?: string | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          dedupe_key?: string
          id?: string
          intervention_id?: string
          quote_id?: string | null
          read_at?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "repairer_notifications_intervention_id_fkey"
            columns: ["intervention_id"]
            isOneToOne: false
            referencedRelation: "repair_interventions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "repairer_notifications_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "repair_quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      repairer_profiles: {
        Row: {
          city: string
          company: string
          description: string
          email: string
          id: string
          phone: string
          postal_code: string
          specialties: string[]
          user_id: string
          verified: boolean
        }
        ComputedFields: never
        Insert: {
          city: string
          company: string
          description?: string
          email: string
          id?: string
          phone: string
          postal_code: string
          specialties?: string[]
          user_id: string
          verified?: boolean
        }
        Update: {
          city?: string
          company?: string
          description?: string
          email?: string
          id?: string
          phone?: string
          postal_code?: string
          specialties?: string[]
          user_id?: string
          verified?: boolean
        }
        Relationships: []
      }
      repairer_weekly_availability: {
        Row: {
          enabled: boolean
          ends_at: string
          repairer_id: string
          starts_at: string
          weekday: number
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          ends_at: string
          repairer_id: string
          starts_at: string
          weekday: number
        }
        Update: {
          enabled?: boolean
          ends_at?: string
          repairer_id?: string
          starts_at?: string
          weekday?: number
        }
        Relationships: [
          {
            foreignKeyName: "repairer_weekly_availability_repairer_id_fkey"
            columns: ["repairer_id"]
            isOneToOne: false
            referencedRelation: "repairer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      change_intervention: {
        Args: {
          p_id: string
          p_status: string
          p_user: string
          p_version: number
        }
        Returns: boolean
      }
      claim_diagnostic_attempt: { Args: { p_user: string }; Returns: boolean }
      claim_initial_admin: {
        Args: { p_email: string; p_user: string }
        Returns: boolean
      }
      create_intervention_reminders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      quote_admin_notifications: { Args: { p_user: string }; Returns: Json }
      quote_alert: {
        Args: { p_actor: string; p_kind: string }
        Returns: undefined
      }
      quote_alert_apply: {
        Args: {
          p_actor: string
          p_id: string
          p_status: string
          p_version: number
        }
        Returns: string
      }
      quote_alert_assign: {
        Args: {
          p_actor?: string
          p_assignee?: string
          p_id: string
          p_role?: string
          p_version?: number
        }
        Returns: string
      }
      quote_alert_detail: { Args: { p_id: string }; Returns: Json }
      quote_alert_list: { Args: Record<PropertyKey, never>; Returns: Json }
      quote_alert_resolve: {
        Args: {
          p_actor: string
          p_comment: string
          p_id: string
          p_role: string
          p_status: string
          p_version: number
        }
        Returns: string
      }
      quote_alert_update: {
        Args: { p_actor: string; p_id: string; p_status: string }
        Returns: boolean
      }
      quote_batch_export: { Args: { p_actor: string }; Returns: Json }
      quote_deliver_notifications: {
        Args: { p_only?: string }
        Returns: number
      }
      quote_denied: {
        Args: { p_actor: string; p_role: string }
        Returns: undefined
      }
      quote_filtered_export: {
        Args: { p_actor: string; p_rows: Json; p_surface: string }
        Returns: Json
      }
      quote_journal: {
        Args: {
          p_action: string
          p_actor: string
          p_before?: string
          p_export?: string
          p_filter?: string
          p_surface?: string
        }
        Returns: Json
      }
      quote_notification_status: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      quote_record_attempt: { Args: { p_actor: string }; Returns: boolean }
      quote_renew_atomic: {
        Args: { p_email: string; p_hash: string; p_new_hash: string }
        Returns: Json
      }
      quote_retention_cleanup: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      quote_revoke_atomic: { Args: { p_hash: string }; Returns: undefined }
      quote_save_security_settings: {
        Args: {
          p_actor: string
          p_denied: number
          p_hours: number
          p_levels: Json
          p_minutes: number
        }
        Returns: undefined
      }
      quote_security_reminders: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      repairnow_appointment_dashboard: {
        Args: { p_intervention?: string; p_user: string }
        Returns: Json
      }
      repairnow_client_payment_status: {
        Args: { p_user: string }
        Returns: Json
      }
      repairnow_link_own_requests: { Args: { p_user: string }; Returns: number }
      repairnow_list_messages: {
        Args: { p_intervention: string; p_user: string }
        Returns: Json
      }
      repairnow_manage_appointment: {
        Args: { p_action: string; p_appointment: string; p_user: string }
        Returns: boolean
      }
      repairnow_mark_checkout_paid: {
        Args: { p_quote: string; p_session: string; p_user: string }
        Returns: boolean
      }
      repairnow_pending_checkout_sessions: {
        Args: { p_user: string }
        Returns: Json
      }
      repairnow_record_checkout: {
        Args: {
          p_amount: number
          p_quote: string
          p_session: string
          p_user: string
        }
        Returns: boolean
      }
      repairnow_request_appointment: {
        Args: {
          p_duration: number
          p_intervention: string
          p_note?: string
          p_starts_at: string
          p_user: string
        }
        Returns: string
      }
      repairnow_save_appointment_availability: {
        Args: { p_rows: Json; p_timezone: string; p_user: string }
        Returns: boolean
      }
      repairnow_send_message: {
        Args: { p_body: string; p_intervention: string; p_user: string }
        Returns: Json
      }
      repairnow_video_room: {
        Args: { p_intervention: string; p_user: string }
        Returns: string
      }
      respond_repair_quote: {
        Args: {
          p_id: string
          p_status: string
          p_user: string
          p_version: number
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "security_reviewer" | "security_operator"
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
    Enums: {
      app_role: ["admin", "security_reviewer", "security_operator"],
    },
  },
} as const

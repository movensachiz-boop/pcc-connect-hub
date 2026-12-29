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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      academic_terms: {
        Row: {
          archived_at: string | null
          created_at: string
          end_date: string | null
          id: string
          is_current: boolean
          name: string
          start_date: string
          term_number: number
          updated_at: string
          year: number
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          name: string
          start_date?: string
          term_number: number
          updated_at?: string
          year: number
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          end_date?: string | null
          id?: string
          is_current?: boolean
          name?: string
          start_date?: string
          term_number?: number
          updated_at?: string
          year?: number
        }
        Relationships: []
      }
      activity_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_label: string | null
          created_at: string
          details: Json | null
          id: string
          ip_address: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_label?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_label?: string | null
          created_at?: string
          details?: Json | null
          id?: string
          ip_address?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      announcements: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          id: string
          priority: string
          target_role: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          priority?: string
          target_role?: string
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          priority?: string
          target_role?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      attendance: {
        Row: {
          class_id: string | null
          created_at: string
          date: string
          id: string
          marked_by: string | null
          notes: string | null
          status: string
          student_profile_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          class_id?: string | null
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          status?: string
          student_profile_id: string
          updated_at?: string
        }
        Update: {
          class_id?: string | null
          created_at?: string
          date?: string
          id?: string
          marked_by?: string | null
          notes?: string | null
          status?: string
          student_profile_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_student_profile_id_fkey"
            columns: ["student_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_student_profile_id_fkey"
            columns: ["student_profile_id"]
            isOneToOne: false
            referencedRelation: "student_roster"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_api_keys: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          key_hash: string
          key_prefix: string
          label: string
          last_used_at: string | null
          revoked_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          key_hash: string
          key_prefix: string
          label: string
          last_used_at?: string | null
          revoked_at?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          key_hash?: string
          key_prefix?: string
          label?: string
          last_used_at?: string | null
          revoked_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      bank_api_logs: {
        Row: {
          amount: number | null
          api_key_id: string | null
          bank_reference: string | null
          created_at: string
          endpoint: string
          error: string | null
          id: string
          method: string
          registration_number: string | null
          status_code: number
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          api_key_id?: string | null
          bank_reference?: string | null
          created_at?: string
          endpoint: string
          error?: string | null
          id?: string
          method: string
          registration_number?: string | null
          status_code: number
        }
        Update: {
          amount?: number | null
          api_key_id?: string | null
          bank_reference?: string | null
          created_at?: string
          endpoint?: string
          error?: string | null
          id?: string
          method?: string
          registration_number?: string | null
          status_code?: number
        }
        Relationships: [
          {
            foreignKeyName: "bank_api_logs_api_key_id_fkey"
            columns: ["api_key_id"]
            isOneToOne: false
            referencedRelation: "bank_api_keys"
            referencedColumns: ["id"]
          },
        ]
      }
      bank_document_patterns: {
        Row: {
          bank_name: string
          created_at: string
          id: string
          id_regex: string
          sample_reference: string | null
          swift_code: string
          transaction_id_format: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bank_name: string
          created_at?: string
          id?: string
          id_regex: string
          sample_reference?: string | null
          swift_code: string
          transaction_id_format: string
          updated_at?: string
        }
        Update: {
          bank_name?: string
          created_at?: string
          id?: string
          id_regex?: string
          sample_reference?: string | null
          swift_code?: string
          transaction_id_format?: string
          updated_at?: string
        }
        Relationships: []
      }
      cash_movements: {
        Row: {
          amount: number
          business_date: string
          cashier_name: string
          cashier_user_id: string | null
          created_at: string
          created_by: string | null
          currency: string
          id: string
          movement_type: string
          occurred_at: string
          reason: string | null
          recipient: string | null
          reference: string | null
          session_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          business_date?: string
          cashier_name?: string
          cashier_user_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          movement_type: string
          occurred_at?: string
          reason?: string | null
          recipient?: string | null
          reference?: string | null
          session_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          business_date?: string
          cashier_name?: string
          cashier_user_id?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          id?: string
          movement_type?: string
          occurred_at?: string
          reason?: string | null
          recipient?: string | null
          reference?: string | null
          session_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cash_movements_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "cash_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      cash_sessions: {
        Row: {
          business_date: string
          cashier_name: string
          cashier_user_id: string | null
          closed_at: string | null
          closing_counted: number | null
          created_at: string
          id: string
          notes: string | null
          opened_at: string
          opening_float: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          business_date?: string
          cashier_name?: string
          cashier_user_id?: string | null
          closed_at?: string | null
          closing_counted?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          opened_at?: string
          opening_float?: number
          status?: string
          updated_at?: string
        }
        Update: {
          business_date?: string
          cashier_name?: string
          cashier_user_id?: string | null
          closed_at?: string | null
          closing_counted?: number | null
          created_at?: string
          id?: string
          notes?: string | null
          opened_at?: string
          opening_float?: number
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      class_display_names: {
        Row: {
          display_name: string
          form: string
          stream: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          display_name: string
          form: string
          stream: string
          updated_at?: string
        }
        Update: {
          display_name?: string
          form?: string
          stream?: string
          updated_at?: string
        }
        Relationships: []
      }
      dataplex_documents: {
        Row: {
          address: string | null
          agreement_id: string | null
          amount_paid: number
          client_name: string
          contact_person: string | null
          created_at: string
          created_by: string | null
          currency: string
          discount: number
          doc_number: string
          doc_type: string
          due_date: string | null
          email: string | null
          id: string
          issue_date: string
          items: NonNullable<Json>
          notes: string | null
          payment_method: string | null
          phone: string | null
          provider: NonNullable<Json>
          status: string
          tax_percent: number
          total: number
          updated_at: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          agreement_id?: string | null
          amount_paid?: number
          client_name?: string
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          discount?: number
          doc_number?: string
          doc_type: string
          due_date?: string | null
          email?: string | null
          id?: string
          issue_date?: string
          items?: NonNullable<Json>
          notes?: string | null
          payment_method?: string | null
          phone?: string | null
          provider?: NonNullable<Json>
          status?: string
          tax_percent?: number
          total?: number
          updated_at?: string
          valid_until?: string | null
        }
        Update: {
          address?: string | null
          agreement_id?: string | null
          amount_paid?: number
          client_name?: string
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          discount?: number
          doc_number?: string
          doc_type?: string
          due_date?: string | null
          email?: string | null
          id?: string
          issue_date?: string
          items?: NonNullable<Json>
          notes?: string | null
          payment_method?: string | null
          phone?: string | null
          provider?: NonNullable<Json>
          status?: string
          tax_percent?: number
          total?: number
          updated_at?: string
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dataplex_documents_agreement_id_fkey"
            columns: ["agreement_id"]
            isOneToOne: false
            referencedRelation: "sla_agreements"
            referencedColumns: ["id"]
          },
        ]
      }
      deleted_classes: {
        Row: {
          created_at: string
          deleted_by: string | null
          form: string
          stream: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          deleted_by?: string | null
          form: string
          stream: string
        }
        Update: {
          created_at?: string
          deleted_by?: string | null
          form?: string
          stream?: string
        }
        Relationships: []
      }
      device_sessions: {
        Row: {
          created_at: string
          device_fingerprint: string
          id: string
          ip_address: string
          last_active_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_fingerprint: string
          id?: string
          ip_address: string
          last_active_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          device_fingerprint?: string
          id?: string
          ip_address?: string
          last_active_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      exam_marks: {
        Row: {
          created_at: string
          exam_type: string
          form: string
          id: string
          mark: number
          max_mark: number
          recorded_by: string | null
          stream: string
          student_profile_id: string
          subject_id: string
          subject_name: string | null
          term: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          exam_type: string
          form: string
          id?: string
          mark: number
          max_mark?: number
          recorded_by?: string | null
          stream: string
          student_profile_id: string
          subject_id: string
          subject_name?: string | null
          term: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          exam_type?: string
          form?: string
          id?: string
          mark?: number
          max_mark?: number
          recorded_by?: string | null
          stream?: string
          student_profile_id?: string
          subject_id?: string
          subject_name?: string | null
          term?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_marks_student_profile_id_fkey"
            columns: ["student_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "exam_marks_student_profile_id_fkey"
            columns: ["student_profile_id"]
            isOneToOne: false
            referencedRelation: "student_roster"
            referencedColumns: ["id"]
          },
        ]
      }
      fee_requirements: {
        Row: {
          amount: number
          beginner_only: boolean
          category: string
          created_at: string
          currency: string
          form_levels: string[]
          gender: string
          id: string
          is_active: boolean
          item_name: string
          learning_area: string | null
          notes: string | null
          returning_only: boolean
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          beginner_only?: boolean
          category?: string
          created_at?: string
          currency?: string
          form_levels?: string[]
          gender?: string
          id?: string
          is_active?: boolean
          item_name: string
          learning_area?: string | null
          notes?: string | null
          returning_only?: boolean
          sort_order?: number
          updated_at?: string
        }
        Update: {
          amount?: number
          beginner_only?: boolean
          category?: string
          created_at?: string
          currency?: string
          form_levels?: string[]
          gender?: string
          id?: string
          is_active?: boolean
          item_name?: string
          learning_area?: string | null
          notes?: string | null
          returning_only?: boolean
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      goods_received: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          grn_number: string | null
          id: string
          items: NonNullable<Json>
          notes: string | null
          purchase_order_id: string | null
          receipt_urls: string[] | null
          received_by: string | null
          received_date: string
          supplier_name: string | null
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string
          grn_number?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          purchase_order_id?: string | null
          receipt_urls?: string[] | null
          received_by?: string | null
          received_date?: string
          supplier_name?: string | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          grn_number?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          purchase_order_id?: string | null
          receipt_urls?: string[] | null
          received_by?: string | null
          received_date?: string
          supplier_name?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      inventory_items: {
        Row: {
          category: string
          created_at: string
          currency: string
          fee_requirement_id: string | null
          form_levels: string[]
          gender: string
          id: string
          is_active: boolean
          low_stock_threshold: number
          name: string
          notes: string | null
          price: number
          sort_order: number
          stock_quantity: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          currency?: string
          fee_requirement_id?: string | null
          form_levels?: string[]
          gender?: string
          id?: string
          is_active?: boolean
          low_stock_threshold?: number
          name: string
          notes?: string | null
          price?: number
          sort_order?: number
          stock_quantity?: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          currency?: string
          fee_requirement_id?: string | null
          form_levels?: string[]
          gender?: string
          id?: string
          is_active?: boolean
          low_stock_threshold?: number
          name?: string
          notes?: string | null
          price?: number
          sort_order?: number
          stock_quantity?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_items_fee_requirement_id_fkey"
            columns: ["fee_requirement_id"]
            isOneToOne: false
            referencedRelation: "fee_requirements"
            referencedColumns: ["id"]
          },
        ]
      }
      inventory_sales: {
        Row: {
          cashier_user_id: string | null
          created_at: string
          currency: string
          id: string
          items: NonNullable<Json>
          method: string
          notes: string | null
          receipt_number: string | null
          status: string
          student_profile_id: string | null
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cashier_user_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          items?: NonNullable<Json>
          method?: string
          notes?: string | null
          receipt_number?: string | null
          status?: string
          student_profile_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          cashier_user_id?: string | null
          created_at?: string
          currency?: string
          id?: string
          items?: NonNullable<Json>
          method?: string
          notes?: string | null
          receipt_number?: string | null
          status?: string
          student_profile_id?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "inventory_sales_student_profile_id_fkey"
            columns: ["student_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inventory_sales_student_profile_id_fkey"
            columns: ["student_profile_id"]
            isOneToOne: false
            referencedRelation: "student_roster"
            referencedColumns: ["id"]
          },
        ]
      }
      kitchen_stock_entries: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          item_name: string
          notes: string | null
          quantity: number
          received_on: string
          source: string | null
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          item_name: string
          notes?: string | null
          quantity?: number
          received_on?: string
          source?: string | null
          unit?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          item_name?: string
          notes?: string | null
          quantity?: number
          received_on?: string
          source?: string | null
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      payment_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_user_id: string | null
          after_data: Json | null
          amount: number | null
          before_data: Json | null
          created_at: string
          currency: string | null
          id: string
          method: string | null
          note: string | null
          payment_id: string | null
          receipt_number: string | null
          status: string | null
          student_profile_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_user_id?: string | null
          after_data?: Json | null
          amount?: number | null
          before_data?: Json | null
          created_at?: string
          currency?: string | null
          id?: string
          method?: string | null
          note?: string | null
          payment_id?: string | null
          receipt_number?: string | null
          status?: string | null
          student_profile_id?: string | null
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_user_id?: string | null
          after_data?: Json | null
          amount?: number | null
          before_data?: Json | null
          created_at?: string
          currency?: string | null
          id?: string
          method?: string | null
          note?: string | null
          payment_id?: string | null
          receipt_number?: string | null
          status?: string | null
          student_profile_id?: string | null
        }
        Relationships: []
      }
      payment_snapshots: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_auto: boolean
          name: string
          row_count: number
          snapshot_data: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_auto?: boolean
          name: string
          row_count?: number
          snapshot_data: NonNullable<Json>
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_auto?: boolean
          name?: string
          row_count?: number
          snapshot_data?: NonNullable<Json>
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          bank_name: string | null
          created_at: string
          currency: string
          deposit_slip_url: string | null
          description: string | null
          document_fingerprint: string | null
          id: string
          method: string
          paynow_reference: string | null
          phone: string | null
          poll_url: string | null
          receipt_number: string | null
          status: string
          student_profile_id: string
          swift_code: string | null
          term_id: string | null
          transaction_id_format: string | null
          updated_at: string
          verification_hash: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          bank_name?: string | null
          created_at?: string
          currency?: string
          deposit_slip_url?: string | null
          description?: string | null
          document_fingerprint?: string | null
          id?: string
          method: string
          paynow_reference?: string | null
          phone?: string | null
          poll_url?: string | null
          receipt_number?: string | null
          status?: string
          student_profile_id: string
          swift_code?: string | null
          term_id?: string | null
          transaction_id_format?: string | null
          updated_at?: string
          verification_hash?: string | null
        }
        Update: {
          amount?: number
          bank_name?: string | null
          created_at?: string
          currency?: string
          deposit_slip_url?: string | null
          description?: string | null
          document_fingerprint?: string | null
          id?: string
          method?: string
          paynow_reference?: string | null
          phone?: string | null
          poll_url?: string | null
          receipt_number?: string | null
          status?: string
          student_profile_id?: string
          swift_code?: string | null
          term_id?: string | null
          transaction_id_format?: string | null
          updated_at?: string
          verification_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_student_profile_id_fkey"
            columns: ["student_profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_student_profile_id_fkey"
            columns: ["student_profile_id"]
            isOneToOne: false
            referencedRelation: "student_roster"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "academic_terms"
            referencedColumns: ["id"]
          },
        ]
      }
      prepaid_accounts: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          default_unit_price: number
          id: string
          is_active: boolean
          item_name: string
          notes: string | null
          supplier_name: string
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string
          default_unit_price?: number
          id?: string
          is_active?: boolean
          item_name: string
          notes?: string | null
          supplier_name: string
          unit?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          default_unit_price?: number
          id?: string
          is_active?: boolean
          item_name?: string
          notes?: string | null
          supplier_name?: string
          unit?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      prepaid_entries: {
        Row: {
          account_id: string
          amount: number
          created_at: string
          created_by: string | null
          entry_type: string
          id: string
          note: string | null
          occurred_on: string
          quantity: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          account_id: string
          amount?: number
          created_at?: string
          created_by?: string | null
          entry_type: string
          id?: string
          note?: string | null
          occurred_on?: string
          quantity?: number
          unit_price?: number
        }
        Update: {
          account_id?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          entry_type?: string
          id?: string
          note?: string | null
          occurred_on?: string
          quantity?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "prepaid_entries_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "prepaid_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          accommodation: string
          allergies: string | null
          balance: number
          blood_group: string | null
          claimed: boolean
          created_at: string
          date_of_birth: string | null
          doctor_contact: string | null
          email: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          emergency_contact_relationship: string | null
          first_name: string
          form: string | null
          gender: string
          guardian_address: string | null
          guardian_email: string | null
          guardian_name: string | null
          guardian_occupation: string | null
          guardian_phone: string | null
          guardian_relationship: string | null
          guardian2_email: string | null
          guardian2_name: string | null
          guardian2_phone: string | null
          guardian2_relationship: string | null
          home_address: string | null
          id: string
          is_beginner: boolean
          last_name: string
          medical_conditions: string | null
          national_id: string | null
          nationality: string | null
          phone: string | null
          previous_school: string | null
          profile_completed: boolean
          registration_number: string
          removed_from_register_at: string | null
          residency: string | null
          selfie_url: string | null
          status: string
          stream: string | null
          updated_at: string
          user_id: string | null
          year_joined: string | null
        }
        ComputedFields: never
        Insert: {
          accommodation?: string
          allergies?: string | null
          balance?: number
          blood_group?: string | null
          claimed?: boolean
          created_at?: string
          date_of_birth?: string | null
          doctor_contact?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relationship?: string | null
          first_name: string
          form?: string | null
          gender?: string
          guardian_address?: string | null
          guardian_email?: string | null
          guardian_name?: string | null
          guardian_occupation?: string | null
          guardian_phone?: string | null
          guardian_relationship?: string | null
          guardian2_email?: string | null
          guardian2_name?: string | null
          guardian2_phone?: string | null
          guardian2_relationship?: string | null
          home_address?: string | null
          id?: string
          is_beginner?: boolean
          last_name: string
          medical_conditions?: string | null
          national_id?: string | null
          nationality?: string | null
          phone?: string | null
          previous_school?: string | null
          profile_completed?: boolean
          registration_number: string
          removed_from_register_at?: string | null
          residency?: string | null
          selfie_url?: string | null
          status?: string
          stream?: string | null
          updated_at?: string
          user_id?: string | null
          year_joined?: string | null
        }
        Update: {
          accommodation?: string
          allergies?: string | null
          balance?: number
          blood_group?: string | null
          claimed?: boolean
          created_at?: string
          date_of_birth?: string | null
          doctor_contact?: string | null
          email?: string | null
          emergency_contact_name?: string | null
          emergency_contact_phone?: string | null
          emergency_contact_relationship?: string | null
          first_name?: string
          form?: string | null
          gender?: string
          guardian_address?: string | null
          guardian_email?: string | null
          guardian_name?: string | null
          guardian_occupation?: string | null
          guardian_phone?: string | null
          guardian_relationship?: string | null
          guardian2_email?: string | null
          guardian2_name?: string | null
          guardian2_phone?: string | null
          guardian2_relationship?: string | null
          home_address?: string | null
          id?: string
          is_beginner?: boolean
          last_name?: string
          medical_conditions?: string | null
          national_id?: string | null
          nationality?: string | null
          phone?: string | null
          previous_school?: string | null
          profile_completed?: boolean
          registration_number?: string
          removed_from_register_at?: string | null
          residency?: string | null
          selfie_url?: string | null
          status?: string
          stream?: string | null
          updated_at?: string
          user_id?: string | null
          year_joined?: string | null
        }
        Relationships: []
      }
      purchase_orders: {
        Row: {
          created_at: string
          created_by: string | null
          currency: string
          expected_delivery: string | null
          id: string
          items: NonNullable<Json>
          notes: string | null
          po_number: string | null
          requisition_id: string | null
          status: string
          supplier_id: string | null
          supplier_name: string | null
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          currency?: string
          expected_delivery?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          po_number?: string | null
          requisition_id?: string | null
          status?: string
          supplier_id?: string | null
          supplier_name?: string | null
          total_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          currency?: string
          expected_delivery?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          po_number?: string | null
          requisition_id?: string | null
          status?: string
          supplier_id?: string | null
          supplier_name?: string | null
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      requisitions: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          currency: string
          department: string | null
          id: string
          items: NonNullable<Json>
          notes: string | null
          purpose: string | null
          requested_by: string
          requisition_number: string | null
          status: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          department?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          purpose?: string | null
          requested_by: string
          requisition_number?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          department?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          purpose?: string | null
          requested_by?: string
          requisition_number?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: []
      }
      sla_agreements: {
        Row: {
          address: string | null
          agreement_number: string | null
          client_name: string
          contact_person: string | null
          created_at: string
          created_by: string | null
          currency: string
          current_version: number
          document_type: string
          email: string | null
          expiry_date: string | null
          id: string
          monthly_fee: number
          phone: string | null
          pricing: NonNullable<Json>
          provider: NonNullable<Json>
          reminder_sent_at: string | null
          renewal_date: string | null
          school_name: string | null
          sections: NonNullable<Json>
          signed_at: string | null
          signed_by_client: string | null
          start_date: string | null
          status: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          agreement_number?: string | null
          client_name?: string
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          current_version?: number
          document_type?: string
          email?: string | null
          expiry_date?: string | null
          id?: string
          monthly_fee?: number
          phone?: string | null
          pricing?: NonNullable<Json>
          provider?: NonNullable<Json>
          reminder_sent_at?: string | null
          renewal_date?: string | null
          school_name?: string | null
          sections?: NonNullable<Json>
          signed_at?: string | null
          signed_by_client?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          address?: string | null
          agreement_number?: string | null
          client_name?: string
          contact_person?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          current_version?: number
          document_type?: string
          email?: string | null
          expiry_date?: string | null
          id?: string
          monthly_fee?: number
          phone?: string | null
          pricing?: NonNullable<Json>
          provider?: NonNullable<Json>
          reminder_sent_at?: string | null
          renewal_date?: string | null
          school_name?: string | null
          sections?: NonNullable<Json>
          signed_at?: string | null
          signed_by_client?: string | null
          start_date?: string | null
          status?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      sla_audit_log: {
        Row: {
          action: string
          actor_email: string | null
          actor_user_id: string | null
          agreement_id: string | null
          created_at: string
          details: Json | null
          id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_email?: string | null
          actor_user_id?: string | null
          agreement_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
        }
        Update: {
          action?: string
          actor_email?: string | null
          actor_user_id?: string | null
          agreement_id?: string | null
          created_at?: string
          details?: Json | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sla_audit_log_agreement_id_fkey"
            columns: ["agreement_id"]
            isOneToOne: false
            referencedRelation: "sla_agreements"
            referencedColumns: ["id"]
          },
        ]
      }
      sla_templates: {
        Row: {
          content: NonNullable<Json>
          created_at: string
          created_by: string | null
          document_type: string
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          document_type?: string
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          content?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          document_type?: string
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      sla_versions: {
        Row: {
          agreement_id: string
          edited_at: string
          edited_by: string | null
          id: string
          snapshot: NonNullable<Json>
          version_number: number
        }
        ComputedFields: never
        Insert: {
          agreement_id: string
          edited_at?: string
          edited_by?: string | null
          id?: string
          snapshot: NonNullable<Json>
          version_number: number
        }
        Update: {
          agreement_id?: string
          edited_at?: string
          edited_by?: string | null
          id?: string
          snapshot?: NonNullable<Json>
          version_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "sla_versions_agreement_id_fkey"
            columns: ["agreement_id"]
            isOneToOne: false
            referencedRelation: "sla_agreements"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          contact_person: string | null
          created_at: string
          email: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          contact_person?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      term_student_records: {
        Row: {
          captured_at: string
          fee_summary: NonNullable<Json>
          student_data: NonNullable<Json>
          student_profile_id: string
          term_id: string
        }
        ComputedFields: never
        Insert: {
          captured_at?: string
          fee_summary: NonNullable<Json>
          student_data: NonNullable<Json>
          student_profile_id: string
          term_id: string
        }
        Update: {
          captured_at?: string
          fee_summary?: NonNullable<Json>
          student_data?: NonNullable<Json>
          student_profile_id?: string
          term_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "term_student_records_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "academic_terms"
            referencedColumns: ["id"]
          },
        ]
      }
      timetable_snapshots: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_auto: boolean
          name: string
          snapshot_data: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_auto?: boolean
          name: string
          snapshot_data: NonNullable<Json>
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_auto?: boolean
          name?: string
          snapshot_data?: NonNullable<Json>
        }
        Relationships: []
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
      vacation_payments: {
        Row: {
          amount: number
          cashier_user_id: string | null
          created_at: string
          currency: string
          description: string | null
          id: string
          method: string
          receipt_number: string | null
          status: string
          term_id: string | null
          updated_at: string
          vacation_student_id: string
          verified: boolean
          verified_at: string | null
          verified_by: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          cashier_user_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          method?: string
          receipt_number?: string | null
          status?: string
          term_id?: string | null
          updated_at?: string
          vacation_student_id: string
          verified?: boolean
          verified_at?: string | null
          verified_by?: string | null
        }
        Update: {
          amount?: number
          cashier_user_id?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          id?: string
          method?: string
          receipt_number?: string | null
          status?: string
          term_id?: string | null
          updated_at?: string
          vacation_student_id?: string
          verified?: boolean
          verified_at?: string | null
          verified_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vacation_payments_term_id_fkey"
            columns: ["term_id"]
            isOneToOne: false
            referencedRelation: "academic_terms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vacation_payments_vacation_student_id_fkey"
            columns: ["vacation_student_id"]
            isOneToOne: false
            referencedRelation: "vacation_students"
            referencedColumns: ["id"]
          },
        ]
      }
      vacation_students: {
        Row: {
          created_at: string
          created_by: string | null
          first_name: string
          gender: string
          guardian_name: string | null
          guardian_phone: string | null
          id: string
          is_active: boolean
          last_name: string
          notes: string | null
          stream: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          first_name: string
          gender?: string
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          is_active?: boolean
          last_name: string
          notes?: string | null
          stream: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          first_name?: string
          gender?: string
          guardian_name?: string | null
          guardian_phone?: string | null
          id?: string
          is_active?: boolean
          last_name?: string
          notes?: string | null
          stream?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      student_roster: {
        Row: {
          first_name: string | null
          form: string | null
          id: string | null
          last_name: string | null
          registration_number: string | null
          status: string | null
          stream: string | null
        }
        ComputedFields: never
        Insert: {
          first_name?: string | null
          form?: string | null
          id?: string | null
          last_name?: string | null
          registration_number?: string | null
          status?: string | null
          stream?: string | null
        }
        Update: {
          first_name?: string | null
          form?: string | null
          id?: string | null
          last_name?: string | null
          registration_number?: string | null
          status?: string | null
          stream?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      bank_registration_eligible: {
        Args: {
          _amount: number
          _bank_origin: boolean
          _current_term: string
          _payment_term: string
          _status: string
        }
        Returns: boolean
      }
      capture_term_students: { Args: { _term_id: string }; Returns: undefined }
      fee_summary_before_credit: {
        Args: { _term_id: string }
        Returns: {
          balance: number
          payment_status: string
          profile_id: string
          total_fees: number
          total_paid: number
        }[]
      }
      get_current_term_id: { Args: Record<PropertyKey, never>; Returns: string }
      get_student_fee_credit: {
        Args: { _term_id: string }
        Returns: {
          credit_applied: number
          next_term_credit: number
          profile_id: string
        }[]
      }
      get_student_fee_summary:
        | {
            Args: Record<PropertyKey, never>
            Returns: {
              balance: number
              payment_status: string
              profile_id: string
              total_fees: number
              total_paid: number
            }[]
          }
        | {
            Args: { _term_id: string }
            Returns: {
              balance: number
              payment_status: string
              profile_id: string
              total_fees: number
              total_paid: number
            }[]
          }
      get_term_student_records: {
        Args: { _term_id: string }
        Returns: {
          profile_id: string
          student_data: Json
        }[]
      }
      has_bank_payment: { Args: { _profile_id: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      import_class_from_term: {
        Args: {
          _form: string
          _new_form: string
          _new_stream: string
          _stream: string
          _term_id: string
        }
        Returns: {
          imported: number
          skipped: number
        }[]
      }
      remove_students_from_register: {
        Args: { _student_ids: string[]; _term_id: string }
        Returns: number
      }
      start_new_term: {
        Args: {
          _name: string
          _start_date?: string
          _term_number: number
          _year: number
        }
        Returns: string
      }
      verify_document_fingerprint: {
        Args: {
          p_amount: string
          p_bank_name: string
          p_swift_code: string
          p_transaction_id_format: string
        }
        Returns: {
          match_found: boolean
          matching_payment_id: string
          matching_receipt_number: string
          matching_student: string
        }[]
      }
      verify_payment_hash: {
        Args: {
          p_amount: string
          p_created_at: string
          p_receipt_number: string
          p_stored_hash: string
          p_student_profile_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "student"
        | "teacher"
        | "owner"
        | "cashier"
        | "timetable_manager"
        | "developer"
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
      app_role: [
        "admin",
        "student",
        "teacher",
        "owner",
        "cashier",
        "timetable_manager",
        "developer",
      ],
    },
  },
} as const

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
    PostgrestVersion: "12.2.3"
  }
  public: {
    Tables: {
      ai_agent_learnings: {
        Row: {
          agent_name: string
          confidence_score: number | null
          created_at: string
          failure_count: number | null
          id: string
          pattern_data: NonNullable<Json>
          pattern_type: string
          success_count: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_name: string
          confidence_score?: number | null
          created_at?: string
          failure_count?: number | null
          id?: string
          pattern_data: NonNullable<Json>
          pattern_type: string
          success_count?: number | null
          updated_at?: string
        }
        Update: {
          agent_name?: string
          confidence_score?: number | null
          created_at?: string
          failure_count?: number | null
          id?: string
          pattern_data?: NonNullable<Json>
          pattern_type?: string
          success_count?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      ai_agent_runs: {
        Row: {
          agent_name: string
          completed_at: string | null
          cost_estimate: number | null
          created_at: string
          error_message: string | null
          id: string
          input_data: Json | null
          output_data: Json | null
          started_at: string | null
          status: string
          tokens_used: number | null
        }
        ComputedFields: never
        Insert: {
          agent_name: string
          completed_at?: string | null
          cost_estimate?: number | null
          created_at?: string
          error_message?: string | null
          id?: string
          input_data?: Json | null
          output_data?: Json | null
          started_at?: string | null
          status?: string
          tokens_used?: number | null
        }
        Update: {
          agent_name?: string
          completed_at?: string | null
          cost_estimate?: number | null
          created_at?: string
          error_message?: string | null
          id?: string
          input_data?: Json | null
          output_data?: Json | null
          started_at?: string | null
          status?: string
          tokens_used?: number | null
        }
        Relationships: []
      }
      ai_chat_conversations: {
        Row: {
          created_at: string
          id: string
          messages: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_content_queue: {
        Row: {
          content: string | null
          content_type: string
          created_at: string
          created_by: string | null
          id: string
          metadata: Json | null
          published_at: string | null
          reviewed_by: string | null
          scheduled_publish_at: string | null
          seo_score: number | null
          status: string
          title: string | null
        }
        ComputedFields: never
        Insert: {
          content?: string | null
          content_type: string
          created_at?: string
          created_by?: string | null
          id?: string
          metadata?: Json | null
          published_at?: string | null
          reviewed_by?: string | null
          scheduled_publish_at?: string | null
          seo_score?: number | null
          status?: string
          title?: string | null
        }
        Update: {
          content?: string | null
          content_type?: string
          created_at?: string
          created_by?: string | null
          id?: string
          metadata?: Json | null
          published_at?: string | null
          reviewed_by?: string | null
          scheduled_publish_at?: string | null
          seo_score?: number | null
          status?: string
          title?: string | null
        }
        Relationships: []
      }
      ai_recommendations: {
        Row: {
          action_data: Json | null
          agent_name: string
          category: string
          created_at: string
          description: string | null
          id: string
          priority: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          action_data?: Json | null
          agent_name: string
          category: string
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          title: string
        }
        Update: {
          action_data?: Json | null
          agent_name?: string
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          priority?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          title?: string
        }
        Relationships: []
      }
      app_config: {
        Row: {
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string | null
          id: string
          ip_address: string | null
          new_values: Json | null
          old_values: Json | null
          record_id: string | null
          table_name: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string | null
          id?: string
          ip_address?: string | null
          new_values?: Json | null
          old_values?: Json | null
          record_id?: string | null
          table_name: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string | null
          id?: string
          ip_address?: string | null
          new_values?: Json | null
          old_values?: Json | null
          record_id?: string | null
          table_name?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      blog_categories: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          slug: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      blog_post_categories: {
        Row: {
          category_id: string | null
          created_at: string
          id: string
          post_id: string | null
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          id?: string
          post_id?: string | null
        }
        Update: {
          category_id?: string | null
          created_at?: string
          id?: string
          post_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_categories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "blog_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_post_categories_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_embeddings: {
        Row: {
          chunk_index: number
          content: string
          created_at: string | null
          embedding: string
          id: string
          metadata: Json | null
          post_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          chunk_index: number
          content: string
          created_at?: string | null
          embedding: string
          id?: string
          metadata?: Json | null
          post_id: string
          updated_at?: string | null
        }
        Update: {
          chunk_index?: number
          content?: string
          created_at?: string | null
          embedding?: string
          id?: string
          metadata?: Json | null
          post_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_embeddings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_post_tags: {
        Row: {
          created_at: string
          id: string
          post_id: string | null
          tag_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          post_id?: string | null
          tag_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string | null
          tag_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "blog_post_tags_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blog_post_tags_tag_id_fkey"
            columns: ["tag_id"]
            isOneToOne: false
            referencedRelation: "blog_tags"
            referencedColumns: ["id"]
          },
        ]
      }
      blog_posts: {
        Row: {
          author_id: string
          content: string
          created_at: string
          excerpt: string | null
          featured_image_url: string | null
          id: string
          meta_description: string | null
          meta_keywords: string | null
          meta_title: string | null
          published_at: string | null
          reading_time: number | null
          slug: string
          status: string
          title: string
          updated_at: string
          view_count: number | null
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content: string
          created_at?: string
          excerpt?: string | null
          featured_image_url?: string | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string | null
          meta_title?: string | null
          published_at?: string | null
          reading_time?: number | null
          slug: string
          status?: string
          title: string
          updated_at?: string
          view_count?: number | null
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          excerpt?: string | null
          featured_image_url?: string | null
          id?: string
          meta_description?: string | null
          meta_keywords?: string | null
          meta_title?: string | null
          published_at?: string | null
          reading_time?: number | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
          view_count?: number | null
        }
        Relationships: []
      }
      blog_posts_status_backup_20260930: {
        Row: {
          backed_up_at: string | null
          id: string
          published_at: string | null
          slug: string | null
          status: string | null
          title: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string | null
          id: string
          published_at?: string | null
          slug?: string | null
          status?: string | null
          title?: string | null
        }
        Update: {
          backed_up_at?: string | null
          id?: string
          published_at?: string | null
          slug?: string | null
          status?: string | null
          title?: string | null
        }
        Relationships: []
      }
      blog_tags: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      certificate_credit_uses: {
        Row: {
          proof_id: string
          used_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          proof_id: string
          used_at?: string
          user_id: string
        }
        Update: {
          proof_id?: string
          used_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "certificate_credit_uses_proof_id_fkey"
            columns: ["proof_id"]
            isOneToOne: true
            referencedRelation: "proof_records"
            referencedColumns: ["id"]
          },
        ]
      }
      certificate_credits: {
        Row: {
          balance: number
          earned_total: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance?: number
          earned_total?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          balance?: number
          earned_total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      certificates: {
        Row: {
          created_at: string | null
          fingerprint: string | null
          id: string
          identifier: string
          identifier_type: string
          pdf_url: string | null
          share_token: string | null
          trust_score: number | null
          user_id: string | null
          verdict: string
          verification_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          fingerprint?: string | null
          id?: string
          identifier: string
          identifier_type: string
          pdf_url?: string | null
          share_token?: string | null
          trust_score?: number | null
          user_id?: string | null
          verdict: string
          verification_id?: string | null
        }
        Update: {
          created_at?: string | null
          fingerprint?: string | null
          id?: string
          identifier?: string
          identifier_type?: string
          pdf_url?: string | null
          share_token?: string | null
          trust_score?: number | null
          user_id?: string | null
          verdict?: string
          verification_id?: string | null
        }
        Relationships: []
      }
      chat_threads: {
        Row: {
          created_at: string
          id: string
          messages: NonNullable<Json>
          results: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          messages?: NonNullable<Json>
          results?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          messages?: NonNullable<Json>
          results?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      checkout_recoveries: {
        Row: {
          attempts: number
          converted_at: string | null
          created_at: string
          email: string
          id: string
          last_error: string | null
          plan_name: string | null
          recovery_expires_at: string | null
          recovery_url: string
          sent_at: string | null
          skipped_reason: string | null
          stripe_session_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          converted_at?: string | null
          created_at?: string
          email: string
          id?: string
          last_error?: string | null
          plan_name?: string | null
          recovery_expires_at?: string | null
          recovery_url: string
          sent_at?: string | null
          skipped_reason?: string | null
          stripe_session_id: string
          user_id?: string | null
        }
        Update: {
          attempts?: number
          converted_at?: string | null
          created_at?: string
          email?: string
          id?: string
          last_error?: string | null
          plan_name?: string | null
          recovery_expires_at?: string | null
          recovery_url?: string
          sent_at?: string | null
          skipped_reason?: string | null
          stripe_session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      checkout_sessions: {
        Row: {
          amount: number
          created_at: string
          currency: string | null
          id: string
          plan_name: string
          status: string | null
          stripe_price_id: string
          stripe_session_id: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string | null
          id?: string
          plan_name: string
          status?: string | null
          stripe_price_id: string
          stripe_session_id: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string | null
          id?: string
          plan_name?: string
          status?: string | null
          stripe_price_id?: string
          stripe_session_id?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      community_stories: {
        Row: {
          created_at: string
          email: string | null
          experience_type: string
          id: string
          is_approved: boolean
          item_type: string
          name: string | null
          search_terms: unknown
          story: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          experience_type: string
          id?: string
          is_approved?: boolean
          item_type: string
          name?: string | null
          search_terms?: never
          story: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          email?: string | null
          experience_type?: string
          id?: string
          is_approved?: boolean
          item_type?: string
          name?: string | null
          search_terms?: never
          story?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      credit_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string | null
          description: string | null
          id: string
          stripe_session_id: string | null
          transaction_type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          created_at?: string | null
          description?: string | null
          id?: string
          stripe_session_id?: string | null
          transaction_type: string
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string | null
          description?: string | null
          id?: string
          stripe_session_id?: string | null
          transaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_portal_sessions: {
        Row: {
          created_at: string
          id: string
          stripe_session_id: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          stripe_session_id: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          stripe_session_id?: string
          user_id?: string | null
        }
        Relationships: []
      }
      email_leads: {
        Row: {
          created_at: string | null
          email: string
          fingerprint: string | null
          id: string
          identifier_type: string | null
          source: string | null
          verdict: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email: string
          fingerprint?: string | null
          id?: string
          identifier_type?: string | null
          source?: string | null
          verdict?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          fingerprint?: string | null
          id?: string
          identifier_type?: string | null
          source?: string | null
          verdict?: string | null
        }
        Relationships: []
      }
      email_opt_outs: {
        Row: {
          created_at: string
          email: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          note?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          note?: string | null
        }
        Relationships: []
      }
      fraud_analysis: {
        Row: {
          auto_action_taken: string | null
          created_at: string
          fraud_probability: number
          id: string
          indicators: Json | null
          recommendation: string | null
          report_id: string | null
          reviewed: boolean | null
          reviewed_at: string | null
          reviewed_by: string | null
        }
        ComputedFields: never
        Insert: {
          auto_action_taken?: string | null
          created_at?: string
          fraud_probability?: number
          id?: string
          indicators?: Json | null
          recommendation?: string | null
          report_id?: string | null
          reviewed?: boolean | null
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Update: {
          auto_action_taken?: string | null
          created_at?: string
          fraud_probability?: number
          id?: string
          indicators?: Json | null
          recommendation?: string | null
          report_id?: string | null
          reviewed?: boolean | null
          reviewed_at?: string | null
          reviewed_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fraud_analysis_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "stolen_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fraud_analysis_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "stolen_items_public"
            referencedColumns: ["id"]
          },
        ]
      }
      gsc_checks: {
        Row: {
          created_at: string
          id: string
          metric: string
          payload: NonNullable<Json>
          range_end: string | null
          range_start: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          metric: string
          payload?: NonNullable<Json>
          range_end?: string | null
          range_start?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          metric?: string
          payload?: NonNullable<Json>
          range_end?: string | null
          range_start?: string | null
        }
        Relationships: []
      }
      gsc_oauth_tokens: {
        Row: {
          access_token: string
          created_at: string | null
          expires_at: string | null
          id: string
          refresh_token: string | null
          scope: string | null
          token_type: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          refresh_token?: string | null
          scope?: string | null
          token_type?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_token?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          refresh_token?: string | null
          scope?: string | null
          token_type?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      newsletter_rate_limits: {
        Row: {
          attempts: number | null
          created_at: string | null
          id: string
          ip_hash: string
          window_start: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          created_at?: string | null
          id?: string
          ip_hash: string
          window_start?: string | null
        }
        Update: {
          attempts?: number | null
          created_at?: string | null
          id?: string
          ip_hash?: string
          window_start?: string | null
        }
        Relationships: []
      }
      newsletter_subscribers: {
        Row: {
          created_at: string
          email: string
          id: string
          is_subscribed: boolean
          subscribed_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          is_subscribed?: boolean
          subscribed_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          is_subscribed?: boolean
          subscribed_at?: string
        }
        Relationships: []
      }
      owner_alert_log: {
        Row: {
          created_at: string
          general_area: string | null
          id: string
          stolen_item_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          general_area?: string | null
          id?: string
          stolen_item_id: string
        }
        Update: {
          created_at?: string
          general_area?: string | null
          id?: string
          stolen_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_alert_log_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "owner_alert_log_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items_public"
            referencedColumns: ["id"]
          },
        ]
      }
      pending_verifications: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          item_type: string | null
          serial_number: string
          session_id: string
          user_intent: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string
          id?: string
          item_type?: string | null
          serial_number: string
          session_id: string
          user_intent?: string | null
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          item_type?: string | null
          serial_number?: string
          session_id?: string
          user_intent?: string | null
        }
        Relationships: []
      }
      plate_owner_business_leads: {
        Row: {
          company: string
          contact_name: string
          created_at: string
          id: string
          industry: string
          license_number: string | null
          monthly_volume: number
          phone: string
          updated_at: string
          work_email: string
        }
        ComputedFields: never
        Insert: {
          company: string
          contact_name: string
          created_at?: string
          id?: string
          industry: string
          license_number?: string | null
          monthly_volume: number
          phone: string
          updated_at?: string
          work_email: string
        }
        Update: {
          company?: string
          contact_name?: string
          created_at?: string
          id?: string
          industry?: string
          license_number?: string | null
          monthly_volume?: number
          phone?: string
          updated_at?: string
          work_email?: string
        }
        Relationships: []
      }
      plate_owner_kit_purchases: {
        Row: {
          created_at: string
          id: string
          payment_id: string
          plate: string
          selected_reason: string
          state: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          payment_id: string
          plate: string
          selected_reason: string
          state: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          payment_id?: string
          plate?: string
          selected_reason?: string
          state?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          billing_cycle_start_date: string | null
          created_at: string
          credit_balance: number | null
          email: string | null
          email_notifications_enabled: boolean | null
          free_searches_used: number | null
          full_name: string | null
          id: string
          is_promotion_winner: boolean | null
          is_trial_expired: boolean | null
          monthly_verification_limit: number | null
          promotion_expires_at: string | null
          promotion_searches_remaining: number | null
          search_count: number
          search_count_reset_at: string | null
          stripe_customer_id: string | null
          subscription_end: string | null
          subscription_interval: string | null
          subscription_tier: string | null
          terms_accepted: boolean | null
          terms_accepted_at: string | null
          trial_end_date: string | null
          trial_started_at: string | null
          updated_at: string
          verifications_used_this_month: number | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          billing_cycle_start_date?: string | null
          created_at?: string
          credit_balance?: number | null
          email?: string | null
          email_notifications_enabled?: boolean | null
          free_searches_used?: number | null
          full_name?: string | null
          id: string
          is_promotion_winner?: boolean | null
          is_trial_expired?: boolean | null
          monthly_verification_limit?: number | null
          promotion_expires_at?: string | null
          promotion_searches_remaining?: number | null
          search_count?: number
          search_count_reset_at?: string | null
          stripe_customer_id?: string | null
          subscription_end?: string | null
          subscription_interval?: string | null
          subscription_tier?: string | null
          terms_accepted?: boolean | null
          terms_accepted_at?: string | null
          trial_end_date?: string | null
          trial_started_at?: string | null
          updated_at?: string
          verifications_used_this_month?: number | null
        }
        Update: {
          avatar_url?: string | null
          billing_cycle_start_date?: string | null
          created_at?: string
          credit_balance?: number | null
          email?: string | null
          email_notifications_enabled?: boolean | null
          free_searches_used?: number | null
          full_name?: string | null
          id?: string
          is_promotion_winner?: boolean | null
          is_trial_expired?: boolean | null
          monthly_verification_limit?: number | null
          promotion_expires_at?: string | null
          promotion_searches_remaining?: number | null
          search_count?: number
          search_count_reset_at?: string | null
          stripe_customer_id?: string | null
          subscription_end?: string | null
          subscription_interval?: string | null
          subscription_tier?: string | null
          terms_accepted?: boolean | null
          terms_accepted_at?: string | null
          trial_end_date?: string | null
          trial_started_at?: string | null
          updated_at?: string
          verifications_used_this_month?: number | null
        }
        Relationships: []
      }
      proof_records: {
        Row: {
          category: string
          check_id: string | null
          created_at: string
          databases_queried: NonNullable<Json>
          deleted_at: string | null
          email: string | null
          id: string
          identifier_hash: string
          identifier_masked: string
          marketing_opt_in: boolean
          paid_at: string | null
          record_hash: string
          result: string
          source_search_id: string | null
          stripe_session_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          check_id?: string | null
          created_at?: string
          databases_queried?: NonNullable<Json>
          deleted_at?: string | null
          email?: string | null
          id?: string
          identifier_hash: string
          identifier_masked: string
          marketing_opt_in?: boolean
          paid_at?: string | null
          record_hash?: string
          result: string
          source_search_id?: string | null
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Update: {
          category?: string
          check_id?: string | null
          created_at?: string
          databases_queried?: NonNullable<Json>
          deleted_at?: string | null
          email?: string | null
          id?: string
          identifier_hash?: string
          identifier_masked?: string
          marketing_opt_in?: boolean
          paid_at?: string | null
          record_hash?: string
          result?: string
          source_search_id?: string | null
          stripe_session_id?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      purchases: {
        Row: {
          amount: number
          created_at: string
          currency: string | null
          fingerprint: string | null
          guest_email: string | null
          id: string
          status: string | null
          stripe_customer_id: string | null
          stripe_session_id: string | null
          updated_at: string
          user_id: string | null
          verification_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          currency?: string | null
          fingerprint?: string | null
          guest_email?: string | null
          id?: string
          status?: string | null
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string | null
          verification_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string | null
          fingerprint?: string | null
          guest_email?: string | null
          id?: string
          status?: string | null
          stripe_customer_id?: string | null
          stripe_session_id?: string | null
          updated_at?: string
          user_id?: string | null
          verification_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "purchases_verification_id_fkey"
            columns: ["verification_id"]
            isOneToOne: false
            referencedRelation: "verification_searches"
            referencedColumns: ["id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          action: string
          count: number | null
          created_at: string | null
          id: string
          user_id: string
          window_start: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          count?: number | null
          created_at?: string | null
          id?: string
          user_id: string
          window_start?: string | null
        }
        Update: {
          action?: string
          count?: number | null
          created_at?: string | null
          id?: string
          user_id?: string
          window_start?: string | null
        }
        Relationships: []
      }
      referral_codes: {
        Row: {
          code: string
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      referrals: {
        Row: {
          created_at: string
          referred_user_id: string
          referrer_rewarded: boolean
          referrer_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          referred_user_id: string
          referrer_rewarded?: boolean
          referrer_user_id: string
        }
        Update: {
          created_at?: string
          referred_user_id?: string
          referrer_rewarded?: boolean
          referrer_user_id?: string
        }
        Relationships: []
      }
      registered_items: {
        Row: {
          brand: string | null
          created_at: string
          description: string | null
          id: string
          identifier: string
          item_type: string
          model: string | null
          photo_paths: string[]
          proof_path: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string
          description?: string | null
          id?: string
          identifier: string
          item_type: string
          model?: string | null
          photo_paths?: string[]
          proof_path?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          brand?: string | null
          created_at?: string
          description?: string | null
          id?: string
          identifier?: string
          item_type?: string
          model?: string | null
          photo_paths?: string[]
          proof_path?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      report_disputes: {
        Row: {
          contact_email: string | null
          created_at: string
          id: string
          reason: string
          resolved_at: string | null
          status: string
          stolen_item_id: string
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          created_at?: string
          id?: string
          reason: string
          resolved_at?: string | null
          status?: string
          stolen_item_id: string
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          id?: string
          reason?: string
          resolved_at?: string | null
          status?: string
          stolen_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_disputes_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_disputes_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items_public"
            referencedColumns: ["id"]
          },
        ]
      }
      report_review_log: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string
          id: string
          note: string | null
          stolen_item_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          stolen_item_id: string
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string
          id?: string
          note?: string | null
          stolen_item_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "report_review_log_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "report_review_log_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items_public"
            referencedColumns: ["id"]
          },
        ]
      }
      search_events: {
        Row: {
          created_at: string
          fingerprint_hash: string | null
          id: number
          identifier_hash: string
          ip_hash: string | null
          item_type: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint_hash?: string | null
          id?: number
          identifier_hash: string
          ip_hash?: string | null
          item_type?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          fingerprint_hash?: string | null
          id?: number
          identifier_hash?: string
          ip_hash?: string | null
          item_type?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      shared_reports: {
        Row: {
          created_at: string | null
          id: string
          share_code: string
          stolen_item_id: string | null
          views: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          share_code: string
          stolen_item_id?: string | null
          views?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          share_code?: string
          stolen_item_id?: string | null
          views?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shared_reports_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shared_reports_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items_public"
            referencedColumns: ["id"]
          },
        ]
      }
      signup_attempts: {
        Row: {
          action: string
          created_at: string
          id: number
          ip_hash: string
        }
        ComputedFields: never
        Insert: {
          action?: string
          created_at?: string
          id?: never
          ip_hash: string
        }
        Update: {
          action?: string
          created_at?: string
          id?: never
          ip_hash?: string
        }
        Relationships: []
      }
      stolen_item_notifications: {
        Row: {
          created_at: string | null
          error_message: string | null
          id: string
          is_read: boolean | null
          message: string | null
          notification_data: Json | null
          notification_type: string
          read_at: string | null
          search_date: string | null
          searched_identifier: string | null
          sent_at: string | null
          status: string | null
          stolen_item_id: string | null
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_message?: string | null
          id?: string
          is_read?: boolean | null
          message?: string | null
          notification_data?: Json | null
          notification_type: string
          read_at?: string | null
          search_date?: string | null
          searched_identifier?: string | null
          sent_at?: string | null
          status?: string | null
          stolen_item_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          id?: string
          is_read?: boolean | null
          message?: string | null
          notification_data?: Json | null
          notification_type?: string
          read_at?: string | null
          search_date?: string | null
          searched_identifier?: string | null
          sent_at?: string | null
          status?: string | null
          stolen_item_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stolen_item_notifications_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stolen_item_notifications_stolen_item_id_fkey"
            columns: ["stolen_item_id"]
            isOneToOne: false
            referencedRelation: "stolen_items_public"
            referencedColumns: ["id"]
          },
        ]
      }
      stolen_items: {
        Row: {
          brand: string | null
          city: string | null
          contact_pref: string
          created_at: string
          date_stolen: string | null
          description: string | null
          id: string
          imei: string | null
          item_type: string
          location: string | null
          model: string | null
          photo_paths: string[]
          police_report_number: string | null
          police_report_path: string | null
          police_report_provided: boolean
          police_report_verified: boolean
          police_report_verified_at: string | null
          registered_item_id: string | null
          review_reason: string | null
          serial_number: string | null
          state: string | null
          status: string
          status_changed_at: string | null
          terms_accepted_at: string | null
          updated_at: string
          user_id: string | null
          vin: string | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          city?: string | null
          contact_pref?: string
          created_at?: string
          date_stolen?: string | null
          description?: string | null
          id?: string
          imei?: string | null
          item_type: string
          location?: string | null
          model?: string | null
          photo_paths?: string[]
          police_report_number?: string | null
          police_report_path?: string | null
          police_report_provided?: boolean
          police_report_verified?: boolean
          police_report_verified_at?: string | null
          registered_item_id?: string | null
          review_reason?: string | null
          serial_number?: string | null
          state?: string | null
          status?: string
          status_changed_at?: string | null
          terms_accepted_at?: string | null
          updated_at?: string
          user_id?: string | null
          vin?: string | null
        }
        Update: {
          brand?: string | null
          city?: string | null
          contact_pref?: string
          created_at?: string
          date_stolen?: string | null
          description?: string | null
          id?: string
          imei?: string | null
          item_type?: string
          location?: string | null
          model?: string | null
          photo_paths?: string[]
          police_report_number?: string | null
          police_report_path?: string | null
          police_report_provided?: boolean
          police_report_verified?: boolean
          police_report_verified_at?: string | null
          registered_item_id?: string | null
          review_reason?: string | null
          serial_number?: string | null
          state?: string | null
          status?: string
          status_changed_at?: string | null
          terms_accepted_at?: string | null
          updated_at?: string
          user_id?: string | null
          vin?: string | null
        }
        Relationships: []
      }
      stripe_webhook_events: {
        Row: {
          created_at: string | null
          error_message: string | null
          event_type: string
          id: string
          processed_at: string | null
          stripe_event_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_message?: string | null
          event_type: string
          id?: string
          processed_at?: string | null
          stripe_event_id: string
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          event_type?: string
          id?: string
          processed_at?: string | null
          stripe_event_id?: string
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          checks_limit: number | null
          checks_used: number | null
          checks_used_this_month: number | null
          created_at: string | null
          fingerprint: string | null
          id: string
          period_end: string | null
          phone_lookups_used: number
          plan: string | null
          status: string | null
          stripe_customer_id: string | null
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          checks_limit?: number | null
          checks_used?: number | null
          checks_used_this_month?: number | null
          created_at?: string | null
          fingerprint?: string | null
          id?: string
          period_end?: string | null
          phone_lookups_used?: number
          plan?: string | null
          status?: string | null
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          checks_limit?: number | null
          checks_used?: number | null
          checks_used_this_month?: number | null
          created_at?: string | null
          fingerprint?: string | null
          id?: string
          period_end?: string | null
          phone_lookups_used?: number
          plan?: string | null
          status?: string | null
          stripe_customer_id?: string | null
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      theft_records: {
        Row: {
          agency: string | null
          caliber: string | null
          case_number: string | null
          city: string | null
          description: string | null
          id: number
          identifier_norm: string
          identifier_raw: string | null
          imported_at: string
          item_type: string
          item_type_detail: string | null
          make: string | null
          model: string | null
          reported_date: string | null
          reported_year: number | null
          source_key: string
          source_record_id: string | null
          state: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          agency?: string | null
          caliber?: string | null
          case_number?: string | null
          city?: string | null
          description?: string | null
          id?: number
          identifier_norm: string
          identifier_raw?: string | null
          imported_at?: string
          item_type: string
          item_type_detail?: string | null
          make?: string | null
          model?: string | null
          reported_date?: string | null
          reported_year?: number | null
          source_key: string
          source_record_id?: string | null
          state?: string | null
          status: string
        }
        Update: {
          agency?: string | null
          caliber?: string | null
          case_number?: string | null
          city?: string | null
          description?: string | null
          id?: number
          identifier_norm?: string
          identifier_raw?: string | null
          imported_at?: string
          item_type?: string
          item_type_detail?: string | null
          make?: string | null
          model?: string | null
          reported_date?: string | null
          reported_year?: number | null
          source_key?: string
          source_record_id?: string | null
          state?: string | null
          status?: string
        }
        Relationships: []
      }
      usage_tracking: {
        Row: {
          check_count: number | null
          check_type: string | null
          created_at: string | null
          fingerprint: string
          id: string
          identifier: string | null
          last_check_at: string | null
          result: Json | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          check_count?: number | null
          check_type?: string | null
          created_at?: string | null
          fingerprint: string
          id?: string
          identifier?: string | null
          last_check_at?: string | null
          result?: Json | null
          user_id?: string | null
        }
        Update: {
          check_count?: number | null
          check_type?: string | null
          created_at?: string | null
          fingerprint?: string
          id?: string
          identifier?: string | null
          last_check_at?: string | null
          result?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_watchlist: {
        Row: {
          alert_email: boolean | null
          alerted_at: string | null
          created_at: string | null
          description: string | null
          id: string
          identifier: string
          item_type: string
          last_checked_at: string | null
          last_sources: Json | null
          last_status: string | null
          user_id: string
          watch_until: string | null
        }
        ComputedFields: never
        Insert: {
          alert_email?: boolean | null
          alerted_at?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          identifier: string
          item_type: string
          last_checked_at?: string | null
          last_sources?: Json | null
          last_status?: string | null
          user_id: string
          watch_until?: string | null
        }
        Update: {
          alert_email?: boolean | null
          alerted_at?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          identifier?: string
          item_type?: string
          last_checked_at?: string | null
          last_sources?: Json | null
          last_status?: string | null
          user_id?: string
          watch_until?: string | null
        }
        Relationships: []
      }
      verification_results: {
        Row: {
          api_response: Json | null
          api_source: string
          billed_as: string | null
          checkmend_report_id: string | null
          confidence_score: number | null
          created_at: string
          data_retention_until: string | null
          device_specifications: Json | null
          due_diligence_data: Json | null
          id: string
          insurance_history: Json | null
          item_type: string
          network_status: Json | null
          overage_cost: number | null
          ownership_verification: Json | null
          property_address: string | null
          recipero_report_id: string | null
          risk_assessment: Json | null
          serial_number: string
          updated_at: string
          user_id: string
          verification_status: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          api_response?: Json | null
          api_source: string
          billed_as?: string | null
          checkmend_report_id?: string | null
          confidence_score?: number | null
          created_at?: string
          data_retention_until?: string | null
          device_specifications?: Json | null
          due_diligence_data?: Json | null
          id?: string
          insurance_history?: Json | null
          item_type: string
          network_status?: Json | null
          overage_cost?: number | null
          ownership_verification?: Json | null
          property_address?: string | null
          recipero_report_id?: string | null
          risk_assessment?: Json | null
          serial_number: string
          updated_at?: string
          user_id: string
          verification_status: string
          verified_at?: string
        }
        Update: {
          api_response?: Json | null
          api_source?: string
          billed_as?: string | null
          checkmend_report_id?: string | null
          confidence_score?: number | null
          created_at?: string
          data_retention_until?: string | null
          device_specifications?: Json | null
          due_diligence_data?: Json | null
          id?: string
          insurance_history?: Json | null
          item_type?: string
          network_status?: Json | null
          overage_cost?: number | null
          ownership_verification?: Json | null
          property_address?: string | null
          recipero_report_id?: string | null
          risk_assessment?: Json | null
          serial_number?: string
          updated_at?: string
          user_id?: string
          verification_status?: string
          verified_at?: string
        }
        Relationships: []
      }
      verification_searches: {
        Row: {
          created_at: string
          fingerprint: string | null
          id: string
          item_type: string
          result: Json | null
          serial_number: string
          share_token: string
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint?: string | null
          id?: string
          item_type: string
          result?: Json | null
          serial_number: string
          share_token?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          fingerprint?: string | null
          id?: string
          item_type?: string
          result?: Json | null
          serial_number?: string
          share_token?: string
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      community_stories_public: {
        Row: {
          created_at: string | null
          experience_type: string | null
          id: string | null
          is_approved: boolean | null
          item_type: string | null
          story: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          experience_type?: string | null
          id?: string | null
          is_approved?: boolean | null
          item_type?: string | null
          story?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          experience_type?: string | null
          id?: string | null
          is_approved?: boolean | null
          item_type?: string | null
          story?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      stolen_items_public: {
        Row: {
          brand: string | null
          created_at: string | null
          date_stolen: string | null
          description: string | null
          id: string | null
          imei: string | null
          item_type: string | null
          location: string | null
          model: string | null
          serial_number: string | null
          status: string | null
          updated_at: string | null
          vin: string | null
        }
        ComputedFields: never
        Insert: {
          brand?: string | null
          created_at?: string | null
          date_stolen?: string | null
          description?: string | null
          id?: string | null
          imei?: string | null
          item_type?: string | null
          location?: string | null
          model?: string | null
          serial_number?: string | null
          status?: string | null
          updated_at?: string | null
          vin?: string | null
        }
        Update: {
          brand?: string | null
          created_at?: string | null
          date_stolen?: string | null
          description?: string | null
          id?: string | null
          imei?: string | null
          item_type?: string | null
          location?: string | null
          model?: string | null
          serial_number?: string | null
          status?: string | null
          updated_at?: string | null
          vin?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      add_certificate_credit: { Args: { p_user: string }; Returns: undefined }
      admin_growth_summary: { Args: { p_days?: number }; Returns: Json }
      check_auth_rate_limit: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      check_enhanced_rate_limit: {
        Args: {
          action_type: string
          ip_address?: string
          max_requests?: number
          user_identifier: string
          window_minutes?: number
        }
        Returns: Json
      }
      check_item_verification_status: {
        Args: { item_identifier: string; item_type_param?: string }
        Returns: Json
      }
      check_secure_rate_limit: {
        Args: {
          action_type: string
          max_requests?: number
          user_identifier: string
          window_minutes?: number
        }
        Returns: Json
      }
      check_stolen_item_public: {
        Args: { check_identifier: string; check_type?: string }
        Returns: Json
      }
      claim_lifetime_free_check: {
        Args: { p_fingerprint: string; p_ip_key?: string; p_user_id: string }
        Returns: boolean
      }
      claim_proof_record: { Args: { p_id: string }; Returns: boolean }
      claim_referral: { Args: { p_code: string }; Returns: string }
      clean_expired_pending_verifications: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      create_proof_record: {
        Args: {
          p_category: string
          p_check_id?: string
          p_databases_queried: Json
          p_email?: string
          p_identifier_hash: string
          p_identifier_masked: string
          p_marketing_opt_in?: boolean
          p_result: string
        }
        Returns: string
      }
      flathead_row_cells: { Args: { tr: string }; Returns: string[] }
      generate_api_key: { Args: Record<PropertyKey, never>; Returns: string }
      generate_proof_record_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      generate_unique_clean_slug: {
        Args: { input_slug: string; post_id: string }
        Returns: string
      }
      get_certificate_by_share_token: {
        Args: { p_share_token: string }
        Returns: {
          created_at: string | null
          fingerprint: string | null
          id: string
          identifier: string
          identifier_type: string
          pdf_url: string | null
          share_token: string | null
          trust_score: number | null
          user_id: string | null
          verdict: string
          verification_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "certificates"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_complete_schema: { Args: Record<PropertyKey, never>; Returns: Json }
      get_current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_my_plan_summary: { Args: Record<PropertyKey, never>; Returns: Json }
      get_my_referral_code: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_my_referral_summary: {
        Args: Record<PropertyKey, never>
        Returns: {
          code: string
          credits: number
          friends_joined: number
        }[]
      }
      get_newsletter_subscriber_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      get_proof_record_paid: { Args: { p_id: string }; Returns: string }
      get_proof_record_public: {
        Args: { p_id: string }
        Returns: {
          category: string
          created_at: string
          databases_queried: Json
          deleted_at: string
          id: string
          identifier_masked: string
          record_hash: string
          result: string
        }[]
      }
      get_public_community_stories: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          experience_type: string
          id: string
          is_approved: boolean
          item_type: string
          name: string
          story: string
          updated_at: string
        }[]
      }
      get_shared_report_by_code: {
        Args: { p_share_code: string }
        Returns: {
          created_at: string | null
          id: string
          share_code: string
          stolen_item_id: string | null
          views: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "shared_reports"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      increment_search_count: { Args: { user_id: string }; Returns: number }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_authenticated_user: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_service_role: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_service_role_or_admin: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      public_checks_run_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      public_stolen_property_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      redeem_certificate_credit: {
        Args: { p_proof_id: string }
        Returns: string
      }
      refresh_ak_stolen_vehicles: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      refresh_flathead_stolen: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      reset_monthly_verifications: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      retrieve_pending_verification: {
        Args: { p_session_id: string }
        Returns: Json
      }
      save_pending_verification: {
        Args: {
          p_item_type?: string
          p_serial_number: string
          p_session_id: string
          p_user_intent?: string
        }
        Returns: Json
      }
      search_risk_hotlist: {
        Args: { p_min_connections?: number }
        Returns: {
          distinct_accounts: number
          distinct_connections: number
          identifier_hash: string
          item_type: string
          last_seen: string
          total_checks: number
        }[]
      }
      search_risk_signal: {
        Args: { p_days?: number; p_identifier_hash: string }
        Returns: {
          distinct_accounts: number
          distinct_connections: number
          first_seen: string
          total_checks: number
        }[]
      }
      subscribe_to_newsletter: { Args: { user_email: string }; Returns: Json }
      subscribe_to_newsletter_secure: {
        Args: { client_ip?: string; user_email: string }
        Returns: Json
      }
      validate_and_track_api_usage: {
        Args: {
          p_api_key: string
          p_endpoint: string
          p_identifier?: string
          p_ip_address?: string
          p_user_agent?: string
        }
        Returns: Json
      }
      validate_api_key_access: {
        Args: { key_user_id: string }
        Returns: boolean
      }
      validate_serial_number_enhanced: {
        Args: { input_serial: string }
        Returns: Json
      }
      validate_serial_number_secure: {
        Args: { input_serial: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const

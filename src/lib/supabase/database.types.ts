export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type RoleSlug =
  | "student"
  | "super_admin"
  | "content_admin"
  | "medical_reviewer"
  | "finance_admin"
  | "support_admin";

export type PassportVisibility = "private" | "unlisted" | "public";
export type GraphicsPreference =
  | "high_3d"
  | "battery_saver_3d"
  | "accessible_2d";

export type InteractionType =
  | "NODE_INSPECT"
  | "PROMPT_BUILDER"
  | "TRIAGE_ROUTER"
  | "EVIDENCE_MATCH"
  | "PRIVACY_GATE";

export type ChallengeStatus =
  | "draft"
  | "review"
  | "approved"
  | "published"
  | "archived";

export type AivaMood = "neutral" | "hinting" | "alert" | "celebrating";

export interface Database {
  public: {
    Tables: {
      roles: {
        Row: {
          id: string;
          slug: RoleSlug;
          name: string;
          description: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: RoleSlug;
          name: string;
          description?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: RoleSlug;
          name?: string;
          description?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          role_id: string;
          email: string;
          full_name: string;
          institution_name: string;
          study_year: string;
          city: string;
          state: string;
          address: string;
          country: string;
          pin_code: string;
          phone: string;
          avatar_url: string | null;
          passport_visibility: PassportVisibility;
          passport_slug: string | null;
          onboarding_completed: boolean;
          graphics_preference: GraphicsPreference;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role_id: string;
          email: string;
          full_name?: string;
          institution_name?: string;
          study_year?: string;
          city?: string;
          state?: string;
          address?: string;
          country?: string;
          pin_code?: string;
          phone?: string;
          avatar_url?: string | null;
          passport_visibility?: PassportVisibility;
          passport_slug?: string | null;
          onboarding_completed?: boolean;
          graphics_preference?: GraphicsPreference;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role_id?: string;
          email?: string;
          full_name?: string;
          institution_name?: string;
          study_year?: string;
          city?: string;
          state?: string;
          address?: string;
          country?: string;
          pin_code?: string;
          phone?: string;
          avatar_url?: string | null;
          passport_visibility?: PassportVisibility;
          passport_slug?: string | null;
          onboarding_completed?: boolean;
          graphics_preference?: GraphicsPreference;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_role_id_fkey";
            columns: ["role_id"];
            referencedRelation: "roles";
            referencedColumns: ["id"];
          },
        ];
      };
      levels: {
        Row: {
          id: string;
          level_number: number;
          slug: string;
          code: "L1" | "L2" | "L3" | "L4" | "L5";
          title: string;
          badge_name: string;
          room_name: string;
          accent_hex: string;
          summary: string;
          learning_outcomes: Json;
          pass_threshold_score: number;
          max_score: number;
          requires_safety_pass: boolean;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          level_number: number;
          slug: string;
          code: "L1" | "L2" | "L3" | "L4" | "L5";
          title: string;
          badge_name: string;
          room_name: string;
          accent_hex: string;
          summary: string;
          learning_outcomes?: Json;
          pass_threshold_score?: number;
          max_score?: number;
          requires_safety_pass?: boolean;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          level_number?: number;
          slug?: string;
          code?: "L1" | "L2" | "L3" | "L4" | "L5";
          title?: string;
          badge_name?: string;
          room_name?: string;
          accent_hex?: string;
          summary?: string;
          learning_outcomes?: Json;
          pass_threshold_score?: number;
          max_score?: number;
          requires_safety_pass?: boolean;
          is_published?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      level_prices: {
        Row: {
          id: string;
          level_id: string | null;
          sku: string;
          currency: string;
          base_amount_paise: number;
          gst_rate_bps: number;
          gst_amount_paise: number;
          total_amount_paise: number;
          is_bundle: boolean;
          is_active: boolean;
          effective_from: string;
          effective_until: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          level_id?: string | null;
          sku: string;
          currency?: string;
          base_amount_paise: number;
          gst_rate_bps?: number;
          gst_amount_paise: number;
          total_amount_paise: number;
          is_bundle?: boolean;
          is_active?: boolean;
          effective_from?: string;
          effective_until?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          level_id?: string | null;
          sku?: string;
          currency?: string;
          base_amount_paise?: number;
          gst_rate_bps?: number;
          gst_amount_paise?: number;
          total_amount_paise?: number;
          is_bundle?: boolean;
          is_active?: boolean;
          effective_from?: string;
          effective_until?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      challenges: {
        Row: {
          id: string;
          level_id: string;
          challenge_number: number;
          slug: string;
          station_code: string;
          interaction_type: InteractionType;
          is_mandatory_safety: boolean;
          points: number;
          active_version_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          level_id: string;
          challenge_number: number;
          slug: string;
          station_code: string;
          interaction_type: InteractionType;
          is_mandatory_safety?: boolean;
          points?: number;
          active_version_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          level_id?: string;
          challenge_number?: number;
          slug?: string;
          station_code?: string;
          interaction_type?: InteractionType;
          is_mandatory_safety?: boolean;
          points?: number;
          active_version_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      challenge_versions: {
        Row: {
          id: string;
          challenge_id: string;
          version_number: number;
          status: ChallengeStatus;
          title: string;
          scenario_brief: string;
          aiva_intro_dialogue: Json;
          station_payload: Json;
          learning_objective: string;
          created_by: string | null;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          challenge_id: string;
          version_number: number;
          status?: ChallengeStatus;
          title: string;
          scenario_brief: string;
          aiva_intro_dialogue?: Json;
          station_payload?: Json;
          learning_objective?: string;
          created_by?: string | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          challenge_id?: string;
          version_number?: number;
          status?: ChallengeStatus;
          title?: string;
          scenario_brief?: string;
          aiva_intro_dialogue?: Json;
          station_payload?: Json;
          learning_objective?: string;
          created_by?: string | null;
          published_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      story_nodes: {
        Row: {
          id: string;
          challenge_version_id: string;
          node_key: string;
          node_type:
            | "entry"
            | "prompt"
            | "decision"
            | "remediation"
            | "feedback"
            | "terminal";
          aiva_mood: AivaMood;
          speaker: string;
          dialogue_text: string;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          challenge_version_id: string;
          node_key: string;
          node_type:
            | "entry"
            | "prompt"
            | "decision"
            | "remediation"
            | "feedback"
            | "terminal";
          aiva_mood?: AivaMood;
          speaker?: string;
          dialogue_text: string;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          challenge_version_id?: string;
          node_key?: string;
          node_type?:
            | "entry"
            | "prompt"
            | "decision"
            | "remediation"
            | "feedback"
            | "terminal";
          aiva_mood?: AivaMood;
          speaker?: string;
          dialogue_text?: string;
          metadata?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      story_edges: {
        Row: {
          id: string;
          challenge_version_id: string;
          from_node_id: string;
          to_node_id: string;
          condition_key: string;
          label: string;
          triggers_alert: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          challenge_version_id: string;
          from_node_id: string;
          to_node_id: string;
          condition_key: string;
          label: string;
          triggers_alert?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          challenge_version_id?: string;
          from_node_id?: string;
          to_node_id?: string;
          condition_key?: string;
          label?: string;
          triggers_alert?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      answer_rubrics: {
        Row: {
          id: string;
          challenge_version_id: string;
          interaction_type: InteractionType;
          rubric_config: Json;
          max_points: number;
          explanation_text: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          challenge_version_id: string;
          interaction_type: InteractionType;
          rubric_config?: Json;
          max_points?: number;
          explanation_text?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          challenge_version_id?: string;
          interaction_type?: InteractionType;
          rubric_config?: Json;
          max_points?: number;
          explanation_text?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      assessment_attempts: {
        Row: {
          id: string;
          user_id: string;
          level_id: string;
          attempt_number: number;
          status: "in_progress" | "submitted" | "passed" | "failed";
          total_score: number;
          safety_passed: boolean;
          started_at: string;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          level_id: string;
          attempt_number?: number;
          status?: "in_progress" | "submitted" | "passed" | "failed";
          total_score?: number;
          safety_passed?: boolean;
          started_at?: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          level_id?: string;
          attempt_number?: number;
          status?: "in_progress" | "submitted" | "passed" | "failed";
          total_score?: number;
          safety_passed?: boolean;
          started_at?: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      assessment_responses: {
        Row: {
          id: string;
          attempt_id: string;
          user_id: string;
          challenge_id: string;
          challenge_version_id: string;
          submitted_payload: Json;
          score_awarded: number;
          is_correct: boolean;
          feedback_summary: string;
          graded_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          attempt_id: string;
          user_id: string;
          challenge_id: string;
          challenge_version_id: string;
          submitted_payload?: Json;
          score_awarded?: number;
          is_correct?: boolean;
          feedback_summary?: string;
          graded_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          attempt_id?: string;
          user_id?: string;
          challenge_id?: string;
          challenge_version_id?: string;
          submitted_payload?: Json;
          score_awarded?: number;
          is_correct?: boolean;
          feedback_summary?: string;
          graded_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      student_progress: {
        Row: {
          id: string;
          user_id: string;
          level_id: string;
          completed_challenges_count: number;
          best_score: number;
          safety_challenge_passed: boolean;
          status: "locked" | "unlocked" | "in_progress" | "completed";
          last_station_code: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          level_id: string;
          completed_challenges_count?: number;
          best_score?: number;
          safety_challenge_passed?: boolean;
          status?: "locked" | "unlocked" | "in_progress" | "completed";
          last_station_code?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          level_id?: string;
          completed_challenges_count?: number;
          best_score?: number;
          safety_challenge_passed?: boolean;
          status?: "locked" | "unlocked" | "in_progress" | "completed";
          last_station_code?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          level_price_id: string;
          level_id: string | null;
          razorpay_order_id: string;
          receipt_number: string;
          currency: string;
          base_amount_paise: number;
          gst_amount_paise: number;
          total_amount_paise: number;
          status:
            | "created"
            | "pending"
            | "paid"
            | "failed"
            | "refunded"
            | "cancelled";
          notes: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          level_price_id: string;
          level_id?: string | null;
          razorpay_order_id: string;
          receipt_number: string;
          currency?: string;
          base_amount_paise: number;
          gst_amount_paise: number;
          total_amount_paise: number;
          status?:
            | "created"
            | "pending"
            | "paid"
            | "failed"
            | "refunded"
            | "cancelled";
          notes?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          level_price_id?: string;
          level_id?: string | null;
          razorpay_order_id?: string;
          receipt_number?: string;
          currency?: string;
          base_amount_paise?: number;
          gst_amount_paise?: number;
          total_amount_paise?: number;
          status?:
            | "created"
            | "pending"
            | "paid"
            | "failed"
            | "refunded"
            | "cancelled";
          notes?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      level_unlocks: {
        Row: {
          id: string;
          user_id: string;
          level_id: string;
          unlock_source: "payment" | "admin_grant" | "scholarship";
          order_id: string | null;
          unlocked_by: string | null;
          unlocked_at: string;
          revoked_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          level_id: string;
          unlock_source: "payment" | "admin_grant" | "scholarship";
          order_id?: string | null;
          unlocked_by?: string | null;
          unlocked_at?: string;
          revoked_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          level_id?: string;
          unlock_source?: "payment" | "admin_grant" | "scholarship";
          order_id?: string | null;
          unlocked_by?: string | null;
          unlocked_at?: string;
          revoked_at?: string | null;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          order_id: string;
          user_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string | null;
          signature_verified: boolean;
          webhook_event_id: string | null;
          method: string | null;
          amount_paise: number;
          currency: string;
          status:
            | "initiated"
            | "authorized"
            | "captured"
            | "failed"
            | "refunded";
          raw_payload: Json;
          captured_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          user_id: string;
          razorpay_payment_id: string;
          razorpay_signature?: string | null;
          signature_verified?: boolean;
          webhook_event_id?: string | null;
          method?: string | null;
          amount_paise: number;
          currency?: string;
          status?:
            | "initiated"
            | "authorized"
            | "captured"
            | "failed"
            | "refunded";
          raw_payload?: Json;
          captured_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          user_id?: string;
          razorpay_payment_id?: string;
          razorpay_signature?: string | null;
          signature_verified?: boolean;
          webhook_event_id?: string | null;
          method?: string | null;
          amount_paise?: number;
          currency?: string;
          status?:
            | "initiated"
            | "authorized"
            | "captured"
            | "failed"
            | "refunded";
          raw_payload?: Json;
          captured_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      refunds: {
        Row: {
          id: string;
          payment_id: string;
          order_id: string;
          user_id: string;
          razorpay_refund_id: string | null;
          amount_paise: number;
          reason: string;
          status:
            | "requested"
            | "processing"
            | "processed"
            | "rejected"
            | "failed";
          processed_by: string | null;
          processed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          payment_id: string;
          order_id: string;
          user_id: string;
          razorpay_refund_id?: string | null;
          amount_paise: number;
          reason: string;
          status?:
            | "requested"
            | "processing"
            | "processed"
            | "rejected"
            | "failed";
          processed_by?: string | null;
          processed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          payment_id?: string;
          order_id?: string;
          user_id?: string;
          razorpay_refund_id?: string | null;
          amount_paise?: number;
          reason?: string;
          status?:
            | "requested"
            | "processing"
            | "processed"
            | "rejected"
            | "failed";
          processed_by?: string | null;
          processed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      badges: {
        Row: {
          id: string;
          level_id: string | null;
          code: string;
          title: string;
          subtitle: string;
          badge_type: "level_badge" | "digital_white_coat";
          accent_hex: string;
          emblem_key: string;
          assessed_outcomes: Json;
          non_clinical_disclaimer: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          level_id?: string | null;
          code: string;
          title: string;
          subtitle: string;
          badge_type: "level_badge" | "digital_white_coat";
          accent_hex: string;
          emblem_key: string;
          assessed_outcomes?: Json;
          non_clinical_disclaimer: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          level_id?: string | null;
          code?: string;
          title?: string;
          subtitle?: string;
          badge_type?: "level_badge" | "digital_white_coat";
          accent_hex?: string;
          emblem_key?: string;
          assessed_outcomes?: Json;
          non_clinical_disclaimer?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      badge_issuances: {
        Row: {
          id: string;
          user_id: string;
          badge_id: string;
          credential_id: string;
          recipient_name_snapshot: string;
          institution_snapshot: string;
          score_snapshot: number | null;
          status: "active" | "revoked";
          issued_at: string;
          revoked_at: string | null;
          revoked_by: string | null;
          revocation_reason: string | null;
          metadata: Json;
        };
        Insert: {
          id?: string;
          user_id: string;
          badge_id: string;
          credential_id: string;
          recipient_name_snapshot: string;
          institution_snapshot?: string;
          score_snapshot?: number | null;
          status?: "active" | "revoked";
          issued_at?: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
          revocation_reason?: string | null;
          metadata?: Json;
        };
        Update: {
          id?: string;
          user_id?: string;
          badge_id?: string;
          credential_id?: string;
          recipient_name_snapshot?: string;
          institution_snapshot?: string;
          score_snapshot?: number | null;
          status?: "active" | "revoked";
          issued_at?: string;
          revoked_at?: string | null;
          revoked_by?: string | null;
          revocation_reason?: string | null;
          metadata?: Json;
        };
        Relationships: [];
      };
      credential_verifications: {
        Row: {
          id: string;
          badge_issuance_id: string | null;
          credential_id_queried: string;
          verification_result: "valid" | "revoked" | "not_found";
          verifier_context: Json;
          verified_at: string;
        };
        Insert: {
          id?: string;
          badge_issuance_id?: string | null;
          credential_id_queried: string;
          verification_result: "valid" | "revoked" | "not_found";
          verifier_context?: Json;
          verified_at?: string;
        };
        Update: {
          id?: string;
          badge_issuance_id?: string | null;
          credential_id_queried?: string;
          verification_result?: "valid" | "revoked" | "not_found";
          verifier_context?: Json;
          verified_at?: string;
        };
        Relationships: [];
      };
      content_reviews: {
        Row: {
          id: string;
          challenge_version_id: string;
          reviewer_id: string;
          from_status: string;
          to_status: string;
          decision:
            | "submitted"
            | "approved"
            | "changes_requested"
            | "published"
            | "archived";
          review_notes: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          challenge_version_id: string;
          reviewer_id: string;
          from_status: string;
          to_status: string;
          decision:
            | "submitted"
            | "approved"
            | "changes_requested"
            | "published"
            | "archived";
          review_notes?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          challenge_version_id?: string;
          reviewer_id?: string;
          from_status?: string;
          to_status?: string;
          decision?:
            | "submitted"
            | "approved"
            | "changes_requested"
            | "published"
            | "archived";
          review_notes?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: string;
          actor_id: string | null;
          actor_role: string;
          action: string;
          entity_type: string;
          entity_id: string;
          before_state: Json | null;
          after_state: Json | null;
          ip_hash: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          actor_id?: string | null;
          actor_role?: string;
          action: string;
          entity_type: string;
          entity_id: string;
          before_state?: Json | null;
          after_state?: Json | null;
          ip_hash?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          actor_id?: string | null;
          actor_role?: string;
          action?: string;
          entity_type?: string;
          entity_id?: string;
          before_state?: Json | null;
          after_state?: Json | null;
          ip_hash?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      support_requests: {
        Row: {
          id: string;
          user_id: string | null;
          full_name: string;
          email: string;
          institution_name: string;
          category:
            | "general"
            | "technical"
            | "billing"
            | "refund"
            | "institutional"
            | "privacy";
          subject: string;
          message: string;
          status: "open" | "in_progress" | "resolved" | "closed";
          assigned_to: string | null;
          resolution_notes: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          full_name: string;
          email: string;
          institution_name?: string;
          category:
            | "general"
            | "technical"
            | "billing"
            | "refund"
            | "institutional"
            | "privacy";
          subject: string;
          message: string;
          status?: "open" | "in_progress" | "resolved" | "closed";
          assigned_to?: string | null;
          resolution_notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          full_name?: string;
          email?: string;
          institution_name?: string;
          category?:
            | "general"
            | "technical"
            | "billing"
            | "refund"
            | "institutional"
            | "privacy";
          subject?: string;
          message?: string;
          status?: "open" | "in_progress" | "resolved" | "closed";
          assigned_to?: string | null;
          resolution_notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      admin_security_config: {
        Row: {
          id: string;
          password_hash: string;
          password_salt: string;
          password_version: number;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          id: string;
          password_hash: string;
          password_salt: string;
          password_version?: number;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          password_hash?: string;
          password_salt?: string;
          password_version?: number;
          updated_by?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      course_orders: {
        Row: {
          id: string;
          user_id: string;
          course_slug: string;
          level_code: "PE1" | "PE2" | "PE3" | "PE4" | "ALL";
          sku: string;
          razorpay_order_id: string;
          receipt_number: string;
          currency: string;
          base_amount_paise: number;
          gst_amount_paise: number;
          total_amount_paise: number;
          status:
            | "created"
            | "pending"
            | "paid"
            | "failed"
            | "refunded"
            | "cancelled";
          notes: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_slug?: string;
          level_code: "PE1" | "PE2" | "PE3" | "PE4" | "ALL";
          sku: string;
          razorpay_order_id: string;
          receipt_number: string;
          currency?: string;
          base_amount_paise: number;
          gst_amount_paise: number;
          total_amount_paise: number;
          status?:
            | "created"
            | "pending"
            | "paid"
            | "failed"
            | "refunded"
            | "cancelled";
          notes?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_slug?: string;
          level_code?: "PE1" | "PE2" | "PE3" | "PE4" | "ALL";
          sku?: string;
          razorpay_order_id?: string;
          receipt_number?: string;
          currency?: string;
          base_amount_paise?: number;
          gst_amount_paise?: number;
          total_amount_paise?: number;
          status?:
            | "created"
            | "pending"
            | "paid"
            | "failed"
            | "refunded"
            | "cancelled";
          notes?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      course_payments: {
        Row: {
          id: string;
          order_id: string;
          user_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string | null;
          signature_verified: boolean;
          webhook_event_id: string | null;
          method: string | null;
          amount_paise: number;
          currency: string;
          status:
            | "initiated"
            | "authorized"
            | "captured"
            | "failed"
            | "refunded";
          raw_payload: Json;
          captured_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          user_id: string;
          razorpay_payment_id: string;
          razorpay_signature?: string | null;
          signature_verified?: boolean;
          webhook_event_id?: string | null;
          method?: string | null;
          amount_paise: number;
          currency?: string;
          status?:
            | "initiated"
            | "authorized"
            | "captured"
            | "failed"
            | "refunded";
          raw_payload?: Json;
          captured_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          user_id?: string;
          razorpay_payment_id?: string;
          razorpay_signature?: string | null;
          signature_verified?: boolean;
          webhook_event_id?: string | null;
          method?: string | null;
          amount_paise?: number;
          currency?: string;
          status?:
            | "initiated"
            | "authorized"
            | "captured"
            | "failed"
            | "refunded";
          raw_payload?: Json;
          captured_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      course_unlocks: {
        Row: {
          id: string;
          user_id: string;
          course_slug: string;
          level_code: "PE1" | "PE2" | "PE3" | "PE4";
          unlock_source: "free" | "payment" | "admin_grant" | "scholarship";
          order_id: string | null;
          unlocked_at: string;
          revoked_at: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_slug?: string;
          level_code: "PE1" | "PE2" | "PE3" | "PE4";
          unlock_source: "free" | "payment" | "admin_grant" | "scholarship";
          order_id?: string | null;
          unlocked_at?: string;
          revoked_at?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_slug?: string;
          level_code?: "PE1" | "PE2" | "PE3" | "PE4";
          unlock_source?: "free" | "payment" | "admin_grant" | "scholarship";
          order_id?: string | null;
          unlocked_at?: string;
          revoked_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      verify_credential: {
        Args: { p_credential_id: string };
        Returns: {
          credential_id: string;
          status: string;
          recipient_name: string;
          institution_name: string;
          badge_code: string;
          badge_title: string;
          badge_type: string;
          accent_hex: string;
          issued_at: string;
          revoked_at: string | null;
          non_clinical_disclaimer: string;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

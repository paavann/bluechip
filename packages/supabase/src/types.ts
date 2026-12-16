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
      advertising_consents: {
        Row: {
          choice: string
          id: string
          notice_text: string
          notice_version: string
          recorded_at: string
          visitor_id: string
        }
        Insert: {
          choice: string
          id?: string
          notice_text: string
          notice_version: string
          recorded_at?: string
          visitor_id: string
        }
        Update: {
          choice?: string
          id?: string
          notice_text?: string
          notice_version?: string
          recorded_at?: string
          visitor_id?: string
        }
        Relationships: []
      }
      ai_conversations: {
        Row: {
          copilot_slug: string
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          copilot_slug: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          copilot_slug?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
          user_id: string
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
          user_id: string
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "ai_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      approved_members: {
        Row: {
          created_at: string
          created_by: string | null
          display_name: string | null
          email: string
          expires_at: string | null
          id: string
          note: string
          status: Database["public"]["Enums"]["membership_status"]
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          display_name?: string | null
          email: string
          expires_at?: string | null
          id?: string
          note?: string
          status?: Database["public"]["Enums"]["membership_status"]
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          display_name?: string | null
          email?: string
          expires_at?: string | null
          id?: string
          note?: string
          status?: Database["public"]["Enums"]["membership_status"]
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      authority_sessions: {
        Row: {
          authority_audit: string
          authority_score: number
          consistency_score: number
          created_at: string
          followup_transcript: Json
          form_data: Json
          framework_illustration: string
          framework_name: string
          framework_strength_score: number
          framework_structure: Json
          id: string
          member_id: string | null
          recognition_score: number
          score_reasoning: string
          this_weeks_action: string
          thought_leadership_score: number
          user_id: string | null
        }
        Insert: {
          authority_audit: string
          authority_score: number
          consistency_score: number
          created_at?: string
          followup_transcript?: Json
          form_data?: Json
          framework_illustration: string
          framework_name: string
          framework_strength_score: number
          framework_structure?: Json
          id?: string
          member_id?: string | null
          recognition_score: number
          score_reasoning: string
          this_weeks_action: string
          thought_leadership_score: number
          user_id?: string | null
        }
        Update: {
          authority_audit?: string
          authority_score?: number
          consistency_score?: number
          created_at?: string
          followup_transcript?: Json
          form_data?: Json
          framework_illustration?: string
          framework_name?: string
          framework_strength_score?: number
          framework_structure?: Json
          id?: string
          member_id?: string | null
          recognition_score?: number
          score_reasoning?: string
          this_weeks_action?: string
          thought_leadership_score?: number
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "authority_sessions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      career_proofs: {
        Row: {
          category: string | null
          created_at: string
          description: string
          id: string
          impact: string
          metric: string
          polished_bullet: string
          proof_date: string | null
          proof_type: string
          quality_note: string
          quality_score: number | null
          raw_input: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          description?: string
          id?: string
          impact?: string
          metric?: string
          polished_bullet?: string
          proof_date?: string | null
          proof_type: string
          quality_note?: string
          quality_score?: number | null
          raw_input?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string
          description?: string
          id?: string
          impact?: string
          metric?: string
          polished_bullet?: string
          proof_date?: string | null
          proof_type?: string
          quality_note?: string
          quality_score?: number | null
          raw_input?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "career_proofs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      career_scores: {
        Row: {
          authority: number
          checked_pillars: string[]
          clarity: number
          energy: number
          evidence: number
          reach: number
          revenue: number
          updated_at: string
          user_id: string
        }
        Insert: {
          authority?: number
          checked_pillars?: string[]
          clarity?: number
          energy?: number
          evidence?: number
          reach?: number
          revenue?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          authority?: number
          checked_pillars?: string[]
          clarity?: number
          energy?: number
          evidence?: number
          reach?: number
          revenue?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      clarity_sessions: {
        Row: {
          clarity_score: number
          created_at: string
          followup_transcript: Json
          form_data: Json
          id: string
          market_gap_analysis: string
          market_gap_score: number
          member_id: string | null
          north_star_role: string
          persona_statement: string
          positioning_headlines: Json
          power_signals: Json
          score_reasoning: string
          specificity_score: number
          upskill_plan: string
          user_id: string | null
          velocity_score: number
        }
        Insert: {
          clarity_score: number
          created_at?: string
          followup_transcript?: Json
          form_data?: Json
          id?: string
          market_gap_analysis: string
          market_gap_score: number
          member_id?: string | null
          north_star_role: string
          persona_statement: string
          positioning_headlines?: Json
          power_signals?: Json
          score_reasoning: string
          specificity_score: number
          upskill_plan: string
          user_id?: string | null
          velocity_score: number
        }
        Update: {
          clarity_score?: number
          created_at?: string
          followup_transcript?: Json
          form_data?: Json
          id?: string
          market_gap_analysis?: string
          market_gap_score?: number
          member_id?: string | null
          north_star_role?: string
          persona_statement?: string
          positioning_headlines?: Json
          power_signals?: Json
          score_reasoning?: string
          specificity_score?: number
          upskill_plan?: string
          user_id?: string | null
          velocity_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "clarity_sessions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      diamond_goals: {
        Row: {
          created_at: string
          id: string
          member_id: string
          progress: number
          status: string
          target_date: string
          target_role: string | null
          timeline: string | null
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          progress?: number
          status?: string
          target_date: string
          target_role?: string | null
          timeline?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          progress?: number
          status?: string
          target_date?: string
          target_role?: string | null
          timeline?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "diamond_goals_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      energy_rewrites: {
        Row: {
          context_type: string
          created_at: string
          id: string
          member_id: string | null
          original_text: string
          rewritten_text: string
          user_id: string | null
          what_changed: Json
        }
        Insert: {
          context_type: string
          created_at?: string
          id?: string
          member_id?: string | null
          original_text: string
          rewritten_text: string
          user_id?: string | null
          what_changed?: Json
        }
        Update: {
          context_type?: string
          created_at?: string
          id?: string
          member_id?: string | null
          original_text?: string
          rewritten_text?: string
          user_id?: string | null
          what_changed?: Json
        }
        Relationships: [
          {
            foreignKeyName: "energy_rewrites_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      energy_sessions: {
        Row: {
          clarity_thought_score: number
          command_room_score: number
          composure_score: number
          consideration_score: number
          conviction_score: number
          created_at: string
          energy_score: number
          fixes_list: Json
          followup_transcript: Json
          form_data: Json
          id: string
          member_id: string | null
          practice_checks: Json
          presence_audit: string
          score_reasoning: string
          user_id: string | null
          weekly_practice: Json
        }
        Insert: {
          clarity_thought_score: number
          command_room_score: number
          composure_score: number
          consideration_score: number
          conviction_score: number
          created_at?: string
          energy_score: number
          fixes_list?: Json
          followup_transcript?: Json
          form_data?: Json
          id?: string
          member_id?: string | null
          practice_checks?: Json
          presence_audit: string
          score_reasoning: string
          user_id?: string | null
          weekly_practice?: Json
        }
        Update: {
          clarity_thought_score?: number
          command_room_score?: number
          composure_score?: number
          consideration_score?: number
          conviction_score?: number
          created_at?: string
          energy_score?: number
          fixes_list?: Json
          followup_transcript?: Json
          form_data?: Json
          id?: string
          member_id?: string | null
          practice_checks?: Json
          presence_audit?: string
          score_reasoning?: string
          user_id?: string | null
          weekly_practice?: Json
        }
        Relationships: [
          {
            foreignKeyName: "energy_sessions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_entries: {
        Row: {
          category: string
          created_at: string
          edited_at: string
          id: string
          member_id: string
          polished_bullet: string
          quality_note: string
          quality_score: number
          raw_input: string
        }
        Insert: {
          category: string
          created_at?: string
          edited_at?: string
          id?: string
          member_id: string
          polished_bullet: string
          quality_note?: string
          quality_score: number
          raw_input: string
        }
        Update: {
          category?: string
          created_at?: string
          edited_at?: string
          id?: string
          member_id?: string
          polished_bullet?: string
          quality_note?: string
          quality_score?: number
          raw_input?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_entries_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_milestones: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          description: string
          goal_id: string
          id: string
          sort_order: number
          target_date: string | null
          title: string
          updated_at: string
        }
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          description?: string
          goal_id: string
          id?: string
          sort_order?: number
          target_date?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          description?: string
          goal_id?: string
          id?: string
          sort_order?: number
          target_date?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "goal_milestones_goal_id_fkey"
            columns: ["goal_id"]
            isOneToOne: false
            referencedRelation: "diamond_goals"
            referencedColumns: ["id"]
          },
        ]
      }
      goal_mission_completions: {
        Row: {
          completed_on: string
          created_at: string
          id: string
          mission_slug: string
          user_id: string
          xp_awarded: number
        }
        Insert: {
          completed_on?: string
          created_at?: string
          id?: string
          mission_slug: string
          user_id: string
          xp_awarded?: number
        }
        Update: {
          completed_on?: string
          created_at?: string
          id?: string
          mission_slug?: string
          user_id?: string
          xp_awarded?: number
        }
        Relationships: []
      }
      jobs: {
        Row: {
          company: string
          created_at: string
          ctc_max: number | null
          ctc_min: number | null
          follow_up_date: string | null
          id: string
          jd_text: string | null
          job_url: string | null
          notes: string | null
          notes_log: Json
          outcome: string | null
          priority: Database["public"]["Enums"]["job_priority"]
          recruiter_contact: string | null
          recruiter_name: string | null
          role: string
          source: string | null
          stage: Database["public"]["Enums"]["job_stage"]
          stage_entered_at: string
          stage_history: Json
          target_start_date: string | null
          updated_at: string
          user_id: string
          xp_awarded_stages: Database["public"]["Enums"]["job_stage"][]
        }
        Insert: {
          company: string
          created_at?: string
          ctc_max?: number | null
          ctc_min?: number | null
          follow_up_date?: string | null
          id?: string
          jd_text?: string | null
          job_url?: string | null
          notes?: string | null
          notes_log?: Json
          outcome?: string | null
          priority?: Database["public"]["Enums"]["job_priority"]
          recruiter_contact?: string | null
          recruiter_name?: string | null
          role: string
          source?: string | null
          stage?: Database["public"]["Enums"]["job_stage"]
          stage_entered_at?: string
          stage_history?: Json
          target_start_date?: string | null
          updated_at?: string
          user_id: string
          xp_awarded_stages?: Database["public"]["Enums"]["job_stage"][]
        }
        Update: {
          company?: string
          created_at?: string
          ctc_max?: number | null
          ctc_min?: number | null
          follow_up_date?: string | null
          id?: string
          jd_text?: string | null
          job_url?: string | null
          notes?: string | null
          notes_log?: Json
          outcome?: string | null
          priority?: Database["public"]["Enums"]["job_priority"]
          recruiter_contact?: string | null
          recruiter_name?: string | null
          role?: string
          source?: string | null
          stage?: Database["public"]["Enums"]["job_stage"]
          stage_entered_at?: string
          stage_history?: Json
          target_start_date?: string | null
          updated_at?: string
          user_id?: string
          xp_awarded_stages?: Database["public"]["Enums"]["job_stage"][]
        }
        Relationships: []
      }
      masterclass_registrations: {
        Row: {
          attribution: Json
          compensation: string
          created_at: string
          current_level: string
          email: string
          experience: string
          id: string
          motivation: string
          name: string
          phone: string
          request_hash: string
          session_at: string
          timeline: string
        }
        Insert: {
          attribution?: Json
          compensation: string
          created_at?: string
          current_level: string
          email: string
          experience: string
          id?: string
          motivation: string
          name: string
          phone: string
          request_hash: string
          session_at: string
          timeline: string
        }
        Update: {
          attribution?: Json
          compensation?: string
          created_at?: string
          current_level?: string
          email?: string
          experience?: string
          id?: string
          motivation?: string
          name?: string
          phone?: string
          request_hash?: string
          session_at?: string
          timeline?: string
        }
        Relationships: []
      }
      member_resumes: {
        Row: {
          created_at: string
          extracted_text: string
          file_name: string
          file_size_bytes: number
          layout_meta: Json
          page_count: number
          storage_path: string
          structured_summary: Json
          summary_status: string
          updated_at: string
          user_id: string
          word_count: number
        }
        Insert: {
          created_at?: string
          extracted_text: string
          file_name: string
          file_size_bytes: number
          layout_meta?: Json
          page_count?: number
          storage_path: string
          structured_summary?: Json
          summary_status?: string
          updated_at?: string
          user_id: string
          word_count?: number
        }
        Update: {
          created_at?: string
          extracted_text?: string
          file_name?: string
          file_size_bytes?: number
          layout_meta?: Json
          page_count?: number
          storage_path?: string
          structured_summary?: Json
          summary_status?: string
          updated_at?: string
          user_id?: string
          word_count?: number
        }
        Relationships: []
      }
      members: {
        Row: {
          access_code_hash: string
          career_goal: string | null
          created_at: string
          first_seen: string
          id: string
          industry: string | null
          last_seen: string
          role_title: string | null
          target_timeline: string | null
          updated_at: string
          years_experience: number | null
        }
        Insert: {
          access_code_hash: string
          career_goal?: string | null
          created_at?: string
          first_seen?: string
          id: string
          industry?: string | null
          last_seen?: string
          role_title?: string | null
          target_timeline?: string | null
          updated_at?: string
          years_experience?: number | null
        }
        Update: {
          access_code_hash?: string
          career_goal?: string | null
          created_at?: string
          first_seen?: string
          id?: string
          industry?: string | null
          last_seen?: string
          role_title?: string | null
          target_timeline?: string | null
          updated_at?: string
          years_experience?: number | null
        }
        Relationships: []
      }
      missions: {
        Row: {
          active: boolean
          category: string
          coin_reward: number
          created_at: string
          description: string | null
          id: string
          title: string
          xp_reward: number
        }
        Insert: {
          active?: boolean
          category?: string
          coin_reward?: number
          created_at?: string
          description?: string | null
          id?: string
          title: string
          xp_reward?: number
        }
        Update: {
          active?: boolean
          category?: string
          coin_reward?: number
          created_at?: string
          description?: string | null
          id?: string
          title?: string
          xp_reward?: number
        }
        Relationships: []
      }
      moonlight_opportunities: {
        Row: {
          batch_id: string
          category: string
          conflict_risk: string
          created_at: string
          est_hourly_inr: number
          est_monthly_max_inr: number
          est_monthly_min_inr: number
          fit_rationale: string
          hours_per_week: number
          id: string
          is_saved: boolean
          resume_signals: string[]
          sprint_steps: Json
          tagline: string
          time_to_first_rupee: string
          title: string
          updated_at: string
          user_id: string
          visibility_fit: string
        }
        Insert: {
          batch_id: string
          category: string
          conflict_risk?: string
          created_at?: string
          est_hourly_inr?: number
          est_monthly_max_inr?: number
          est_monthly_min_inr?: number
          fit_rationale?: string
          hours_per_week?: number
          id?: string
          is_saved?: boolean
          resume_signals?: string[]
          sprint_steps?: Json
          tagline?: string
          time_to_first_rupee?: string
          title: string
          updated_at?: string
          user_id: string
          visibility_fit?: string
        }
        Update: {
          batch_id?: string
          category?: string
          conflict_risk?: string
          created_at?: string
          est_hourly_inr?: number
          est_monthly_max_inr?: number
          est_monthly_min_inr?: number
          fit_rationale?: string
          hours_per_week?: number
          id?: string
          is_saved?: boolean
          resume_signals?: string[]
          sprint_steps?: Json
          tagline?: string
          time_to_first_rupee?: string
          title?: string
          updated_at?: string
          user_id?: string
          visibility_fit?: string
        }
        Relationships: []
      }
      moonlight_profiles: {
        Row: {
          additional_notes: string
          created_at: string
          day_job_constraints: string
          monthly_target_inr: number | null
          preferred_formats: string[]
          updated_at: string
          user_id: string
          visibility_mode: string
          weekly_hours: number
        }
        Insert: {
          additional_notes?: string
          created_at?: string
          day_job_constraints?: string
          monthly_target_inr?: number | null
          preferred_formats?: string[]
          updated_at?: string
          user_id: string
          visibility_mode?: string
          weekly_hours?: number
        }
        Update: {
          additional_notes?: string
          created_at?: string
          day_job_constraints?: string
          monthly_target_inr?: number | null
          preferred_formats?: string[]
          updated_at?: string
          user_id?: string
          visibility_mode?: string
          weekly_hours?: number
        }
        Relationships: []
      }
      moonlight_service_runs: {
        Row: {
          created_at: string
          id: string
          input_payload: Json
          opportunity_id: string | null
          output_payload: Json
          service_slug: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          input_payload?: Json
          opportunity_id?: string | null
          output_payload?: Json
          service_slug: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          input_payload?: Json
          opportunity_id?: string | null
          output_payload?: Json
          service_slug?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "moonlight_service_runs_opportunity_id_fkey"
            columns: ["opportunity_id"]
            isOneToOne: false
            referencedRelation: "moonlight_opportunities"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          biggest_challenge: string | null
          city: string | null
          coins: number
          cpi_score: number
          created_at: string
          current_company: string | null
          display_name: string
          extra_resume_checks: number
          first_name: string | null
          headline: string | null
          id: string
          industry: string | null
          job_title: string | null
          last_active_date: string | null
          last_name: string | null
          last_promotion: string | null
          level: number
          linkedin_status: string | null
          linkedin_url: string | null
          onboarding_completed: boolean
          primary_goal: string | null
          streak_days: number
          streak_shields: number
          target_role: string | null
          target_timeline: string | null
          tier: string
          updated_at: string
          xp: number
          years_experience: number | null
        }
        Insert: {
          avatar_url?: string | null
          biggest_challenge?: string | null
          city?: string | null
          coins?: number
          cpi_score?: number
          created_at?: string
          current_company?: string | null
          display_name?: string
          extra_resume_checks?: number
          first_name?: string | null
          headline?: string | null
          id: string
          industry?: string | null
          job_title?: string | null
          last_active_date?: string | null
          last_name?: string | null
          last_promotion?: string | null
          level?: number
          linkedin_status?: string | null
          linkedin_url?: string | null
          onboarding_completed?: boolean
          primary_goal?: string | null
          streak_days?: number
          streak_shields?: number
          target_role?: string | null
          target_timeline?: string | null
          tier?: string
          updated_at?: string
          xp?: number
          years_experience?: number | null
        }
        Update: {
          avatar_url?: string | null
          biggest_challenge?: string | null
          city?: string | null
          coins?: number
          cpi_score?: number
          created_at?: string
          current_company?: string | null
          display_name?: string
          extra_resume_checks?: number
          first_name?: string | null
          headline?: string | null
          id?: string
          industry?: string | null
          job_title?: string | null
          last_active_date?: string | null
          last_name?: string | null
          last_promotion?: string | null
          level?: number
          linkedin_status?: string | null
          linkedin_url?: string | null
          onboarding_completed?: boolean
          primary_goal?: string | null
          streak_days?: number
          streak_shields?: number
          target_role?: string | null
          target_timeline?: string | null
          tier?: string
          updated_at?: string
          xp?: number
          years_experience?: number | null
        }
        Relationships: []
      }
      reach_sessions: {
        Row: {
          brand_score: number
          created_at: string
          find_people_score: number
          followup_transcript: Json
          form_data: Json
          id: string
          insights_score: number
          member_id: string | null
          reach_score: number
          relationships_score: number
          score_reasoning: string
          seven_day_sprint: Json
          thirty_day_trajectory: Json
          user_id: string | null
          visibility_audit: string
        }
        Insert: {
          brand_score: number
          created_at?: string
          find_people_score: number
          followup_transcript?: Json
          form_data?: Json
          id?: string
          insights_score: number
          member_id?: string | null
          reach_score: number
          relationships_score: number
          score_reasoning: string
          seven_day_sprint?: Json
          thirty_day_trajectory?: Json
          user_id?: string | null
          visibility_audit: string
        }
        Update: {
          brand_score?: number
          created_at?: string
          find_people_score?: number
          followup_transcript?: Json
          form_data?: Json
          id?: string
          insights_score?: number
          member_id?: string | null
          reach_score?: number
          relationships_score?: number
          score_reasoning?: string
          seven_day_sprint?: Json
          thirty_day_trajectory?: Json
          user_id?: string | null
          visibility_audit?: string
        }
        Relationships: [
          {
            foreignKeyName: "reach_sessions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      resume_check_usage: {
        Row: {
          free_checks_used: number
          ist_date: string
          updated_at: string
          user_id: string
        }
        Insert: {
          free_checks_used?: number
          ist_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          free_checks_used?: number
          ist_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      revenue_sessions: {
        Row: {
          created_at: string
          current_ctc: number
          form_data: Json
          gap_analysis: string
          id: string
          leverage_points: Json
          market_alignment_score: number
          market_range_high: number
          market_range_low: number
          market_range_median: number
          member_id: string | null
          negotiation_readiness_score: number
          revenue_score: number
          score_reasoning: string
          sources_used: Json
          user_id: string | null
        }
        Insert: {
          created_at?: string
          current_ctc: number
          form_data?: Json
          gap_analysis: string
          id?: string
          leverage_points?: Json
          market_alignment_score: number
          market_range_high: number
          market_range_low: number
          market_range_median: number
          member_id?: string | null
          negotiation_readiness_score: number
          revenue_score: number
          score_reasoning: string
          sources_used?: Json
          user_id?: string | null
        }
        Update: {
          created_at?: string
          current_ctc?: number
          form_data?: Json
          gap_analysis?: string
          id?: string
          leverage_points?: Json
          market_alignment_score?: number
          market_range_high?: number
          market_range_low?: number
          market_range_median?: number
          member_id?: string | null
          negotiation_readiness_score?: number
          revenue_score?: number
          score_reasoning?: string
          sources_used?: Json
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "revenue_sessions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_claims: {
        Row: {
          action_type: string
          claim_key: string | null
          created_at: string
          id: string
          ist_date: string
          user_id: string
        }
        Insert: {
          action_type: string
          claim_key?: string | null
          created_at?: string
          id?: string
          ist_date?: string
          user_id: string
        }
        Update: {
          action_type?: string
          claim_key?: string | null
          created_at?: string
          id?: string
          ist_date?: string
          user_id?: string
        }
        Relationships: []
      }
      user_briefings: {
        Row: {
          created_at: string
          ist_date: string
          model_id: string
          payload: Json
          refresh_count: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          ist_date?: string
          model_id?: string
          payload: Json
          refresh_count?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          ist_date?: string
          model_id?: string
          payload?: Json
          refresh_count?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_courses: {
        Row: {
          completed_modules: number[]
          course_completed_at: string | null
          course_slug: string
          notes: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_modules?: number[]
          course_completed_at?: string | null
          course_slug: string
          notes?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_modules?: number[]
          course_completed_at?: string | null
          course_slug?: string
          notes?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_missions: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          mission_id: string
          status: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          mission_id: string
          status?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          mission_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_missions_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "missions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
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
      weekly_reviews: {
        Row: {
          blockers: string
          created_at: string
          id: string
          moved_forward: string
          next_priority: string
          updated_at: string
          user_id: string
          week_start: string
        }
        Insert: {
          blockers?: string
          created_at?: string
          id?: string
          moved_forward?: string
          next_priority?: string
          updated_at?: string
          user_id: string
          week_start: string
        }
        Update: {
          blockers?: string
          created_at?: string
          id?: string
          moved_forward?: string
          next_priority?: string
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      xp_events: {
        Row: {
          amount: number
          coins_delta: number
          created_at: string
          event_kind: string
          id: string
          ist_date: string
          reason: string | null
          source: string
          user_id: string
        }
        Insert: {
          amount: number
          coins_delta?: number
          created_at?: string
          event_kind?: string
          id?: string
          ist_date?: string
          reason?: string | null
          source: string
          user_id: string
        }
        Update: {
          amount?: number
          coins_delta?: number
          created_at?: string
          event_kind?: string
          id?: string
          ist_date?: string
          reason?: string | null
          source?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      award_xp: {
        Args: {
          _amount: number
          _coins?: number
          _source: string
          _user_id: string
        }
        Returns: {
          new_coins: number
          new_level: number
          new_streak: number
          new_xp: number
        }[]
      }
      consume_extra_resume_check: {
        Args: { _user_id: string }
        Returns: {
          consumed: boolean
          remaining_credits: number
        }[]
      }
      finalize_resume_check_slot: {
        Args: {
          _ist_date: string
          _slot_kind: string
          _succeeded: boolean
          _user_id: string
        }
        Returns: {
          coins: number
          extra_credits: number
          free_remaining: number
          free_used: number
          ist_date: string
          ok: boolean
        }[]
      }
      get_resume_check_quota: {
        Args: { _user_id: string }
        Returns: {
          coins: number
          extra_credits: number
          free_remaining: number
          free_used: number
          ist_date: string
        }[]
      }
      grant_career_reward: {
        Args: {
          _action_type: string
          _claim_key?: string
          _reason?: string
          _requested_coins: number
          _requested_xp: number
          _source?: string
          _user_id: string
        }
        Returns: {
          action_limit_reached: boolean
          already_claimed: boolean
          awarded_coins: number
          awarded_xp: number
          coins_capped: boolean
          daily_cap_reached: boolean
          daily_coins_used: number
          daily_xp_used: number
          new_coins: number
          new_level: number
          new_streak: number
          new_xp: number
          ok: boolean
          shield_used: boolean
          xp_capped: boolean
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_active_member: {
        Args: {
          _user_id: string
        }
        Returns: boolean
      }
      lookup_auth_user_id_by_email: {
        Args: {
          _email: string
        }
        Returns: string | null
      }
      move_job_stage_with_xp: {
        Args: {
          _job_id: string
          _next_stage: Database["public"]["Enums"]["job_stage"]
          _user_id: string
        }
        Returns: {
          coins_awarded: number
          daily_cap_reached: boolean
          daily_coins_used: number
          daily_xp_used: number
          new_stage: Database["public"]["Enums"]["job_stage"]
          new_stage_entered_at: string
          new_stage_history: Json
          new_xp_awarded_stages: Database["public"]["Enums"]["job_stage"][]
          ok: boolean
          xp_awarded: number
        }[]
      }
      purchase_store_item: {
        Args: { _item_slug: string; _user_id: string }
        Returns: {
          coins_spent: number
          extra_resume_checks: number
          item_slug: string
          new_coins: number
          ok: boolean
          streak_shields: number
        }[]
      }
      reserve_resume_check_slot: {
        Args: { _allow_coin_spend?: boolean; _user_id: string }
        Returns: {
          allowed: boolean
          coins: number
          extra_credits: number
          free_remaining: number
          free_used: number
          ist_date: string
          reason: string | null
          slot_kind: string | null
        }[]
      }
      submit_masterclass_registration: {
        Args: {
          p_data: Json
          p_hash: string
          p_session_at: string
        }
        Returns: boolean
      }
      touch_daily_streak: {
        Args: { _user_id: string }
        Returns: {
          last_active_date: string
          prev_streak: number
          shield_used: boolean
          streak_days: number
          streak_shields: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "member"
      job_priority: "high" | "medium" | "low"
      job_stage: "saved" | "applied" | "interview" | "offer" | "closed"
      membership_status: "active" | "paused" | "expired"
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
      app_role: ["admin", "member"],
      job_priority: ["high", "medium", "low"],
      job_stage: ["saved", "applied", "interview", "offer", "closed"],
      membership_status: ["active", "paused", "expired"],
    },
  },
} as const

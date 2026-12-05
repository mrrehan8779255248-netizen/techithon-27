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
      announcements: {
        Row: {
          category: string
          content: string
          created_at: string
          created_by: string | null
          id: string
          is_pinned: boolean
          is_published: boolean
          published_at: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_pinned?: boolean
          is_published?: boolean
          published_at?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_pinned?: boolean
          is_published?: boolean
          published_at?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "announcements_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance: {
        Row: {
          checked_in_at: string
          checked_in_by: string | null
          event_id: string
          id: string
          method: string
          notes: string | null
          participant_id: string
          registration_id: string
        }
        ComputedFields: never
        Insert: {
          checked_in_at?: string
          checked_in_by?: string | null
          event_id: string
          id?: string
          method?: string
          notes?: string | null
          participant_id: string
          registration_id: string
        }
        Update: {
          checked_in_at?: string
          checked_in_by?: string | null
          event_id?: string
          id?: string
          method?: string
          notes?: string | null
          participant_id?: string
          registration_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: true
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          entity_id: string | null
          entity_type: string
          id: string
          new_data: Json | null
          old_data: Json | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          entity_id?: string | null
          entity_type?: string
          id?: string
          new_data?: Json | null
          old_data?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "audit_logs_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      contact_inquiries: {
        Row: {
          created_at: string
          email: string
          id: string
          ip_hash: string | null
          message: string
          name: string
          status: string
          subject: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          ip_hash?: string | null
          message: string
          name: string
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ip_hash?: string | null
          message?: string
          name?: string
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      event_categories: {
        Row: {
          created_at: string
          description: string | null
          icon: string | null
          id: string
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      event_schedules: {
        Row: {
          created_at: string
          day_number: number
          description: string | null
          end_time: string
          event_id: string | null
          id: string
          stage: string | null
          start_time: string
          title: string
          updated_at: string
          venue: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          day_number?: number
          description?: string | null
          end_time: string
          event_id?: string | null
          id?: string
          stage?: string | null
          start_time: string
          title: string
          updated_at?: string
          venue: string
        }
        Update: {
          created_at?: string
          day_number?: number
          description?: string | null
          end_time?: string
          event_id?: string | null
          id?: string
          stage?: string | null
          start_time?: string
          title?: string
          updated_at?: string
          venue?: string
        }
        Relationships: [
          {
            foreignKeyName: "event_schedules_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          banner_url: string | null
          capacity: number
          category_id: string | null
          contact_email: string | null
          contact_person: string
          created_at: string
          description: string
          eligibility: string
          end_time: string
          event_date: string
          id: string
          is_archived: boolean
          is_featured: boolean
          is_registration_open: boolean
          max_team_size: number
          min_team_size: number
          organizing_department: string
          participation_mode: string
          prize_details: NonNullable<Json>
          registered_count: number
          registration_deadline: string
          rules: string
          short_description: string
          slug: string
          start_time: string
          title: string
          updated_at: string
          venue: string
        }
        ComputedFields: never
        Insert: {
          banner_url?: string | null
          capacity?: number
          category_id?: string | null
          contact_email?: string | null
          contact_person: string
          created_at?: string
          description: string
          eligibility: string
          end_time: string
          event_date: string
          id?: string
          is_archived?: boolean
          is_featured?: boolean
          is_registration_open?: boolean
          max_team_size?: number
          min_team_size?: number
          organizing_department: string
          participation_mode?: string
          prize_details?: NonNullable<Json>
          registered_count?: number
          registration_deadline: string
          rules: string
          short_description: string
          slug: string
          start_time: string
          title: string
          updated_at?: string
          venue: string
        }
        Update: {
          banner_url?: string | null
          capacity?: number
          category_id?: string | null
          contact_email?: string | null
          contact_person?: string
          created_at?: string
          description?: string
          eligibility?: string
          end_time?: string
          event_date?: string
          id?: string
          is_archived?: boolean
          is_featured?: boolean
          is_registration_open?: boolean
          max_team_size?: number
          min_team_size?: number
          organizing_department?: string
          participation_mode?: string
          prize_details?: NonNullable<Json>
          registered_count?: number
          registration_deadline?: string
          rules?: string
          short_description?: string
          slug?: string
          start_time?: string
          title?: string
          updated_at?: string
          venue?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "event_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      gallery: {
        Row: {
          caption: string | null
          category: string
          created_at: string
          id: string
          image_url: string
          is_approved: boolean
          sort_order: number
          title: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          category?: string
          created_at?: string
          id?: string
          image_url: string
          is_approved?: boolean
          sort_order?: number
          title: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          caption?: string | null
          category?: string
          created_at?: string
          id?: string
          image_url?: string
          is_approved?: boolean
          sort_order?: number
          title?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "gallery_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      game_attempts: {
        Row: {
          answers: NonNullable<Json>
          created_at: string
          duration_seconds: number | null
          expires_at: string
          game_id: string
          id: string
          max_score: number
          metadata: NonNullable<Json>
          participant_id: string | null
          question_ids: string[]
          score: number
          started_at: string
          status: string
          submitted_at: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          answers?: NonNullable<Json>
          created_at?: string
          duration_seconds?: number | null
          expires_at: string
          game_id: string
          id?: string
          max_score?: number
          metadata?: NonNullable<Json>
          participant_id?: string | null
          question_ids?: string[]
          score?: number
          started_at?: string
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          answers?: NonNullable<Json>
          created_at?: string
          duration_seconds?: number | null
          expires_at?: string
          game_id?: string
          id?: string
          max_score?: number
          metadata?: NonNullable<Json>
          participant_id?: string | null
          question_ids?: string[]
          score?: number
          started_at?: string
          status?: string
          submitted_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_attempts_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_attempts_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_attempts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      game_questions: {
        Row: {
          active_date: string | null
          created_at: string
          difficulty: string
          game_id: string
          id: string
          is_active: boolean
          options: NonNullable<Json>
          points: number
          prompt: string
          question_type: string
          sample_cases: NonNullable<Json>
          starter_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active_date?: string | null
          created_at?: string
          difficulty?: string
          game_id: string
          id?: string
          is_active?: boolean
          options?: NonNullable<Json>
          points?: number
          prompt: string
          question_type: string
          sample_cases?: NonNullable<Json>
          starter_code?: string | null
          updated_at?: string
        }
        Update: {
          active_date?: string | null
          created_at?: string
          difficulty?: string
          game_id?: string
          id?: string
          is_active?: boolean
          options?: NonNullable<Json>
          points?: number
          prompt?: string
          question_type?: string
          sample_cases?: NonNullable<Json>
          starter_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_questions_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
        ]
      }
      game_scores: {
        Row: {
          attempts_count: number
          best_score: number
          created_at: string
          game_id: string
          id: string
          last_played_at: string
          participant_id: string | null
          total_points: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempts_count?: number
          best_score?: number
          created_at?: string
          game_id: string
          id?: string
          last_played_at?: string
          participant_id?: string | null
          total_points?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          attempts_count?: number
          best_score?: number
          created_at?: string
          game_id?: string
          id?: string
          last_played_at?: string
          participant_id?: string | null
          total_points?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_scores_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_scores_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "game_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      games: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          description: string
          game_type: string
          id: string
          is_active: boolean
          max_points: number
          slug: string
          time_limit_seconds: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          description: string
          game_type: string
          id?: string
          is_active?: boolean
          max_points?: number
          slug: string
          time_limit_seconds?: number
          title: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          description?: string
          game_type?: string
          id?: string
          is_active?: boolean
          max_points?: number
          slug?: string
          time_limit_seconds?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      leaderboard_entries: {
        Row: {
          achievement: string | null
          created_at: string
          display_name: string
          event_id: string | null
          game_id: string | null
          id: string
          participant_id: string | null
          points: number
          registration_code: string | null
          scope: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          achievement?: string | null
          created_at?: string
          display_name: string
          event_id?: string | null
          game_id?: string | null
          id?: string
          participant_id?: string | null
          points?: number
          registration_code?: string | null
          scope: string
          updated_at?: string
          user_id: string
        }
        Update: {
          achievement?: string | null
          created_at?: string
          display_name?: string
          event_id?: string | null
          game_id?: string | null
          id?: string
          participant_id?: string | null
          points?: number
          registration_code?: string | null
          scope?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leaderboard_entries_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leaderboard_entries_game_id_fkey"
            columns: ["game_id"]
            isOneToOne: false
            referencedRelation: "games"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leaderboard_entries_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leaderboard_entries_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          error_message: string | null
          id: string
          is_read: boolean
          provider_id: string | null
          recipient_email: string
          status: string
          subject: string
          type: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          error_message?: string | null
          id?: string
          is_read?: boolean
          provider_id?: string | null
          recipient_email: string
          status?: string
          subject: string
          type: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string
          error_message?: string | null
          id?: string
          is_read?: boolean
          provider_id?: string | null
          recipient_email?: string
          status?: string
          subject?: string
          type?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      participants: {
        Row: {
          academic_year: string
          city: string
          college: string
          created_at: string
          custom_fields: NonNullable<Json>
          department: string
          email: string
          full_name: string
          id: string
          mobile: string
          qr_token: string
          registration_code: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          academic_year: string
          city: string
          college: string
          created_at?: string
          custom_fields?: NonNullable<Json>
          department: string
          email: string
          full_name: string
          id?: string
          mobile: string
          qr_token?: string
          registration_code?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          academic_year?: string
          city?: string
          college?: string
          created_at?: string
          custom_fields?: NonNullable<Json>
          department?: string
          email?: string
          full_name?: string
          id?: string
          mobile?: string
          qr_token?: string
          registration_code?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          academic_year: string | null
          avatar_url: string | null
          city: string | null
          college: string | null
          created_at: string
          department: string | null
          email: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_year?: string | null
          avatar_url?: string | null
          city?: string | null
          college?: string | null
          created_at?: string
          department?: string | null
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          academic_year?: string | null
          avatar_url?: string | null
          city?: string | null
          college?: string | null
          created_at?: string
          department?: string | null
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      registration_members: {
        Row: {
          created_at: string
          id: string
          member_email: string | null
          member_mobile: string | null
          member_name: string
          participant_id: string | null
          registration_id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_email?: string | null
          member_mobile?: string | null
          member_name: string
          participant_id?: string | null
          registration_id: string
          role?: string
        }
        Update: {
          created_at?: string
          id?: string
          member_email?: string | null
          member_mobile?: string | null
          member_name?: string
          participant_id?: string | null
          registration_id?: string
          role?: string
        }
        Relationships: [
          {
            foreignKeyName: "registration_members_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registration_members_registration_id_fkey"
            columns: ["registration_id"]
            isOneToOne: false
            referencedRelation: "registrations"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          checked_in_at: string | null
          checked_in_by: string | null
          created_at: string
          custom_answers: NonNullable<Json>
          event_id: string
          event_registration_code: string
          id: string
          notes: string | null
          participant_id: string
          participation_type: string
          qr_token: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          team_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checked_in_at?: string | null
          checked_in_by?: string | null
          created_at?: string
          custom_answers?: NonNullable<Json>
          event_id: string
          event_registration_code?: string
          id?: string
          notes?: string | null
          participant_id: string
          participation_type: string
          qr_token?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          team_id?: string | null
          updated_at?: string
        }
        Update: {
          checked_in_at?: string | null
          checked_in_by?: string | null
          created_at?: string
          custom_answers?: NonNullable<Json>
          event_id?: string
          event_registration_code?: string
          id?: string
          notes?: string | null
          participant_id?: string
          participation_type?: string
          qr_token?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          team_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrations_checked_in_by_fkey"
            columns: ["checked_in_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          created_at: string
          description: string | null
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          key: string
          updated_at?: string
          updated_by?: string | null
          value: NonNullable<Json>
        }
        Update: {
          created_at?: string
          description?: string | null
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      sponsors: {
        Row: {
          category: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          logo_url: string | null
          name: string
          sort_order: number
          updated_at: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name: string
          sort_order?: number
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name?: string
          sort_order?: number
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      team_members: {
        Row: {
          created_at: string
          id: string
          is_leader: boolean
          member_email: string
          member_mobile: string | null
          member_name: string
          participant_id: string | null
          team_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_leader?: boolean
          member_email: string
          member_mobile?: string | null
          member_name: string
          participant_id?: string | null
          team_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_leader?: boolean
          member_email?: string
          member_mobile?: string | null
          member_name?: string
          participant_id?: string | null
          team_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      teams: {
        Row: {
          created_at: string
          event_id: string
          id: string
          leader_participant_id: string
          name: string
          team_code: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_id: string
          id?: string
          leader_participant_id: string
          name: string
          team_code?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          id?: string
          leader_participant_id?: string
          name?: string
          team_code?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "teams_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "teams_leader_participant_id_fkey"
            columns: ["leader_participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          assigned_by: string | null
          created_at: string
          id: string
          role: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          role: string
          updated_at?: string
          user_id: string
        }
        Update: {
          assigned_by?: string | null
          created_at?: string
          id?: string
          role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      winners: {
        Row: {
          announcement_text: string | null
          created_at: string
          event_id: string
          id: string
          member_names: string[]
          participant_id: string | null
          photo_url: string | null
          position: number
          prize_title: string
          published_at: string | null
          published_by: string | null
          status: string
          team_id: string | null
          updated_at: string
          winner_display_name: string
        }
        ComputedFields: never
        Insert: {
          announcement_text?: string | null
          created_at?: string
          event_id: string
          id?: string
          member_names?: string[]
          participant_id?: string | null
          photo_url?: string | null
          position: number
          prize_title: string
          published_at?: string | null
          published_by?: string | null
          status?: string
          team_id?: string | null
          updated_at?: string
          winner_display_name: string
        }
        Update: {
          announcement_text?: string | null
          created_at?: string
          event_id?: string
          id?: string
          member_names?: string[]
          participant_id?: string | null
          photo_url?: string | null
          position?: number
          prize_title?: string
          published_at?: string | null
          published_by?: string | null
          status?: string
          team_id?: string | null
          updated_at?: string
          winner_display_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "winners_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "winners_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "winners_published_by_fkey"
            columns: ["published_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "winners_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_assign_role: {
        Args: { p_grant?: boolean; p_role: string; p_target_user_id: string }
        Returns: Json
      }
      admin_set_winner_status: {
        Args: { p_status: string; p_winner_id: string }
        Returns: Json
      }
      admin_update_registration_status: {
        Args: { p_notes?: string; p_registration_id: string; p_status: string }
        Returns: Json
      }
      admin_upsert_game_question: {
        Args: {
          p_active_date?: string
          p_correct_answer: string
          p_difficulty: string
          p_explanation?: string
          p_game_id: string
          p_options: Json
          p_points?: number
          p_prompt: string
          p_question_id?: string
          p_question_type: string
          p_sample_cases?: Json
          p_starter_code?: string
        }
        Returns: string
      }
      register_for_event: {
        Args: {
          p_academic_year: string
          p_city: string
          p_college: string
          p_custom_answers?: Json
          p_department: string
          p_email: string
          p_event_id: string
          p_full_name: string
          p_mobile: string
          p_participation_type: string
          p_team_members?: Json
          p_team_name?: string
        }
        Returns: Json
      }
      staff_checkin_qr: { Args: { p_qr_token: string }; Returns: Json }
      start_game_attempt: { Args: { p_game_slug: string }; Returns: Json }
      submit_game_attempt: {
        Args: { p_answers: Json; p_attempt_id: string }
        Returns: Json
      }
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

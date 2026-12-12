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
      access_logs: {
        Row: {
          action: string
          details: Json | null
          id: string
          ip_address: string
          timestamp: string
          user_agent: string
          user_id: string | null
        }
        Insert: {
          action: string
          details?: Json | null
          id?: string
          ip_address: string
          timestamp?: string
          user_agent: string
          user_id?: string | null
        }
        Update: {
          action?: string
          details?: Json | null
          id?: string
          ip_address?: string
          timestamp?: string
          user_agent?: string
          user_id?: string | null
        }
        Relationships: []
      }
      admin_logs: {
        Row: {
          action: string
          admin_user_id: string
          created_at: string | null
          details: Json | null
          id: string
          ip_address: unknown
          target_user_id: string | null
          user_agent: string | null
        }
        Insert: {
          action: string
          admin_user_id: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          target_user_id?: string | null
          user_agent?: string | null
        }
        Update: {
          action?: string
          admin_user_id?: string
          created_at?: string | null
          details?: Json | null
          id?: string
          ip_address?: unknown
          target_user_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      ai_generated_assets: {
        Row: {
          approved: boolean | null
          asset_type: string | null
          campaign_id: string | null
          created_at: string | null
          generated_content: Json
          id: string
          metadata: Json | null
          prompt_used: string | null
          quality_score: number | null
        }
        Insert: {
          approved?: boolean | null
          asset_type?: string | null
          campaign_id?: string | null
          created_at?: string | null
          generated_content: Json
          id?: string
          metadata?: Json | null
          prompt_used?: string | null
          quality_score?: number | null
        }
        Update: {
          approved?: boolean | null
          asset_type?: string | null
          campaign_id?: string | null
          created_at?: string | null
          generated_content?: Json
          id?: string
          metadata?: Json | null
          prompt_used?: string | null
          quality_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_ai_assets_campaign"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "social_sharing_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      analytics: {
        Row: {
          event_data: Json
          event_type: string
          id: string
          module: string
          timestamp: string
          user_id: string
        }
        Insert: {
          event_data?: Json
          event_type: string
          id?: string
          module: string
          timestamp?: string
          user_id: string
        }
        Update: {
          event_data?: Json
          event_type?: string
          id?: string
          module?: string
          timestamp?: string
          user_id?: string
        }
        Relationships: []
      }
      anonymous_visitor_sessions: {
        Row: {
          bot_id: string
          converted_to_lead: boolean | null
          ended_at: string | null
          entry_point: string | null
          fingerprint_id: string | null
          geolocation: Json | null
          id: string
          ip_address: unknown
          is_active: boolean | null
          last_activity: string | null
          lead_info: Json | null
          pages_visited: number | null
          referrer_url: string | null
          session_token: string
          started_at: string | null
          time_spent_seconds: number | null
          total_interactions: number | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        Insert: {
          bot_id: string
          converted_to_lead?: boolean | null
          ended_at?: string | null
          entry_point?: string | null
          fingerprint_id?: string | null
          geolocation?: Json | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          lead_info?: Json | null
          pages_visited?: number | null
          referrer_url?: string | null
          session_token: string
          started_at?: string | null
          time_spent_seconds?: number | null
          total_interactions?: number | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          bot_id?: string
          converted_to_lead?: boolean | null
          ended_at?: string | null
          entry_point?: string | null
          fingerprint_id?: string | null
          geolocation?: Json | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          lead_info?: Json | null
          pages_visited?: number | null
          referrer_url?: string | null
          session_token?: string
          started_at?: string | null
          time_spent_seconds?: number | null
          total_interactions?: number | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "anonymous_visitor_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "anonymous_visitor_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "anonymous_visitor_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "anonymous_visitor_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "anonymous_visitor_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "anonymous_visitor_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "anonymous_visitor_sessions_fingerprint_id_fkey"
            columns: ["fingerprint_id"]
            isOneToOne: false
            referencedRelation: "visitor_fingerprints"
            referencedColumns: ["id"]
          },
        ]
      }
      ants_chat_memory: {
        Row: {
          created_at: string | null
          id: number
          message: Json
          session_id: string
        }
        Insert: {
          created_at?: string | null
          id?: number
          message: Json
          session_id: string
        }
        Update: {
          created_at?: string | null
          id?: number
          message?: Json
          session_id?: string
        }
        Relationships: []
      }
      ants_documents: {
        Row: {
          content: string | null
          embedding: string | null
          id: number
          metadata: Json | null
        }
        Insert: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Update: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Relationships: []
      }
      appointments: {
        Row: {
          attendees: Json
          created_at: string
          description: string | null
          end_time: string
          id: string
          location: string | null
          start_time: string
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          attendees?: Json
          created_at?: string
          description?: string | null
          end_time: string
          id?: string
          location?: string | null
          start_time: string
          status: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attendees?: Json
          created_at?: string
          description?: string | null
          end_time?: string
          id?: string
          location?: string | null
          start_time?: string
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      apresbac_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          payload: Json
          role: string
          session_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          payload?: Json
          role: string
          session_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          payload?: Json
          role?: string
          session_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "apresbac_chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "apresbac_chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      apresbac_chat_sessions: {
        Row: {
          bac_series: string | null
          created_at: string
          id: string
          preview_mode: boolean
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          bac_series?: string | null
          created_at?: string
          id?: string
          preview_mode?: boolean
          title?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bac_series?: string | null
          created_at?: string
          id?: string
          preview_mode?: boolean
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      apresbac_chat_sources: {
        Row: {
          confidence_score: number | null
          created_at: string
          document_id: string | null
          id: string
          message_id: string
          record_id: string | null
          source_page: number | null
          source_text: string | null
        }
        Insert: {
          confidence_score?: number | null
          created_at?: string
          document_id?: string | null
          id?: string
          message_id: string
          record_id?: string | null
          source_page?: number | null
          source_text?: string | null
        }
        Update: {
          confidence_score?: number | null
          created_at?: string
          document_id?: string | null
          id?: string
          message_id?: string
          record_id?: string | null
          source_page?: number | null
          source_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "apresbac_chat_sources_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "apresbac_reference_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "apresbac_chat_sources_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "apresbac_chat_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "apresbac_chat_sources_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "apresbac_program_records"
            referencedColumns: ["id"]
          },
        ]
      }
      apresbac_chat_tool_calls: {
        Row: {
          created_at: string
          id: string
          input_payload: Json
          output_payload: Json
          request_id: string
          session_id: string
          tool_name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          input_payload?: Json
          output_payload?: Json
          request_id?: string
          session_id: string
          tool_name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          input_payload?: Json
          output_payload?: Json
          request_id?: string
          session_id?: string
          tool_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "apresbac_chat_tool_calls_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "apresbac_chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      apresbac_ocr_extractions: {
        Row: {
          bac_series: string | null
          created_at: string
          detected_notes: Json
          extracted_text: string | null
          extraction_status: string
          id: string
          image_retained: boolean
          user_id: string
        }
        Insert: {
          bac_series?: string | null
          created_at?: string
          detected_notes?: Json
          extracted_text?: string | null
          extraction_status?: string
          id?: string
          image_retained?: boolean
          user_id: string
        }
        Update: {
          bac_series?: string | null
          created_at?: string
          detected_notes?: Json
          extracted_text?: string | null
          extraction_status?: string
          id?: string
          image_retained?: boolean
          user_id?: string
        }
        Relationships: []
      }
      apresbac_program_records: {
        Row: {
          academic_year: string
          admission_mode: string | null
          bac_series: Json | null
          campus: string | null
          confidence_label: string
          confidence_score: number
          created_at: string
          degree: string | null
          document_id: string
          id: string
          institution: string | null
          institution_type: string | null
          occupations: Json | null
          outcomes: string | null
          private_program_status: string | null
          program_name: string | null
          public_private_status: string | null
          published: boolean
          quota_aid_fpp: number | null
          quota_fep: number | null
          quota_scholarship: number | null
          raw_record: Json
          source_page: number
          source_text: string
          special_rules: Json
          subjects_by_series: Json | null
          subjects_source: string | null
          university: string | null
          updated_at: string
          validated_at: string | null
          validation_comment: string | null
          validation_status: string
          validator_id: string | null
          validator_name: string | null
        }
        Insert: {
          academic_year: string
          admission_mode?: string | null
          bac_series?: Json | null
          campus?: string | null
          confidence_label: string
          confidence_score?: number
          created_at?: string
          degree?: string | null
          document_id: string
          id: string
          institution?: string | null
          institution_type?: string | null
          occupations?: Json | null
          outcomes?: string | null
          private_program_status?: string | null
          program_name?: string | null
          public_private_status?: string | null
          published?: boolean
          quota_aid_fpp?: number | null
          quota_fep?: number | null
          quota_scholarship?: number | null
          raw_record: Json
          source_page: number
          source_text: string
          special_rules?: Json
          subjects_by_series?: Json | null
          subjects_source?: string | null
          university?: string | null
          updated_at?: string
          validated_at?: string | null
          validation_comment?: string | null
          validation_status?: string
          validator_id?: string | null
          validator_name?: string | null
        }
        Update: {
          academic_year?: string
          admission_mode?: string | null
          bac_series?: Json | null
          campus?: string | null
          confidence_label?: string
          confidence_score?: number
          created_at?: string
          degree?: string | null
          document_id?: string
          id?: string
          institution?: string | null
          institution_type?: string | null
          occupations?: Json | null
          outcomes?: string | null
          private_program_status?: string | null
          program_name?: string | null
          public_private_status?: string | null
          published?: boolean
          quota_aid_fpp?: number | null
          quota_fep?: number | null
          quota_scholarship?: number | null
          raw_record?: Json
          source_page?: number
          source_text?: string
          special_rules?: Json
          subjects_by_series?: Json | null
          subjects_source?: string | null
          university?: string | null
          updated_at?: string
          validated_at?: string | null
          validation_comment?: string | null
          validation_status?: string
          validator_id?: string | null
          validator_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "apresbac_program_records_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "apresbac_reference_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      apresbac_reference_anomalies: {
        Row: {
          anomaly_type: string
          created_at: string
          document_id: string
          field_name: string | null
          id: string
          message: string
          record_id: string | null
          resolution_comment: string | null
          resolution_status: string
          resolved_at: string | null
          resolved_by: string | null
          severity: string
          source_page: number | null
          source_text: string | null
        }
        Insert: {
          anomaly_type: string
          created_at?: string
          document_id: string
          field_name?: string | null
          id: string
          message: string
          record_id?: string | null
          resolution_comment?: string | null
          resolution_status?: string
          resolved_at?: string | null
          resolved_by?: string | null
          severity: string
          source_page?: number | null
          source_text?: string | null
        }
        Update: {
          anomaly_type?: string
          created_at?: string
          document_id?: string
          field_name?: string | null
          id?: string
          message?: string
          record_id?: string | null
          resolution_comment?: string | null
          resolution_status?: string
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
          source_page?: number | null
          source_text?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "apresbac_reference_anomalies_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "apresbac_reference_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "apresbac_reference_anomalies_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "apresbac_program_records"
            referencedColumns: ["id"]
          },
        ]
      }
      apresbac_reference_documents: {
        Row: {
          academic_year: string
          authority: string | null
          created_at: string
          created_by: string | null
          document_rules: Json
          id: string
          page_count: number | null
          published: boolean
          source_file_name: string | null
          source_sha256: string
          title: string
          updated_at: string
          validation_status: string
        }
        Insert: {
          academic_year: string
          authority?: string | null
          created_at?: string
          created_by?: string | null
          document_rules?: Json
          id?: string
          page_count?: number | null
          published?: boolean
          source_file_name?: string | null
          source_sha256: string
          title: string
          updated_at?: string
          validation_status?: string
        }
        Update: {
          academic_year?: string
          authority?: string | null
          created_at?: string
          created_by?: string | null
          document_rules?: Json
          id?: string
          page_count?: number | null
          published?: boolean
          source_file_name?: string | null
          source_sha256?: string
          title?: string
          updated_at?: string
          validation_status?: string
        }
        Relationships: []
      }
      apresbac_student_profiles: {
        Row: {
          academic_year: string
          bac_series: string | null
          consent_store_ocr_text: boolean
          created_at: string
          general_average: number | null
          mention: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          academic_year?: string
          bac_series?: string | null
          consent_store_ocr_text?: boolean
          created_at?: string
          general_average?: number | null
          mention?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          academic_year?: string
          bac_series?: string | null
          consent_store_ocr_text?: boolean
          created_at?: string
          general_average?: number | null
          mention?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      apresbac_student_subject_results: {
        Row: {
          academic_year: string
          bac_series: string
          confirmed: boolean
          created_at: string
          extraction_confidence: number | null
          id: string
          raw_ocr_text: string | null
          score: number
          source: string
          subject_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          academic_year?: string
          bac_series: string
          confirmed?: boolean
          created_at?: string
          extraction_confidence?: number | null
          id?: string
          raw_ocr_text?: string | null
          score: number
          source: string
          subject_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          academic_year?: string
          bac_series?: string
          confirmed?: boolean
          created_at?: string
          extraction_confidence?: number | null
          id?: string
          raw_ocr_text?: string | null
          score?: number
          source?: string
          subject_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      apresbac_validation_events: {
        Row: {
          actor_user_id: string | null
          comment: string | null
          created_at: string
          document_id: string | null
          id: string
          new_status: string
          previous_status: string | null
          record_id: string | null
          snapshot: Json | null
        }
        Insert: {
          actor_user_id?: string | null
          comment?: string | null
          created_at?: string
          document_id?: string | null
          id?: string
          new_status: string
          previous_status?: string | null
          record_id?: string | null
          snapshot?: Json | null
        }
        Update: {
          actor_user_id?: string | null
          comment?: string | null
          created_at?: string
          document_id?: string | null
          id?: string
          new_status?: string
          previous_status?: string | null
          record_id?: string | null
          snapshot?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "apresbac_validation_events_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "apresbac_reference_documents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "apresbac_validation_events_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "apresbac_program_records"
            referencedColumns: ["id"]
          },
        ]
      }
      audience_segments: {
        Row: {
          created_at: string | null
          description: string | null
          estimated_size: number | null
          id: string
          is_active: boolean | null
          name: string
          owner_id: string
          performance_metrics: Json | null
          platforms: Json | null
          segment_criteria: Json
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          estimated_size?: number | null
          id?: string
          is_active?: boolean | null
          name: string
          owner_id: string
          performance_metrics?: Json | null
          platforms?: Json | null
          segment_criteria: Json
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          estimated_size?: number | null
          id?: string
          is_active?: boolean | null
          name?: string
          owner_id?: string
          performance_metrics?: Json | null
          platforms?: Json | null
          segment_criteria?: Json
          updated_at?: string | null
        }
        Relationships: []
      }
      automation_workflows: {
        Row: {
          actions: Json
          campaign_id: string | null
          created_at: string | null
          execution_count: number | null
          id: string
          is_active: boolean | null
          last_executed: string | null
          name: string
          owner_id: string
          success_rate: number | null
          trigger_conditions: Json
          updated_at: string | null
        }
        Insert: {
          actions: Json
          campaign_id?: string | null
          created_at?: string | null
          execution_count?: number | null
          id?: string
          is_active?: boolean | null
          last_executed?: string | null
          name: string
          owner_id: string
          success_rate?: number | null
          trigger_conditions: Json
          updated_at?: string | null
        }
        Update: {
          actions?: Json
          campaign_id?: string | null
          created_at?: string | null
          execution_count?: number | null
          id?: string
          is_active?: boolean | null
          last_executed?: string | null
          name?: string
          owner_id?: string
          success_rate?: number | null
          trigger_conditions?: Json
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_workflows_campaign"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "social_sharing_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      automations: {
        Row: {
          actions: Json
          created_at: string
          execution_count: number | null
          id: string
          last_executed: string | null
          name: string
          status: string
          trigger_config: Json
          trigger_type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          actions?: Json
          created_at?: string
          execution_count?: number | null
          id?: string
          last_executed?: string | null
          name: string
          status: string
          trigger_config?: Json
          trigger_type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          actions?: Json
          created_at?: string
          execution_count?: number | null
          id?: string
          last_executed?: string | null
          name?: string
          status?: string
          trigger_config?: Json
          trigger_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      bot_domain_assignments: {
        Row: {
          assigned_by: string | null
          bot_id: string
          confidence_score: number | null
          created_at: string
          domain_id: string
          id: string
        }
        Insert: {
          assigned_by?: string | null
          bot_id: string
          confidence_score?: number | null
          created_at?: string
          domain_id: string
          id?: string
        }
        Update: {
          assigned_by?: string | null
          bot_id?: string
          confidence_score?: number | null
          created_at?: string
          domain_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bot_domain_assignments_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "bot_domain_assignments_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "bot_domain_assignments_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "bot_domain_assignments_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "bot_domain_assignments_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bot_domain_assignments_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "bot_domain_assignments_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "bot_domains"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_domains: {
        Row: {
          context_indicators: Json | null
          created_at: string
          description: string | null
          id: string
          keywords: string[] | null
          name: string
          updated_at: string
        }
        Insert: {
          context_indicators?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          keywords?: string[] | null
          name: string
          updated_at?: string
        }
        Update: {
          context_indicators?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          keywords?: string[] | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      bot_owners: {
        Row: {
          created_at: string
          id: string
          max_bots: number
          subscription_plan: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          max_bots?: number
          subscription_plan?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          max_bots?: number
          subscription_plan?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      bot_users: {
        Row: {
          bot_id: string
          created_at: string
          id: string
          is_authenticated: boolean | null
          last_active: string
          session_id: string | null
          user_email: string | null
          user_metadata: Json | null
          user_name: string | null
        }
        Insert: {
          bot_id: string
          created_at?: string
          id?: string
          is_authenticated?: boolean | null
          last_active?: string
          session_id?: string | null
          user_email?: string | null
          user_metadata?: Json | null
          user_name?: string | null
        }
        Update: {
          bot_id?: string
          created_at?: string
          id?: string
          is_authenticated?: boolean | null
          last_active?: string
          session_id?: string | null
          user_email?: string | null
          user_metadata?: Json | null
          user_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bot_users_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "bot_users_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "bot_users_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "bot_users_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "bot_users_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bot_users_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
        ]
      }
      bots: {
        Row: {
          api_key: string | null
          chat_context: string | null
          chat_title: string | null
          configuration: Json | null
          created_at: string
          description: string | null
          display_in_live_chat: boolean | null
          elevenlabs_agent_id: string | null
          id: string
          is_active: boolean | null
          is_personal_agent: boolean | null
          name: string
          owner_id: string | null
          public_chat_url: string | null
          share_enabled: boolean | null
          updated_at: string
          webhook_url: string | null
          widget_config: Json | null
        }
        Insert: {
          api_key?: string | null
          chat_context?: string | null
          chat_title?: string | null
          configuration?: Json | null
          created_at?: string
          description?: string | null
          display_in_live_chat?: boolean | null
          elevenlabs_agent_id?: string | null
          id?: string
          is_active?: boolean | null
          is_personal_agent?: boolean | null
          name: string
          owner_id?: string | null
          public_chat_url?: string | null
          share_enabled?: boolean | null
          updated_at?: string
          webhook_url?: string | null
          widget_config?: Json | null
        }
        Update: {
          api_key?: string | null
          chat_context?: string | null
          chat_title?: string | null
          configuration?: Json | null
          created_at?: string
          description?: string | null
          display_in_live_chat?: boolean | null
          elevenlabs_agent_id?: string | null
          id?: string
          is_active?: boolean | null
          is_personal_agent?: boolean | null
          name?: string
          owner_id?: string | null
          public_chat_url?: string | null
          share_enabled?: boolean | null
          updated_at?: string
          webhook_url?: string | null
          widget_config?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_performance_predictions: {
        Row: {
          actual_results: Json | null
          campaign_id: string | null
          confidence_score: number | null
          created_at: string | null
          id: string
          platform: string
          predicted_clicks: number | null
          predicted_conversions: number | null
          predicted_engagement: number | null
          predicted_reach: number | null
          prediction_factors: Json | null
        }
        Insert: {
          actual_results?: Json | null
          campaign_id?: string | null
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          platform: string
          predicted_clicks?: number | null
          predicted_conversions?: number | null
          predicted_engagement?: number | null
          predicted_reach?: number | null
          prediction_factors?: Json | null
        }
        Update: {
          actual_results?: Json | null
          campaign_id?: string | null
          confidence_score?: number | null
          created_at?: string | null
          id?: string
          platform?: string
          predicted_clicks?: number | null
          predicted_conversions?: number | null
          predicted_engagement?: number | null
          predicted_reach?: number | null
          prediction_factors?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_predictions_campaign"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "social_sharing_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_templates: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          is_public: boolean | null
          name: string
          owner_id: string
          preview_image: string | null
          tags: Json | null
          template_data: Json
          updated_at: string | null
          usage_count: number | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          name: string
          owner_id: string
          preview_image?: string | null
          tags?: Json | null
          template_data?: Json
          updated_at?: string | null
          usage_count?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          is_public?: boolean | null
          name?: string
          owner_id?: string
          preview_image?: string | null
          tags?: Json | null
          template_data?: Json
          updated_at?: string | null
          usage_count?: number | null
        }
        Relationships: []
      }
      campaigns: {
        Row: {
          content: Json
          created_at: string
          end_date: string | null
          id: string
          metrics: Json
          name: string
          results: Json | null
          segment: Json | null
          start_date: string
          status: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          content?: Json
          created_at?: string
          end_date?: string | null
          id?: string
          metrics?: Json
          name: string
          results?: Json | null
          segment?: Json | null
          start_date: string
          status: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: Json
          created_at?: string
          end_date?: string | null
          id?: string
          metrics?: Json
          name?: string
          results?: Json | null
          segment?: Json | null
          start_date?: string
          status?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_memory: {
        Row: {
          created_at: string | null
          id: number
          message: Json
          session_id: string
        }
        Insert: {
          created_at?: string | null
          id?: number
          message: Json
          session_id: string
        }
        Update: {
          created_at?: string | null
          id?: number
          message?: Json
          session_id?: string
        }
        Relationships: []
      }
      chat_messages: {
        Row: {
          bot_id: string
          bot_user_id: string | null
          created_at: string
          id: string
          ip_address: string | null
          message_content: string
          message_type: string
          metadata: Json | null
          user_agent: string | null
        }
        Insert: {
          bot_id: string
          bot_user_id?: string | null
          created_at?: string
          id?: string
          ip_address?: string | null
          message_content: string
          message_type?: string
          metadata?: Json | null
          user_agent?: string | null
        }
        Update: {
          bot_id?: string
          bot_user_id?: string | null
          created_at?: string
          id?: string
          ip_address?: string | null
          message_content?: string
          message_type?: string
          metadata?: Json | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_conversation_history"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_message_history"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "unified_conversation_history"
            referencedColumns: ["bot_user_id"]
          },
        ]
      }
      chat_sessions: {
        Row: {
          bot_id: string | null
          bot_user_id: string | null
          ended_at: string | null
          id: string
          session_metadata: Json | null
          session_token: string | null
          started_at: string
          total_messages: number | null
        }
        Insert: {
          bot_id?: string | null
          bot_user_id?: string | null
          ended_at?: string | null
          id?: string
          session_metadata?: Json | null
          session_token?: string | null
          started_at?: string
          total_messages?: number | null
        }
        Update: {
          bot_id?: string | null
          bot_user_id?: string | null
          ended_at?: string | null
          id?: string
          session_metadata?: Json | null
          session_token?: string | null
          started_at?: string
          total_messages?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_conversation_history"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_message_history"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "unified_conversation_history"
            referencedColumns: ["bot_user_id"]
          },
        ]
      }
      contacts: {
        Row: {
          company: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          metadata: Json | null
          phone: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          company?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          metadata?: Json | null
          phone?: string | null
          status: string
          updated_at?: string
          user_id: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          metadata?: Json | null
          phone?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      content_variations: {
        Row: {
          a_b_test_variant: string | null
          ai_generated: boolean | null
          campaign_id: string
          content: string
          created_at: string | null
          hashtags: Json | null
          id: string
          media_asset_id: string | null
          platform: string | null
          predicted_performance: number | null
        }
        Insert: {
          a_b_test_variant?: string | null
          ai_generated?: boolean | null
          campaign_id: string
          content: string
          created_at?: string | null
          hashtags?: Json | null
          id?: string
          media_asset_id?: string | null
          platform?: string | null
          predicted_performance?: number | null
        }
        Update: {
          a_b_test_variant?: string | null
          ai_generated?: boolean | null
          campaign_id?: string
          content?: string
          created_at?: string | null
          hashtags?: Json | null
          id?: string
          media_asset_id?: string | null
          platform?: string | null
          predicted_performance?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_variation_campaign"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "social_sharing_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_variation_media"
            columns: ["media_asset_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_insights: {
        Row: {
          created_at: string
          data: Json
          id: string
          summary: string | null
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          data?: Json
          id?: string
          summary?: string | null
          type: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: Json
          id?: string
          summary?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      conversations: {
        Row: {
          created_at: string
          id: string
          metadata: Json | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          metadata?: Json | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          metadata?: Json | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      debug_session_logs: {
        Row: {
          created_at: string | null
          error_message: string | null
          function_name: string
          id: string
          parameters: Json | null
          stack_trace: string | null
        }
        Insert: {
          created_at?: string | null
          error_message?: string | null
          function_name: string
          id?: string
          parameters?: Json | null
          stack_trace?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          function_name?: string
          id?: string
          parameters?: Json | null
          stack_trace?: string | null
        }
        Relationships: []
      }
      demo_accounts: {
        Row: {
          created_at: string | null
          id: string
          is_demo: boolean | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_demo?: boolean | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_demo?: boolean | null
          user_id?: string | null
        }
        Relationships: []
      }
      detailed_permissions: {
        Row: {
          action: string
          category: string
          created_at: string | null
          description: string | null
          id: string
          name: string
          resource: string
        }
        Insert: {
          action: string
          category: string
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          resource: string
        }
        Update: {
          action?: string
          category?: string
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          resource?: string
        }
        Relationships: []
      }
      device_tokens: {
        Row: {
          created_at: string
          fcm_token: string
          id: string
          platform: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          fcm_token: string
          id?: string
          platform: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          fcm_token?: string
          id?: string
          platform?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          content: string | null
          embedding: string | null
          id: number
          metadata: Json | null
        }
        Insert: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Update: {
          content?: string | null
          embedding?: string | null
          id?: number
          metadata?: Json | null
        }
        Relationships: []
      }
      domain_suggestions: {
        Row: {
          action_prompt: string
          category: string
          conditions: Json | null
          created_at: string
          description: string
          domain_id: string
          icon_name: string
          id: string
          is_active: boolean | null
          priority: number | null
          title: string
          updated_at: string
        }
        Insert: {
          action_prompt: string
          category: string
          conditions?: Json | null
          created_at?: string
          description: string
          domain_id: string
          icon_name: string
          id?: string
          is_active?: boolean | null
          priority?: number | null
          title: string
          updated_at?: string
        }
        Update: {
          action_prompt?: string
          category?: string
          conditions?: Json | null
          created_at?: string
          description?: string
          domain_id?: string
          icon_name?: string
          id?: string
          is_active?: boolean | null
          priority?: number | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "domain_suggestions_domain_id_fkey"
            columns: ["domain_id"]
            isOneToOne: false
            referencedRelation: "bot_domains"
            referencedColumns: ["id"]
          },
        ]
      }
      enhanced_chat_sessions: {
        Row: {
          bot_id: string
          bot_messages: number | null
          bot_user_id: string | null
          ended_at: string | null
          entry_point: string | null
          id: string
          ip_address: unknown
          is_active: boolean | null
          last_activity: string | null
          referrer_url: string | null
          session_duration_minutes: number | null
          session_metadata: Json | null
          session_token: string
          shortened_link_id: string | null
          started_at: string | null
          total_messages: number | null
          user_agent: string | null
          user_messages: number | null
        }
        Insert: {
          bot_id: string
          bot_messages?: number | null
          bot_user_id?: string | null
          ended_at?: string | null
          entry_point?: string | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          referrer_url?: string | null
          session_duration_minutes?: number | null
          session_metadata?: Json | null
          session_token: string
          shortened_link_id?: string | null
          started_at?: string | null
          total_messages?: number | null
          user_agent?: string | null
          user_messages?: number | null
        }
        Update: {
          bot_id?: string
          bot_messages?: number | null
          bot_user_id?: string | null
          ended_at?: string | null
          entry_point?: string | null
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          referrer_url?: string | null
          session_duration_minutes?: number | null
          session_metadata?: Json | null
          session_token?: string
          shortened_link_id?: string | null
          started_at?: string | null
          total_messages?: number | null
          user_agent?: string | null
          user_messages?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "enhanced_chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_conversation_history"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_message_history"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "bot_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_bot_user_id_fkey"
            columns: ["bot_user_id"]
            isOneToOne: false
            referencedRelation: "unified_conversation_history"
            referencedColumns: ["bot_user_id"]
          },
          {
            foreignKeyName: "enhanced_chat_sessions_shortened_link_id_fkey"
            columns: ["shortened_link_id"]
            isOneToOne: false
            referencedRelation: "shortened_links"
            referencedColumns: ["id"]
          },
        ]
      }
      fa_access_codes: {
        Row: {
          active: boolean
          code: string
          created_at: string
          created_by: string | null
          exhausted_at: string | null
          expires_at: string | null
          first_used_at: string | null
          id: string
          last_device_id: string | null
          last_used_at: string | null
          max_uses: number
          notes: string | null
          updated_at: string
          uses_count: number
        }
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          created_by?: string | null
          exhausted_at?: string | null
          expires_at?: string | null
          first_used_at?: string | null
          id?: string
          last_device_id?: string | null
          last_used_at?: string | null
          max_uses?: number
          notes?: string | null
          updated_at?: string
          uses_count?: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          created_by?: string | null
          exhausted_at?: string | null
          expires_at?: string | null
          first_used_at?: string | null
          id?: string
          last_device_id?: string | null
          last_used_at?: string | null
          max_uses?: number
          notes?: string | null
          updated_at?: string
          uses_count?: number
        }
        Relationships: []
      }
      fa_consultations: {
        Row: {
          answer: string | null
          category: string | null
          code_id: string | null
          code_use_number: number | null
          code_value: string | null
          consultation_day: string | null
          created_at: string
          device_id: string
          error: string | null
          focus_key: string | null
          id: string
          intention: string | null
          ip_address: unknown
          model: string | null
          provider: string | null
          question: string | null
          quota_via: string | null
          sign_name: string | null
          sign_ref: string | null
          status: string
          tokens_in: number | null
          tokens_out: number | null
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          answer?: string | null
          category?: string | null
          code_id?: string | null
          code_use_number?: number | null
          code_value?: string | null
          consultation_day?: string | null
          created_at?: string
          device_id: string
          error?: string | null
          focus_key?: string | null
          id?: string
          intention?: string | null
          ip_address?: unknown
          model?: string | null
          provider?: string | null
          question?: string | null
          quota_via?: string | null
          sign_name?: string | null
          sign_ref?: string | null
          status?: string
          tokens_in?: number | null
          tokens_out?: number | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          answer?: string | null
          category?: string | null
          code_id?: string | null
          code_use_number?: number | null
          code_value?: string | null
          consultation_day?: string | null
          created_at?: string
          device_id?: string
          error?: string | null
          focus_key?: string | null
          id?: string
          intention?: string | null
          ip_address?: unknown
          model?: string | null
          provider?: string | null
          question?: string | null
          quota_via?: string | null
          sign_name?: string | null
          sign_ref?: string | null
          status?: string
          tokens_in?: number | null
          tokens_out?: number | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fa_consultations_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "fa_access_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fa_consultations_code_id_fkey"
            columns: ["code_id"]
            isOneToOne: false
            referencedRelation: "v_fa_code_status"
            referencedColumns: ["id"]
          },
        ]
      }
      fa_settings: {
        Row: {
          code_uses: number
          free_daily_limit: number
          gemini_model: string
          id: number
          max_output_words: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          code_uses?: number
          free_daily_limit?: number
          gemini_model?: string
          id?: number
          max_output_words?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          code_uses?: number
          free_daily_limit?: number
          gemini_model?: string
          id?: number
          max_output_words?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      facebook_credentials: {
        Row: {
          access_token: string
          created_at: string | null
          expires_at: string | null
          id: string
          page_id: string | null
          page_name: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          access_token: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          page_id?: string | null
          page_name?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          access_token?: string
          created_at?: string | null
          expires_at?: string | null
          id?: string
          page_id?: string | null
          page_name?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      facebook_posts: {
        Row: {
          created_at: string | null
          error_message: string | null
          facebook_post_id: string | null
          id: string
          page_id: string | null
          post_url: string | null
          published_at: string | null
          status: string
          user_id: string
          video_id: string | null
        }
        Insert: {
          created_at?: string | null
          error_message?: string | null
          facebook_post_id?: string | null
          id?: string
          page_id?: string | null
          post_url?: string | null
          published_at?: string | null
          status?: string
          user_id: string
          video_id?: string | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          facebook_post_id?: string | null
          id?: string
          page_id?: string | null
          post_url?: string | null
          published_at?: string | null
          status?: string
          user_id?: string
          video_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "facebook_posts_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "generated_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      file_folders: {
        Row: {
          created_at: string | null
          description: string | null
          id: string
          name: string
          parent_folder_id: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: string
          name: string
          parent_folder_id?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: string
          name?: string
          parent_folder_id?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "file_folders_parent_folder_id_fkey"
            columns: ["parent_folder_id"]
            isOneToOne: false
            referencedRelation: "file_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      files: {
        Row: {
          created_at: string
          file_path: string
          id: string
          metadata: Json | null
          mime_type: string
          module: string
          name: string
          size: number
          user_id: string
        }
        Insert: {
          created_at?: string
          file_path: string
          id?: string
          metadata?: Json | null
          mime_type: string
          module: string
          name: string
          size: number
          user_id: string
        }
        Update: {
          created_at?: string
          file_path?: string
          id?: string
          metadata?: Json | null
          mime_type?: string
          module?: string
          name?: string
          size?: number
          user_id?: string
        }
        Relationships: []
      }
      final_videos: {
        Row: {
          completed_at: string | null
          created_at: string | null
          error_message: string | null
          final_video_size_bytes: number | null
          final_video_url: string | null
          id: string
          merged_audio_duration: number | null
          merged_audio_url: string | null
          status: string
          user_id: string
          video_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          final_video_size_bytes?: number | null
          final_video_url?: string | null
          id?: string
          merged_audio_duration?: number | null
          merged_audio_url?: string | null
          status?: string
          user_id: string
          video_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          error_message?: string | null
          final_video_size_bytes?: number | null
          final_video_url?: string | null
          id?: string
          merged_audio_duration?: number | null
          merged_audio_url?: string | null
          status?: string
          user_id?: string
          video_id?: string
        }
        Relationships: []
      }
      generated_videos: {
        Row: {
          audio_voice_id: string | null
          created_at: string | null
          description_audio_url: string | null
          description_text: string | null
          duration: number | null
          export_format: string | null
          export_resolution: string | null
          format: string | null
          id: string
          music_id: string
          optimized_for_platform: string | null
          promotional_summary: string | null
          promotional_summary_generated_at: string | null
          render_status: string | null
          rendered_video_url: string | null
          share_urls: Json | null
          shotstack_render_id: string | null
          size_bytes: number | null
          storage_path: string
          template_id: string
          thumbnail_url: string | null
          use_shotstack: boolean | null
          user_id: string | null
          video_id: string
          video_title: string
          video_url: string
        }
        Insert: {
          audio_voice_id?: string | null
          created_at?: string | null
          description_audio_url?: string | null
          description_text?: string | null
          duration?: number | null
          export_format?: string | null
          export_resolution?: string | null
          format?: string | null
          id?: string
          music_id: string
          optimized_for_platform?: string | null
          promotional_summary?: string | null
          promotional_summary_generated_at?: string | null
          render_status?: string | null
          rendered_video_url?: string | null
          share_urls?: Json | null
          shotstack_render_id?: string | null
          size_bytes?: number | null
          storage_path: string
          template_id: string
          thumbnail_url?: string | null
          use_shotstack?: boolean | null
          user_id?: string | null
          video_id: string
          video_title: string
          video_url: string
        }
        Update: {
          audio_voice_id?: string | null
          created_at?: string | null
          description_audio_url?: string | null
          description_text?: string | null
          duration?: number | null
          export_format?: string | null
          export_resolution?: string | null
          format?: string | null
          id?: string
          music_id?: string
          optimized_for_platform?: string | null
          promotional_summary?: string | null
          promotional_summary_generated_at?: string | null
          render_status?: string | null
          rendered_video_url?: string | null
          share_urls?: Json | null
          shotstack_render_id?: string | null
          size_bytes?: number | null
          storage_path?: string
          template_id?: string
          thumbnail_url?: string | null
          use_shotstack?: boolean | null
          user_id?: string | null
          video_id?: string
          video_title?: string
          video_url?: string
        }
        Relationships: []
      }
      ia_creator_moderation: {
        Row: {
          auto_flagged: boolean | null
          created_at: string | null
          creation_id: string
          flagged_reason: string | null
          id: string
          moderation_notes: string | null
          moderator_id: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          auto_flagged?: boolean | null
          created_at?: string | null
          creation_id: string
          flagged_reason?: string | null
          id?: string
          moderation_notes?: string | null
          moderator_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          auto_flagged?: boolean | null
          created_at?: string | null
          creation_id?: string
          flagged_reason?: string | null
          id?: string
          moderation_notes?: string | null
          moderator_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ia_creator_moderation_creation_id_fkey"
            columns: ["creation_id"]
            isOneToOne: false
            referencedRelation: "visual_creations"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_creator_usage_limits: {
        Row: {
          created_at: string | null
          id: string
          is_unlimited: boolean | null
          monthly_flyers: number
          monthly_images: number
          monthly_videos: number
          plan_name: string
          storage_gb: number
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_unlimited?: boolean | null
          monthly_flyers?: number
          monthly_images?: number
          monthly_videos?: number
          plan_name: string
          storage_gb?: number
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_unlimited?: boolean | null
          monthly_flyers?: number
          monthly_images?: number
          monthly_videos?: number
          plan_name?: string
          storage_gb?: number
          updated_at?: string | null
        }
        Relationships: []
      }
      ia_creator_user_usage: {
        Row: {
          created_at: string | null
          flyers_created: number | null
          id: string
          images_created: number | null
          last_reset_at: string | null
          storage_used_mb: number | null
          updated_at: string | null
          user_id: string
          videos_created: number | null
          year_month: string
        }
        Insert: {
          created_at?: string | null
          flyers_created?: number | null
          id?: string
          images_created?: number | null
          last_reset_at?: string | null
          storage_used_mb?: number | null
          updated_at?: string | null
          user_id: string
          videos_created?: number | null
          year_month: string
        }
        Update: {
          created_at?: string | null
          flyers_created?: number | null
          id?: string
          images_created?: number | null
          last_reset_at?: string | null
          storage_used_mb?: number | null
          updated_at?: string | null
          user_id?: string
          videos_created?: number | null
          year_month?: string
        }
        Relationships: []
      }
      knowledge_bases: {
        Row: {
          bot_id: string | null
          completion_percentage: number | null
          created_at: string | null
          data: Json
          description: string | null
          id: string
          is_active: boolean | null
          last_trained_at: string | null
          name: string
          sector: string
          structural_info: Json
          template_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          bot_id?: string | null
          completion_percentage?: number | null
          created_at?: string | null
          data?: Json
          description?: string | null
          id?: string
          is_active?: boolean | null
          last_trained_at?: string | null
          name: string
          sector: string
          structural_info?: Json
          template_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          bot_id?: string | null
          completion_percentage?: number | null
          created_at?: string | null
          data?: Json
          description?: string | null
          id?: string
          is_active?: boolean | null
          last_trained_at?: string | null
          name?: string
          sector?: string
          structural_info?: Json
          template_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "knowledge_bases_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "knowledge_bases_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "knowledge_bases_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "knowledge_bases_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "knowledge_bases_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "knowledge_bases_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
        ]
      }
      leads: {
        Row: {
          company: string | null
          created_at: string
          email: string | null
          full_name: string
          id: string
          notes: string | null
          owner_id: string | null
          phone: string | null
          source: string | null
          status: string
          tags: Json | null
          updated_at: string
          user_id: string
        }
        Insert: {
          company?: string | null
          created_at?: string
          email?: string | null
          full_name: string
          id?: string
          notes?: string | null
          owner_id?: string | null
          phone?: string | null
          source?: string | null
          status?: string
          tags?: Json | null
          updated_at?: string
          user_id: string
        }
        Update: {
          company?: string | null
          created_at?: string
          email?: string | null
          full_name?: string
          id?: string
          notes?: string | null
          owner_id?: string | null
          phone?: string | null
          source?: string | null
          status?: string
          tags?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      link_clicks: {
        Row: {
          city: string | null
          clicked_at: string | null
          country: string | null
          id: string
          ip_address: unknown
          referrer: string | null
          shortened_link_id: string
          user_agent: string | null
        }
        Insert: {
          city?: string | null
          clicked_at?: string | null
          country?: string | null
          id?: string
          ip_address?: unknown
          referrer?: string | null
          shortened_link_id: string
          user_agent?: string | null
        }
        Update: {
          city?: string | null
          clicked_at?: string | null
          country?: string | null
          id?: string
          ip_address?: unknown
          referrer?: string | null
          shortened_link_id?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "link_clicks_shortened_link_id_fkey"
            columns: ["shortened_link_id"]
            isOneToOne: false
            referencedRelation: "shortened_links"
            referencedColumns: ["id"]
          },
        ]
      }
      local_businesses: {
        Row: {
          address: string | null
          category: string | null
          company_name: string
          company_size: string | null
          coordinates: Json | null
          created_at: string
          distance: string | null
          email: string | null
          hours: string | null
          id: string
          industry: string | null
          job_title: string | null
          linkedin_url: string | null
          name: string
          phone: string | null
          price_range: string | null
          rating: number | null
          review_count: number | null
          search_session_id: string
          updated_at: string
          user_id: string
          website: string | null
        }
        Insert: {
          address?: string | null
          category?: string | null
          company_name: string
          company_size?: string | null
          coordinates?: Json | null
          created_at?: string
          distance?: string | null
          email?: string | null
          hours?: string | null
          id?: string
          industry?: string | null
          job_title?: string | null
          linkedin_url?: string | null
          name: string
          phone?: string | null
          price_range?: string | null
          rating?: number | null
          review_count?: number | null
          search_session_id: string
          updated_at?: string
          user_id: string
          website?: string | null
        }
        Update: {
          address?: string | null
          category?: string | null
          company_name?: string
          company_size?: string | null
          coordinates?: Json | null
          created_at?: string
          distance?: string | null
          email?: string | null
          hours?: string | null
          id?: string
          industry?: string | null
          job_title?: string | null
          linkedin_url?: string | null
          name?: string
          phone?: string | null
          price_range?: string | null
          rating?: number | null
          review_count?: number | null
          search_session_id?: string
          updated_at?: string
          user_id?: string
          website?: string | null
        }
        Relationships: []
      }
      logs_session_anomalies: {
        Row: {
          anomaly_type: string | null
          bot_id: string | null
          created_at: string | null
          id: string
          input_token: string | null
        }
        Insert: {
          anomaly_type?: string | null
          bot_id?: string | null
          created_at?: string | null
          id?: string
          input_token?: string | null
        }
        Update: {
          anomaly_type?: string | null
          bot_id?: string | null
          created_at?: string | null
          id?: string
          input_token?: string | null
        }
        Relationships: []
      }
      marketing_campaigns: {
        Row: {
          clicked_count: number | null
          created_at: string
          delivered_count: number | null
          id: string
          message_template: string
          name: string
          opened_count: number | null
          scheduled_at: string | null
          sent_count: number | null
          status: string
          subject: string | null
          target_contacts: Json
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          clicked_count?: number | null
          created_at?: string
          delivered_count?: number | null
          id?: string
          message_template: string
          name: string
          opened_count?: number | null
          scheduled_at?: string | null
          sent_count?: number | null
          status?: string
          subject?: string | null
          target_contacts?: Json
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          clicked_count?: number | null
          created_at?: string
          delivered_count?: number | null
          id?: string
          message_template?: string
          name?: string
          opened_count?: number | null
          scheduled_at?: string | null
          sent_count?: number | null
          status?: string
          subject?: string | null
          target_contacts?: Json
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      media_assets: {
        Row: {
          ai_generated: boolean | null
          campaign_id: string
          created_at: string | null
          id: string
          metadata: Json | null
          original_url: string
          owner_id: string
          platform_optimized_versions: Json | null
          storage_path: string | null
          type: string
          updated_at: string | null
        }
        Insert: {
          ai_generated?: boolean | null
          campaign_id: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          original_url: string
          owner_id: string
          platform_optimized_versions?: Json | null
          storage_path?: string | null
          type: string
          updated_at?: string | null
        }
        Update: {
          ai_generated?: boolean | null
          campaign_id?: string
          created_at?: string | null
          id?: string
          metadata?: Json | null
          original_url?: string
          owner_id?: string
          platform_optimized_versions?: Json | null
          storage_path?: string | null
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_media_campaign"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "social_sharing_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string
          id: string
          metadata: Json | null
          role: string
          user_id: string | null
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role: string
          user_id?: string | null
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          role?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      modules: {
        Row: {
          description: string
          display_name: string
          icon: string
          id: string
          name: string
          required_subscription_tier: string
        }
        Insert: {
          description: string
          display_name: string
          icon: string
          id?: string
          name: string
          required_subscription_tier: string
        }
        Update: {
          description?: string
          display_name?: string
          icon?: string
          id?: string
          name?: string
          required_subscription_tier?: string
        }
        Relationships: []
      }
      n8n_chat_histories: {
        Row: {
          id: number
          message: Json
          session_id: string
        }
        Insert: {
          id?: number
          message: Json
          session_id: string
        }
        Update: {
          id?: number
          message?: Json
          session_id?: string
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          created_at: string | null
          email_enabled: boolean | null
          id: string
          preference_type: string
          push_enabled: boolean | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          email_enabled?: boolean | null
          id?: string
          preference_type: string
          push_enabled?: boolean | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          email_enabled?: boolean | null
          id?: string
          preference_type?: string
          push_enabled?: boolean | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          content: string
          created_at: string
          id: string
          metadata: Json | null
          read: boolean | null
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          content: string
          created_at?: string
          id?: string
          metadata?: Json | null
          read?: boolean | null
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          content?: string
          created_at?: string
          id?: string
          metadata?: Json | null
          read?: boolean | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      payment_transactions: {
        Row: {
          amount: number
          created_at: string
          currency: string
          full_name: string | null
          id: string
          metadata: Json | null
          operator: string
          order_id: string
          payment_method: string
          phone_number: string
          plan_name: string | null
          qosic_response: Json | null
          qosic_transaction_id: string | null
          status: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          full_name?: string | null
          id?: string
          metadata?: Json | null
          operator: string
          order_id: string
          payment_method: string
          phone_number: string
          plan_name?: string | null
          qosic_response?: Json | null
          qosic_transaction_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          full_name?: string | null
          id?: string
          metadata?: Json | null
          operator?: string
          order_id?: string
          payment_method?: string
          phone_number?: string
          plan_name?: string | null
          qosic_response?: Json | null
          qosic_transaction_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      performance_predictions: {
        Row: {
          campaign_id: string
          created_at: string | null
          id: string
          owner_id: string
          predicted_ctr: number | null
          predicted_engagement: number | null
          predicted_reach: number | null
          prediction_details: Json | null
          scheduled_post_id: string | null
          variation_id: string | null
        }
        Insert: {
          campaign_id: string
          created_at?: string | null
          id?: string
          owner_id: string
          predicted_ctr?: number | null
          predicted_engagement?: number | null
          predicted_reach?: number | null
          prediction_details?: Json | null
          scheduled_post_id?: string | null
          variation_id?: string | null
        }
        Update: {
          campaign_id?: string
          created_at?: string | null
          id?: string
          owner_id?: string
          predicted_ctr?: number | null
          predicted_engagement?: number | null
          predicted_reach?: number | null
          prediction_details?: Json | null
          scheduled_post_id?: string | null
          variation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_pred_campaign"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "social_sharing_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_pred_post"
            columns: ["scheduled_post_id"]
            isOneToOne: false
            referencedRelation: "scheduled_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_pred_variation"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "content_variations"
            referencedColumns: ["id"]
          },
        ]
      }
      permissions: {
        Row: {
          action: string
          created_at: string
          description: string
          id: string
          name: string
          resource: string
        }
        Insert: {
          action: string
          created_at?: string
          description: string
          id?: string
          name: string
          resource: string
        }
        Update: {
          action?: string
          created_at?: string
          description?: string
          id?: string
          name?: string
          resource?: string
        }
        Relationships: []
      }
      platform_metrics: {
        Row: {
          created_at: string | null
          id: string
          metric_data: Json | null
          metric_name: string
          metric_value: number
          period_end: string
          period_start: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          metric_data?: Json | null
          metric_name: string
          metric_value: number
          period_end: string
          period_start: string
        }
        Update: {
          created_at?: string | null
          id?: string
          metric_data?: Json | null
          metric_name?: string
          metric_value?: number
          period_end?: string
          period_start?: string
        }
        Relationships: []
      }
      privatai_license_devices: {
        Row: {
          app_version: string | null
          device_hash: string
          device_label: string | null
          first_activated_at: string
          id: string
          last_seen_at: string
          license_id: string
          platform: string | null
          revoked_at: string | null
        }
        Insert: {
          app_version?: string | null
          device_hash: string
          device_label?: string | null
          first_activated_at?: string
          id?: string
          last_seen_at?: string
          license_id: string
          platform?: string | null
          revoked_at?: string | null
        }
        Update: {
          app_version?: string | null
          device_hash?: string
          device_label?: string | null
          first_activated_at?: string
          id?: string
          last_seen_at?: string
          license_id?: string
          platform?: string | null
          revoked_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "privatai_license_devices_license_id_fkey"
            columns: ["license_id"]
            isOneToOne: false
            referencedRelation: "privatai_licenses"
            referencedColumns: ["id"]
          },
        ]
      }
      privatai_license_events: {
        Row: {
          created_at: string
          detail: Json
          device_hash: string | null
          event_type: string
          id: string
          license_id: string | null
        }
        Insert: {
          created_at?: string
          detail?: Json
          device_hash?: string | null
          event_type: string
          id?: string
          license_id?: string | null
        }
        Update: {
          created_at?: string
          detail?: Json
          device_hash?: string | null
          event_type?: string
          id?: string
          license_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "privatai_license_events_license_id_fkey"
            columns: ["license_id"]
            isOneToOne: false
            referencedRelation: "privatai_licenses"
            referencedColumns: ["id"]
          },
        ]
      }
      privatai_license_settings: {
        Row: {
          default_max_devices: number
          default_validity_days: number
          id: number
          online_check_hours: number
          trial_days: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          default_max_devices?: number
          default_validity_days?: number
          id?: number
          online_check_hours?: number
          trial_days?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          default_max_devices?: number
          default_validity_days?: number
          id?: number
          online_check_hours?: number
          trial_days?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      privatai_licenses: {
        Row: {
          activation_mode: string
          active: boolean
          code: string
          created_at: string
          created_by: string | null
          customer_email: string | null
          customer_name: string | null
          expires_at: string | null
          first_activated_at: string | null
          fixed_expires_at: string | null
          id: string
          last_validated_at: string | null
          max_devices: number
          notes: string | null
          updated_at: string
          validity_days: number
        }
        Insert: {
          activation_mode?: string
          active?: boolean
          code: string
          created_at?: string
          created_by?: string | null
          customer_email?: string | null
          customer_name?: string | null
          expires_at?: string | null
          first_activated_at?: string | null
          fixed_expires_at?: string | null
          id?: string
          last_validated_at?: string | null
          max_devices?: number
          notes?: string | null
          updated_at?: string
          validity_days?: number
        }
        Update: {
          activation_mode?: string
          active?: boolean
          code?: string
          created_at?: string
          created_by?: string | null
          customer_email?: string | null
          customer_name?: string | null
          expires_at?: string | null
          first_activated_at?: string | null
          fixed_expires_at?: string | null
          id?: string
          last_validated_at?: string | null
          max_devices?: number
          notes?: string | null
          updated_at?: string
          validity_days?: number
        }
        Relationships: []
      }
      privatai_trials: {
        Row: {
          app_version: string | null
          created_at: string
          device_hash: string
          device_label: string | null
          expires_at: string
          id: string
          last_seen_at: string
          platform: string | null
          started_at: string
        }
        Insert: {
          app_version?: string | null
          created_at?: string
          device_hash: string
          device_label?: string | null
          expires_at: string
          id?: string
          last_seen_at?: string
          platform?: string | null
          started_at?: string
        }
        Update: {
          app_version?: string | null
          created_at?: string
          device_hash?: string
          device_label?: string | null
          expires_at?: string
          id?: string
          last_seen_at?: string
          platform?: string | null
          started_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string | null
          characteristics: Json | null
          created_at: string | null
          currency: string | null
          description: string | null
          id: string
          images: Json | null
          is_active: boolean | null
          metadata: Json | null
          name: string
          owner_id: string
          price: number | null
          sku: string | null
          stock_quantity: number | null
          updated_at: string | null
        }
        Insert: {
          category?: string | null
          characteristics?: Json | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          images?: Json | null
          is_active?: boolean | null
          metadata?: Json | null
          name: string
          owner_id: string
          price?: number | null
          sku?: string | null
          stock_quantity?: number | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          characteristics?: Json | null
          created_at?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          images?: Json | null
          is_active?: boolean | null
          metadata?: Json | null
          name?: string
          owner_id?: string
          price?: number | null
          sku?: string | null
          stock_quantity?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          last_sign_in: string | null
          phone: string | null
          provider: string | null
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          last_sign_in?: string | null
          phone?: string | null
          provider?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          last_sign_in?: string | null
          phone?: string | null
          provider?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      prospect_databases: {
        Row: {
          created_at: string | null
          data: Json
          description: string | null
          file_name: string | null
          id: string
          is_active: boolean | null
          metadata: Json | null
          name: string
          template_type: string
          total_records: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          data?: Json
          description?: string | null
          file_name?: string | null
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          name: string
          template_type?: string
          total_records?: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          data?: Json
          description?: string | null
          file_name?: string | null
          id?: string
          is_active?: boolean | null
          metadata?: Json | null
          name?: string
          template_type?: string
          total_records?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      prospects: {
        Row: {
          company: string | null
          created_at: string | null
          custom_fields: Json | null
          database_id: string
          email: string | null
          first_name: string
          id: string
          last_contact_date: string | null
          last_name: string
          next_follow_up: string | null
          notes: string | null
          phone: string | null
          position: string | null
          score: number | null
          source: string | null
          status: string | null
          tags: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          company?: string | null
          created_at?: string | null
          custom_fields?: Json | null
          database_id: string
          email?: string | null
          first_name: string
          id?: string
          last_contact_date?: string | null
          last_name: string
          next_follow_up?: string | null
          notes?: string | null
          phone?: string | null
          position?: string | null
          score?: number | null
          source?: string | null
          status?: string | null
          tags?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          company?: string | null
          created_at?: string | null
          custom_fields?: Json | null
          database_id?: string
          email?: string | null
          first_name?: string
          id?: string
          last_contact_date?: string | null
          last_name?: string
          next_follow_up?: string | null
          notes?: string | null
          phone?: string | null
          position?: string | null
          score?: number | null
          source?: string | null
          status?: string | null
          tags?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "prospects_database_id_fkey"
            columns: ["database_id"]
            isOneToOne: false
            referencedRelation: "prospect_databases"
            referencedColumns: ["id"]
          },
        ]
      }
      qualification_campaign_sends: {
        Row: {
          campaign_id: string
          channel: string
          contact_type: string
          contact_value: string
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          sent_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          campaign_id: string
          channel: string
          contact_type: string
          contact_value: string
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          campaign_id?: string
          channel?: string
          contact_type?: string
          contact_value?: string
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          sent_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "qualification_campaign_sends_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "qualification_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      qualification_campaigns: {
        Row: {
          bot_link: string | null
          completed_at: string | null
          created_at: string
          description: string | null
          failed_count: number | null
          id: string
          message_template: string | null
          metadata: Json | null
          name: string
          qualification_type: string
          sent_count: number | null
          started_at: string | null
          status: string
          success_count: number | null
          total_prospects: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          bot_link?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          failed_count?: number | null
          id?: string
          message_template?: string | null
          metadata?: Json | null
          name: string
          qualification_type: string
          sent_count?: number | null
          started_at?: string | null
          status?: string
          success_count?: number | null
          total_prospects?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          bot_link?: string | null
          completed_at?: string | null
          created_at?: string
          description?: string | null
          failed_count?: number | null
          id?: string
          message_template?: string | null
          metadata?: Json | null
          name?: string
          qualification_type?: string
          sent_count?: number | null
          started_at?: string | null
          status?: string
          success_count?: number | null
          total_prospects?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      qualification_emails: {
        Row: {
          bot_link: string
          company_name: string | null
          contact_name: string | null
          created_at: string
          id: string
          message: string
          recipient_email: string
          sender_info: string | null
          sent_at: string
          status: string
          subject: string
          updated_at: string
        }
        Insert: {
          bot_link: string
          company_name?: string | null
          contact_name?: string | null
          created_at?: string
          id?: string
          message: string
          recipient_email: string
          sender_info?: string | null
          sent_at?: string
          status?: string
          subject: string
          updated_at?: string
        }
        Update: {
          bot_link?: string
          company_name?: string | null
          contact_name?: string | null
          created_at?: string
          id?: string
          message?: string
          recipient_email?: string
          sender_info?: string | null
          sent_at?: string
          status?: string
          subject?: string
          updated_at?: string
        }
        Relationships: []
      }
      qualification_results: {
        Row: {
          campaign_id: string
          channel: string
          company_name: string | null
          completed_at: string | null
          contact_name: string
          created_at: string
          email: string | null
          id: string
          metadata: Json | null
          phone: string | null
          prospect_id: string | null
          responses: Json | null
          score: number | null
          status: string
        }
        Insert: {
          campaign_id: string
          channel: string
          company_name?: string | null
          completed_at?: string | null
          contact_name: string
          created_at?: string
          email?: string | null
          id?: string
          metadata?: Json | null
          phone?: string | null
          prospect_id?: string | null
          responses?: Json | null
          score?: number | null
          status?: string
        }
        Update: {
          campaign_id?: string
          channel?: string
          company_name?: string | null
          completed_at?: string | null
          contact_name?: string
          created_at?: string
          email?: string | null
          id?: string
          metadata?: Json | null
          phone?: string | null
          prospect_id?: string | null
          responses?: Json | null
          score?: number | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "qualification_results_prospect_id_fkey"
            columns: ["prospect_id"]
            isOneToOne: false
            referencedRelation: "prospects"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_attempts: {
        Row: {
          answers: Json
          candidate_id: string
          certificate_code: string | null
          certificate_issued: boolean
          certificate_issued_at: string | null
          created_at: string
          duration_seconds: number | null
          holder_name: string | null
          id: string
          ip_hash: string | null
          mention: string
          module_id: string
          module_title: string
          passed: boolean
          ratio: number | null
          score: number
          total_questions: number
          user_agent: string | null
        }
        Insert: {
          answers?: Json
          candidate_id: string
          certificate_code?: string | null
          certificate_issued?: boolean
          certificate_issued_at?: string | null
          created_at?: string
          duration_seconds?: number | null
          holder_name?: string | null
          id?: string
          ip_hash?: string | null
          mention: string
          module_id: string
          module_title: string
          passed?: boolean
          ratio?: number | null
          score: number
          total_questions: number
          user_agent?: string | null
        }
        Update: {
          answers?: Json
          candidate_id?: string
          certificate_code?: string | null
          certificate_issued?: boolean
          certificate_issued_at?: string | null
          created_at?: string
          duration_seconds?: number | null
          holder_name?: string | null
          id?: string
          ip_hash?: string | null
          mention?: string
          module_id?: string
          module_title?: string
          passed?: boolean
          ratio?: number | null
          score?: number
          total_questions?: number
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "quiz_candidates"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_candidates: {
        Row: {
          created_at: string
          email: string
          full_name: string
          guest_token_expires: string
          guest_token_hash: string
          id: string
          last_activity_at: string
          organization: string | null
          phone: string | null
        }
        Insert: {
          created_at?: string
          email: string
          full_name: string
          guest_token_expires?: string
          guest_token_hash: string
          id?: string
          last_activity_at?: string
          organization?: string | null
          phone?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          guest_token_expires?: string
          guest_token_hash?: string
          id?: string
          last_activity_at?: string
          organization?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      quiz_public_rate_limit: {
        Row: {
          created_at: string
          email_hash: string
          id: string
          ip_hash: string
        }
        Insert: {
          created_at?: string
          email_hash: string
          id?: string
          ip_hash: string
        }
        Update: {
          created_at?: string
          email_hash?: string
          id?: string
          ip_hash?: string
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          created_at: string | null
          id: string
          permission_id: string
          role_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          permission_id: string
          role_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          permission_id?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "detailed_permissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          description: string
          display_name: string
          id: string
          is_system_role: boolean | null
          name: string
        }
        Insert: {
          created_at?: string
          description: string
          display_name: string
          id?: string
          is_system_role?: boolean | null
          name: string
        }
        Update: {
          created_at?: string
          description?: string
          display_name?: string
          id?: string
          is_system_role?: boolean | null
          name?: string
        }
        Relationships: []
      }
      scheduled_posts: {
        Row: {
          analytics: Json | null
          campaign_id: string
          created_at: string | null
          id: string
          media_asset_id: string | null
          media_urls: string[] | null
          owner_id: string
          platform: string
          posted_at: string | null
          result: string | null
          scheduled_at: string | null
          status: string | null
          variation_id: string | null
        }
        Insert: {
          analytics?: Json | null
          campaign_id: string
          created_at?: string | null
          id?: string
          media_asset_id?: string | null
          media_urls?: string[] | null
          owner_id: string
          platform: string
          posted_at?: string | null
          result?: string | null
          scheduled_at?: string | null
          status?: string | null
          variation_id?: string | null
        }
        Update: {
          analytics?: Json | null
          campaign_id?: string
          created_at?: string | null
          id?: string
          media_asset_id?: string | null
          media_urls?: string[] | null
          owner_id?: string
          platform?: string
          posted_at?: string | null
          result?: string | null
          scheduled_at?: string | null
          status?: string | null
          variation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_post_campaign"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "social_sharing_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_post_media"
            columns: ["media_asset_id"]
            isOneToOne: false
            referencedRelation: "media_assets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_post_variation"
            columns: ["variation_id"]
            isOneToOne: false
            referencedRelation: "content_variations"
            referencedColumns: ["id"]
          },
        ]
      }
      shortened_links: {
        Row: {
          bot_id: string
          click_count: number | null
          created_at: string | null
          id: string
          is_active: boolean | null
          original_url: string
          owner_id: string
          short_code: string
          updated_at: string | null
        }
        Insert: {
          bot_id: string
          click_count?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          original_url: string
          owner_id: string
          short_code: string
          updated_at?: string | null
        }
        Update: {
          bot_id?: string
          click_count?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          original_url?: string
          owner_id?: string
          short_code?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "shortened_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "shortened_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "shortened_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "shortened_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "shortened_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "shortened_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "shortened_links_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
        ]
      }
      social_sharing_campaigns: {
        Row: {
          ai_settings: Json | null
          audience_segments: Json | null
          automation_rules: Json | null
          bot_id: string
          brand_guidelines: Json | null
          campaign_description: string | null
          campaign_name: string
          compliance_settings: Json | null
          created_at: string | null
          custom_message: string | null
          id: string
          is_active: boolean | null
          media_library: Json | null
          owner_id: string
          performance_goals: Json | null
          preview_images: string[] | null
          scheduling_settings: Json | null
          target_platforms: Json
          tracking_parameters: Json | null
          updated_at: string | null
        }
        Insert: {
          ai_settings?: Json | null
          audience_segments?: Json | null
          automation_rules?: Json | null
          bot_id: string
          brand_guidelines?: Json | null
          campaign_description?: string | null
          campaign_name: string
          compliance_settings?: Json | null
          created_at?: string | null
          custom_message?: string | null
          id?: string
          is_active?: boolean | null
          media_library?: Json | null
          owner_id: string
          performance_goals?: Json | null
          preview_images?: string[] | null
          scheduling_settings?: Json | null
          target_platforms?: Json
          tracking_parameters?: Json | null
          updated_at?: string | null
        }
        Update: {
          ai_settings?: Json | null
          audience_segments?: Json | null
          automation_rules?: Json | null
          bot_id?: string
          brand_guidelines?: Json | null
          campaign_description?: string | null
          campaign_name?: string
          compliance_settings?: Json | null
          created_at?: string | null
          custom_message?: string | null
          id?: string
          is_active?: boolean | null
          media_library?: Json | null
          owner_id?: string
          performance_goals?: Json | null
          preview_images?: string[] | null
          scheduling_settings?: Json | null
          target_platforms?: Json
          tracking_parameters?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "social_sharing_campaigns_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "social_sharing_campaigns_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "social_sharing_campaigns_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "social_sharing_campaigns_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "social_sharing_campaigns_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "social_sharing_campaigns_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "social_sharing_campaigns_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
        ]
      }
      spatial_ref_sys: {
        Row: {
          auth_name: string | null
          auth_srid: number | null
          proj4text: string | null
          srid: number
          srtext: string | null
        }
        Insert: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid: number
          srtext?: string | null
        }
        Update: {
          auth_name?: string | null
          auth_srid?: number | null
          proj4text?: string | null
          srid?: number
          srtext?: string | null
        }
        Relationships: []
      }
      subscriber_messages: {
        Row: {
          content: string
          created_at: string | null
          id: string
          message_type: string | null
          metadata: Json | null
          priority: string | null
          read_at: string | null
          replied_at: string | null
          status: string | null
          subject: string | null
          subscriber_id: string
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string | null
          id?: string
          message_type?: string | null
          metadata?: Json | null
          priority?: string | null
          read_at?: string | null
          replied_at?: string | null
          status?: string | null
          subject?: string | null
          subscriber_id: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string | null
          id?: string
          message_type?: string | null
          metadata?: Json | null
          priority?: string | null
          read_at?: string | null
          replied_at?: string | null
          status?: string | null
          subject?: string | null
          subscriber_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriber_messages_subscriber_id_fkey"
            columns: ["subscriber_id"]
            isOneToOne: false
            referencedRelation: "subscribers"
            referencedColumns: ["id"]
          },
        ]
      }
      subscribers: {
        Row: {
          created_at: string | null
          custom_fields: Json | null
          email: string | null
          id: string
          last_activity: string | null
          name: string | null
          phone: string | null
          source: string | null
          status: string | null
          subscribed_at: string | null
          tags: Json | null
          unsubscribed_at: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          custom_fields?: Json | null
          email?: string | null
          id?: string
          last_activity?: string | null
          name?: string | null
          phone?: string | null
          source?: string | null
          status?: string | null
          subscribed_at?: string | null
          tags?: Json | null
          unsubscribed_at?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          custom_fields?: Json | null
          email?: string | null
          id?: string
          last_activity?: string | null
          name?: string | null
          phone?: string | null
          source?: string | null
          status?: string | null
          subscribed_at?: string | null
          tags?: Json | null
          unsubscribed_at?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      subscription_history: {
        Row: {
          action: string
          created_at: string | null
          created_by: string | null
          effective_date: string
          id: string
          notes: string | null
          old_plan_id: string | null
          plan_id: string | null
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string | null
          created_by?: string | null
          effective_date: string
          id?: string
          notes?: string | null
          old_plan_id?: string | null
          plan_id?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string | null
          created_by?: string | null
          effective_date?: string
          id?: string
          notes?: string | null
          old_plan_id?: string | null
          plan_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscription_history_old_plan_id_fkey"
            columns: ["old_plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscription_history_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          api_calls_limit: number | null
          billing_cycle: string
          created_at: string
          features: Json
          features_detailed: Json | null
          id: string
          is_active: boolean | null
          max_automations: number
          max_conversations: number
          max_storage_gb: number | null
          max_users: number | null
          name: string
          price: number
          support_level: string | null
        }
        Insert: {
          api_calls_limit?: number | null
          billing_cycle: string
          created_at?: string
          features?: Json
          features_detailed?: Json | null
          id?: string
          is_active?: boolean | null
          max_automations?: number
          max_conversations?: number
          max_storage_gb?: number | null
          max_users?: number | null
          name: string
          price: number
          support_level?: string | null
        }
        Update: {
          api_calls_limit?: number | null
          billing_cycle?: string
          created_at?: string
          features?: Json
          features_detailed?: Json | null
          id?: string
          is_active?: boolean | null
          max_automations?: number
          max_conversations?: number
          max_storage_gb?: number | null
          max_users?: number | null
          name?: string
          price?: number
          support_level?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          auto_renew: boolean | null
          created_at: string
          end_date: string | null
          id: string
          payment_method: Json | null
          plan_id: string
          start_date: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          auto_renew?: boolean | null
          created_at?: string
          end_date?: string | null
          id?: string
          payment_method?: Json | null
          plan_id: string
          start_date?: string
          status: string
          updated_at?: string
          user_id: string
        }
        Update: {
          auto_renew?: boolean | null
          created_at?: string
          end_date?: string | null
          id?: string
          payment_method?: Json | null
          plan_id?: string
          start_date?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      suggestion_metrics: {
        Row: {
          bot_id: string | null
          clicked_count: number | null
          conversion_rate: number | null
          created_at: string
          id: string
          last_clicked: string | null
          suggestion_id: string
          updated_at: string
        }
        Insert: {
          bot_id?: string | null
          clicked_count?: number | null
          conversion_rate?: number | null
          created_at?: string
          id?: string
          last_clicked?: string | null
          suggestion_id: string
          updated_at?: string
        }
        Update: {
          bot_id?: string | null
          clicked_count?: number | null
          conversion_rate?: number | null
          created_at?: string
          id?: string
          last_clicked?: string | null
          suggestion_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "suggestion_metrics_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "suggestion_metrics_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "suggestion_metrics_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "suggestion_metrics_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "suggestion_metrics_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suggestion_metrics_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "suggestion_metrics_suggestion_id_fkey"
            columns: ["suggestion_id"]
            isOneToOne: false
            referencedRelation: "domain_suggestions"
            referencedColumns: ["id"]
          },
        ]
      }
      support_chat_sessions: {
        Row: {
          category_detected: string | null
          confidence_score: number | null
          created_at: string
          escalated_ticket_id: string | null
          id: string
          messages: Json
          module_detected: string | null
          resolved: boolean | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          category_detected?: string | null
          confidence_score?: number | null
          created_at?: string
          escalated_ticket_id?: string | null
          id?: string
          messages?: Json
          module_detected?: string | null
          resolved?: boolean | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          category_detected?: string | null
          confidence_score?: number | null
          created_at?: string
          escalated_ticket_id?: string | null
          id?: string
          messages?: Json
          module_detected?: string | null
          resolved?: boolean | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "support_chat_sessions_escalated_ticket_id_fkey"
            columns: ["escalated_ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_knowledge_articles: {
        Row: {
          category: string | null
          content: string
          created_at: string
          created_by: string | null
          display_order: number | null
          id: string
          is_active: boolean | null
          keywords: string[] | null
          module: string | null
          source: string | null
          title: string
          updated_at: string
        }
        Insert: {
          category?: string | null
          content: string
          created_at?: string
          created_by?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          keywords?: string[] | null
          module?: string | null
          source?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          content?: string
          created_at?: string
          created_by?: string | null
          display_order?: number | null
          id?: string
          is_active?: boolean | null
          keywords?: string[] | null
          module?: string | null
          source?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      support_public_rate_limit: {
        Row: {
          created_at: string
          email_hash: string | null
          id: string
          ip_hash: string
        }
        Insert: {
          created_at?: string
          email_hash?: string | null
          id?: string
          ip_hash: string
        }
        Update: {
          created_at?: string
          email_hash?: string | null
          id?: string
          ip_hash?: string
        }
        Relationships: []
      }
      support_sla_events: {
        Row: {
          breached: boolean | null
          event_type: string
          id: string
          occurred_at: string
          threshold_minutes: number | null
          ticket_id: string
        }
        Insert: {
          breached?: boolean | null
          event_type: string
          id?: string
          occurred_at?: string
          threshold_minutes?: number | null
          ticket_id: string
        }
        Update: {
          breached?: boolean | null
          event_type?: string
          id?: string
          occurred_at?: string
          threshold_minutes?: number | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_sla_events_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_ticket_messages: {
        Row: {
          attachments: Json | null
          author_id: string
          author_role: string
          created_at: string
          id: string
          is_internal_note: boolean | null
          message: string
          ticket_id: string
        }
        Insert: {
          attachments?: Json | null
          author_id: string
          author_role?: string
          created_at?: string
          id?: string
          is_internal_note?: boolean | null
          message: string
          ticket_id: string
        }
        Update: {
          attachments?: Json | null
          author_id?: string
          author_role?: string
          created_at?: string
          id?: string
          is_internal_note?: boolean | null
          message?: string
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "support_ticket_messages_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "support_tickets"
            referencedColumns: ["id"]
          },
        ]
      }
      support_tickets: {
        Row: {
          assigned_to: string | null
          attachments: Json | null
          category: string
          chatbot_session_id: string | null
          closed_at: string | null
          created_at: string
          description: string
          guest_email: string | null
          guest_full_name: string | null
          guest_phone: string | null
          guest_token_expires: string | null
          guest_token_hash: string | null
          id: string
          is_guest_ticket: boolean | null
          module: string | null
          origin: string
          profile: string | null
          reproduction_steps: string | null
          resolution_summary: string | null
          resolved_at: string | null
          severity: string
          site: string | null
          sla_breached: boolean | null
          sla_due_at: string | null
          status: string
          ticket_number: string | null
          title: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          assigned_to?: string | null
          attachments?: Json | null
          category?: string
          chatbot_session_id?: string | null
          closed_at?: string | null
          created_at?: string
          description: string
          guest_email?: string | null
          guest_full_name?: string | null
          guest_phone?: string | null
          guest_token_expires?: string | null
          guest_token_hash?: string | null
          id?: string
          is_guest_ticket?: boolean | null
          module?: string | null
          origin?: string
          profile?: string | null
          reproduction_steps?: string | null
          resolution_summary?: string | null
          resolved_at?: string | null
          severity?: string
          site?: string | null
          sla_breached?: boolean | null
          sla_due_at?: string | null
          status?: string
          ticket_number?: string | null
          title: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          assigned_to?: string | null
          attachments?: Json | null
          category?: string
          chatbot_session_id?: string | null
          closed_at?: string | null
          created_at?: string
          description?: string
          guest_email?: string | null
          guest_full_name?: string | null
          guest_phone?: string | null
          guest_token_expires?: string | null
          guest_token_hash?: string | null
          id?: string
          is_guest_ticket?: boolean | null
          module?: string | null
          origin?: string
          profile?: string | null
          reproduction_steps?: string | null
          resolution_summary?: string | null
          resolved_at?: string | null
          severity?: string
          site?: string | null
          sla_breached?: boolean | null
          sla_due_at?: string | null
          status?: string
          ticket_number?: string | null
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      user_activities: {
        Row: {
          activity_type: string
          created_at: string | null
          description: string | null
          id: string
          ip_address: unknown
          metadata: Json | null
          user_agent: string | null
          user_id: string
        }
        Insert: {
          activity_type: string
          created_at?: string | null
          description?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          activity_type?: string
          created_at?: string | null
          description?: string | null
          id?: string
          ip_address?: unknown
          metadata?: Json | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_files: {
        Row: {
          created_at: string | null
          description: string | null
          download_count: number | null
          file_name: string
          file_path: string
          file_size: number
          folder_id: string | null
          id: string
          is_public: boolean | null
          mime_type: string
          original_name: string
          tags: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          download_count?: number | null
          file_name: string
          file_path: string
          file_size: number
          folder_id?: string | null
          id?: string
          is_public?: boolean | null
          mime_type: string
          original_name: string
          tags?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          download_count?: number | null
          file_name?: string
          file_path?: string
          file_size?: number
          folder_id?: string | null
          id?: string
          is_public?: boolean | null
          mime_type?: string
          original_name?: string
          tags?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_files_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "file_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      user_media_gallery: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          media_ids: string[] | null
          name: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          media_ids?: string[] | null
          name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          media_ids?: string[] | null
          name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_module_access: {
        Row: {
          access_level: string
          expires_at: string | null
          granted_at: string
          has_access: boolean
          id: string
          module_id: string
          user_id: string
        }
        Insert: {
          access_level: string
          expires_at?: string | null
          granted_at?: string
          has_access?: boolean
          id?: string
          module_id: string
          user_id: string
        }
        Update: {
          access_level?: string
          expires_at?: string | null
          granted_at?: string
          has_access?: boolean
          id?: string
          module_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_module_access_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "modules"
            referencedColumns: ["id"]
          },
        ]
      }
      user_permissions: {
        Row: {
          expires_at: string | null
          granted_at: string | null
          granted_by: string | null
          id: string
          permission_id: string | null
          user_id: string | null
        }
        Insert: {
          expires_at?: string | null
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          permission_id?: string | null
          user_id?: string | null
        }
        Update: {
          expires_at?: string | null
          granted_at?: string | null
          granted_by?: string | null
          id?: string
          permission_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_permissions_permission_id_fkey"
            columns: ["permission_id"]
            isOneToOne: false
            referencedRelation: "detailed_permissions"
            referencedColumns: ["id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          id: string
          preferences: Json | null
          social_links: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          id?: string
          preferences?: Json | null
          social_links?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          id?: string
          preferences?: Json | null
          social_links?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          assigned_at: string
          id: string
          role_id: string
          user_id: string
        }
        Insert: {
          assigned_at?: string
          id?: string
          role_id: string
          user_id: string
        }
        Update: {
          assigned_at?: string
          id?: string
          role_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_sessions: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          ip_address: unknown
          is_active: boolean | null
          last_activity: string | null
          session_token: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          session_token: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          ip_address?: unknown
          is_active?: boolean | null
          last_activity?: string | null
          session_token?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_settings: {
        Row: {
          created_at: string
          id: string
          language: string
          notification_preferences: Json
          timezone: string
          ui_preferences: Json
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          language?: string
          notification_preferences?: Json
          timezone?: string
          ui_preferences?: Json
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          language?: string
          notification_preferences?: Json
          timezone?: string
          ui_preferences?: Json
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      video_audio_tracks: {
        Row: {
          audio_duration: number
          audio_size_bytes: number | null
          audio_url: string
          created_at: string | null
          frame_type: string | null
          id: string
          language: string | null
          speed: number | null
          text_content: string
          user_id: string | null
          video_id: string
          voice_id: string
          voice_name: string | null
        }
        Insert: {
          audio_duration: number
          audio_size_bytes?: number | null
          audio_url: string
          created_at?: string | null
          frame_type?: string | null
          id?: string
          language?: string | null
          speed?: number | null
          text_content: string
          user_id?: string | null
          video_id: string
          voice_id: string
          voice_name?: string | null
        }
        Update: {
          audio_duration?: number
          audio_size_bytes?: number | null
          audio_url?: string
          created_at?: string | null
          frame_type?: string | null
          id?: string
          language?: string | null
          speed?: number | null
          text_content?: string
          user_id?: string | null
          video_id?: string
          voice_id?: string
          voice_name?: string | null
        }
        Relationships: []
      }
      video_descriptions: {
        Row: {
          audio_duration: number | null
          audio_url: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          script_length: string | null
          script_text: string
          video_id: string | null
          voice_id: string | null
        }
        Insert: {
          audio_duration?: number | null
          audio_url?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          script_length?: string | null
          script_text: string
          video_id?: string | null
          voice_id?: string | null
        }
        Update: {
          audio_duration?: number | null
          audio_url?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          script_length?: string | null
          script_text?: string
          video_id?: string | null
          voice_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "video_descriptions_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "generated_videos"
            referencedColumns: ["id"]
          },
        ]
      }
      video_frames: {
        Row: {
          created_at: string | null
          frame_type: string
          id: string
          image_url: string
          promotional_style: string | null
          promotional_text: string | null
          promotional_text_char_count: number | null
          promotional_text_generated_at: string | null
          promotional_text_word_count: number | null
          prompt: string
          storage_path: string
          user_id: string
          video_id: string
        }
        Insert: {
          created_at?: string | null
          frame_type: string
          id?: string
          image_url: string
          promotional_style?: string | null
          promotional_text?: string | null
          promotional_text_char_count?: number | null
          promotional_text_generated_at?: string | null
          promotional_text_word_count?: number | null
          prompt: string
          storage_path: string
          user_id: string
          video_id: string
        }
        Update: {
          created_at?: string | null
          frame_type?: string
          id?: string
          image_url?: string
          promotional_style?: string | null
          promotional_text?: string | null
          promotional_text_char_count?: number | null
          promotional_text_generated_at?: string | null
          promotional_text_word_count?: number | null
          prompt?: string
          storage_path?: string
          user_id?: string
          video_id?: string
        }
        Relationships: []
      }
      visitor_fingerprints: {
        Row: {
          browser_info: Json
          created_at: string | null
          fingerprint_hash: string
          id: string
          language: string | null
          last_seen: string | null
          platform: string | null
          screen_info: Json
          timezone: string | null
          updated_at: string | null
          user_agent: string | null
        }
        Insert: {
          browser_info?: Json
          created_at?: string | null
          fingerprint_hash: string
          id?: string
          language?: string | null
          last_seen?: string | null
          platform?: string | null
          screen_info?: Json
          timezone?: string | null
          updated_at?: string | null
          user_agent?: string | null
        }
        Update: {
          browser_info?: Json
          created_at?: string | null
          fingerprint_hash?: string
          id?: string
          language?: string | null
          last_seen?: string | null
          platform?: string | null
          screen_info?: Json
          timezone?: string | null
          updated_at?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      visitor_progressive_data: {
        Row: {
          collected_at: string | null
          collection_method: string
          confidence_score: number | null
          data_type: string
          data_value: string
          id: string
          verified: boolean | null
          visitor_session_id: string
        }
        Insert: {
          collected_at?: string | null
          collection_method: string
          confidence_score?: number | null
          data_type: string
          data_value: string
          id?: string
          verified?: boolean | null
          visitor_session_id: string
        }
        Update: {
          collected_at?: string | null
          collection_method?: string
          confidence_score?: number | null
          data_type?: string
          data_value?: string
          id?: string
          verified?: boolean | null
          visitor_session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visitor_progressive_data_visitor_session_id_fkey"
            columns: ["visitor_session_id"]
            isOneToOne: false
            referencedRelation: "anonymous_visitor_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      visitor_tracking_events: {
        Row: {
          element_class: string | null
          element_id: string | null
          event_data: Json
          event_type: string
          id: string
          page_url: string | null
          timestamp: string | null
          visitor_session_id: string
        }
        Insert: {
          element_class?: string | null
          element_id?: string | null
          event_data?: Json
          event_type: string
          id?: string
          page_url?: string | null
          timestamp?: string | null
          visitor_session_id: string
        }
        Update: {
          element_class?: string | null
          element_id?: string | null
          event_data?: Json
          event_type?: string
          id?: string
          page_url?: string | null
          timestamp?: string | null
          visitor_session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visitor_tracking_events_visitor_session_id_fkey"
            columns: ["visitor_session_id"]
            isOneToOne: false
            referencedRelation: "anonymous_visitor_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      visual_creations: {
        Row: {
          created_at: string | null
          format: string | null
          id: string
          image_url: string | null
          metadata: Json | null
          prompt: string
          storage_path: string | null
          style: string | null
          thumbnail_url: string | null
          title: string | null
          type: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          format?: string | null
          id?: string
          image_url?: string | null
          metadata?: Json | null
          prompt: string
          storage_path?: string | null
          style?: string | null
          thumbnail_url?: string | null
          title?: string | null
          type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          format?: string | null
          id?: string
          image_url?: string | null
          metadata?: Json | null
          prompt?: string
          storage_path?: string | null
          style?: string | null
          thumbnail_url?: string | null
          title?: string | null
          type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      wa_campaign_events: {
        Row: {
          campaign_id: string
          created_at: string
          id: string
          level: string
          message: string
          payload: Json | null
          user_id: string
        }
        Insert: {
          campaign_id: string
          created_at?: string
          id?: string
          level?: string
          message: string
          payload?: Json | null
          user_id: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          id?: string
          level?: string
          message?: string
          payload?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wa_campaign_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "wa_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_campaign_messages: {
        Row: {
          body: string
          campaign_id: string
          created_at: string
          id: string
          media_url: string | null
          variant_index: number
        }
        Insert: {
          body: string
          campaign_id: string
          created_at?: string
          id?: string
          media_url?: string | null
          variant_index?: number
        }
        Update: {
          body?: string
          campaign_id?: string
          created_at?: string
          id?: string
          media_url?: string | null
          variant_index?: number
        }
        Relationships: [
          {
            foreignKeyName: "wa_campaign_messages_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "wa_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_campaigns: {
        Row: {
          active_hours_end: string
          active_hours_start: string
          ai_prompt: string | null
          ai_variation: boolean
          body: string
          created_at: string
          extra_contact_ids: string[]
          id: string
          list_ids: string[]
          max_delay_s: number
          media_mime: string | null
          media_url: string | null
          min_delay_s: number
          name: string
          scheduled_at: string | null
          session_id: string | null
          stats: Json
          status: string
          throttle_per_hour: number
          timezone: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active_hours_end?: string
          active_hours_start?: string
          ai_prompt?: string | null
          ai_variation?: boolean
          body?: string
          created_at?: string
          extra_contact_ids?: string[]
          id?: string
          list_ids?: string[]
          max_delay_s?: number
          media_mime?: string | null
          media_url?: string | null
          min_delay_s?: number
          name: string
          scheduled_at?: string | null
          session_id?: string | null
          stats?: Json
          status?: string
          throttle_per_hour?: number
          timezone?: string
          type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active_hours_end?: string
          active_hours_start?: string
          ai_prompt?: string | null
          ai_variation?: boolean
          body?: string
          created_at?: string
          extra_contact_ids?: string[]
          id?: string
          list_ids?: string[]
          max_delay_s?: number
          media_mime?: string | null
          media_url?: string | null
          min_delay_s?: number
          name?: string
          scheduled_at?: string | null
          session_id?: string | null
          stats?: Json
          status?: string
          throttle_per_hour?: number
          timezone?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wa_contact_list_members: {
        Row: {
          added_at: string
          contact_id: string
          list_id: string
        }
        Insert: {
          added_at?: string
          contact_id: string
          list_id: string
        }
        Update: {
          added_at?: string
          contact_id?: string
          list_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "wa_contact_list_members_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "wa_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wa_contact_list_members_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "wa_contact_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      wa_contact_lists: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      wa_contacts: {
        Row: {
          archived: boolean
          created_at: string
          display_name: string | null
          id: string
          is_whatsapp: boolean | null
          last_validated_at: string | null
          notes: string | null
          opt_out: boolean
          phone_10: string | null
          phone_8: string | null
          phone_e164: string
          source: string
          tags: string[]
          updated_at: string
          user_id: string
          whatsapp_marketing_opt_in: boolean
          whatsapp_marketing_opt_in_at: string | null
        }
        Insert: {
          archived?: boolean
          created_at?: string
          display_name?: string | null
          id?: string
          is_whatsapp?: boolean | null
          last_validated_at?: string | null
          notes?: string | null
          opt_out?: boolean
          phone_10?: string | null
          phone_8?: string | null
          phone_e164: string
          source?: string
          tags?: string[]
          updated_at?: string
          user_id: string
          whatsapp_marketing_opt_in?: boolean
          whatsapp_marketing_opt_in_at?: string | null
        }
        Update: {
          archived?: boolean
          created_at?: string
          display_name?: string | null
          id?: string
          is_whatsapp?: boolean | null
          last_validated_at?: string | null
          notes?: string | null
          opt_out?: boolean
          phone_10?: string | null
          phone_8?: string | null
          phone_e164?: string
          source?: string
          tags?: string[]
          updated_at?: string
          user_id?: string
          whatsapp_marketing_opt_in?: boolean
          whatsapp_marketing_opt_in_at?: string | null
        }
        Relationships: []
      }
      wa_rate_buckets: {
        Row: {
          count: number
          session_id: string
          window_start: string
        }
        Insert: {
          count?: number
          session_id: string
          window_start: string
        }
        Update: {
          count?: number
          session_id?: string
          window_start?: string
        }
        Relationships: []
      }
      wa_send_jobs: {
        Row: {
          attempt: number
          campaign_id: string
          contact_id: string | null
          created_at: string
          delivered_at: string | null
          id: string
          last_error: string | null
          read_at: string | null
          rendered_body: string | null
          replied_at: string | null
          scheduled_at: string
          sent_at: string | null
          status: string
          to_phone: string
          updated_at: string
          user_id: string
          waha_message_id: string | null
        }
        Insert: {
          attempt?: number
          campaign_id: string
          contact_id?: string | null
          created_at?: string
          delivered_at?: string | null
          id?: string
          last_error?: string | null
          read_at?: string | null
          rendered_body?: string | null
          replied_at?: string | null
          scheduled_at?: string
          sent_at?: string | null
          status?: string
          to_phone: string
          updated_at?: string
          user_id: string
          waha_message_id?: string | null
        }
        Update: {
          attempt?: number
          campaign_id?: string
          contact_id?: string | null
          created_at?: string
          delivered_at?: string | null
          id?: string
          last_error?: string | null
          read_at?: string | null
          rendered_body?: string | null
          replied_at?: string | null
          scheduled_at?: string
          sent_at?: string | null
          status?: string
          to_phone?: string
          updated_at?: string
          user_id?: string
          waha_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wa_send_jobs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "wa_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wa_send_jobs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "wa_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      waha_message_logs: {
        Row: {
          created_at: string
          id: string
          message_content: string
          message_type: string | null
          sent_at: string
          session_name: string
          status: string | null
          to_number: string
          user_id: string | null
          waha_response: Json | null
        }
        Insert: {
          created_at?: string
          id?: string
          message_content: string
          message_type?: string | null
          sent_at?: string
          session_name: string
          status?: string | null
          to_number: string
          user_id?: string | null
          waha_response?: Json | null
        }
        Update: {
          created_at?: string
          id?: string
          message_content?: string
          message_type?: string | null
          sent_at?: string
          session_name?: string
          status?: string | null
          to_number?: string
          user_id?: string | null
          waha_response?: Json | null
        }
        Relationships: []
      }
      waha_sessions_data: {
        Row: {
          account_info: Json | null
          created_at: string
          id: string
          last_activity: string | null
          metadata: Json | null
          phone_number: string | null
          server_name: string | null
          session_name: string
          status: string | null
          updated_at: string
        }
        Insert: {
          account_info?: Json | null
          created_at?: string
          id?: string
          last_activity?: string | null
          metadata?: Json | null
          phone_number?: string | null
          server_name?: string | null
          session_name: string
          status?: string | null
          updated_at?: string
        }
        Update: {
          account_info?: Json | null
          created_at?: string
          id?: string
          last_activity?: string | null
          metadata?: Json | null
          phone_number?: string | null
          server_name?: string | null
          session_name?: string
          status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      waouh_admin_control_audit: {
        Row: {
          action: string
          actor_id: string | null
          after_state: Json | null
          before_state: Json | null
          created_at: string
          id: string
          module_key: string
        }
        Insert: {
          action?: string
          actor_id?: string | null
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          id?: string
          module_key: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          id?: string
          module_key?: string
        }
        Relationships: []
      }
      waouh_admin_module_controls: {
        Row: {
          automation_enabled: boolean
          created_at: string
          description: string | null
          enabled: boolean
          label: string
          maintenance_message: string | null
          metadata: Json
          module_key: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          automation_enabled?: boolean
          created_at?: string
          description?: string | null
          enabled?: boolean
          label: string
          maintenance_message?: string | null
          metadata?: Json
          module_key: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          automation_enabled?: boolean
          created_at?: string
          description?: string | null
          enabled?: boolean
          label?: string
          maintenance_message?: string | null
          metadata?: Json
          module_key?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      waouh_agent_approvals: {
        Row: {
          action_summary: string
          action_type: string
          context: Json
          created_at: string
          decided_at: string | null
          decision_note: string | null
          expires_at: string
          id: string
          mission_id: string | null
          owner_id: string
          status: string
          step_id: string | null
          updated_at: string
        }
        Insert: {
          action_summary: string
          action_type: string
          context?: Json
          created_at?: string
          decided_at?: string | null
          decision_note?: string | null
          expires_at?: string
          id?: string
          mission_id?: string | null
          owner_id: string
          status?: string
          step_id?: string | null
          updated_at?: string
        }
        Update: {
          action_summary?: string
          action_type?: string
          context?: Json
          created_at?: string
          decided_at?: string | null
          decision_note?: string | null
          expires_at?: string
          id?: string
          mission_id?: string | null
          owner_id?: string
          status?: string
          step_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_agent_approvals_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_agent_approvals_step_id_fkey"
            columns: ["step_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_steps"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_agent_audit_log: {
        Row: {
          actor_id: string | null
          actor_type: string
          correlation_id: string
          created_at: string
          details: Json
          entity_id: string | null
          entity_type: string
          event_type: string
          id: string
          mission_id: string | null
          owner_id: string
        }
        Insert: {
          actor_id?: string | null
          actor_type?: string
          correlation_id?: string
          created_at?: string
          details?: Json
          entity_id?: string | null
          entity_type: string
          event_type: string
          id?: string
          mission_id?: string | null
          owner_id: string
        }
        Update: {
          actor_id?: string | null
          actor_type?: string
          correlation_id?: string
          created_at?: string
          details?: Json
          entity_id?: string | null
          entity_type?: string
          event_type?: string
          id?: string
          mission_id?: string | null
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_agent_audit_log_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_agent_intents: {
        Row: {
          confidence: number
          created_at: string
          id: string
          intent_type: string
          mission_id: string
          normalized_query: string
          owner_id: string
          slots: Json
          source_message_id: string | null
          version: number
        }
        Insert: {
          confidence?: number
          created_at?: string
          id?: string
          intent_type: string
          mission_id: string
          normalized_query: string
          owner_id: string
          slots?: Json
          source_message_id?: string | null
          version?: number
        }
        Update: {
          confidence?: number
          created_at?: string
          id?: string
          intent_type?: string
          mission_id?: string
          normalized_query?: string
          owner_id?: string
          slots?: Json
          source_message_id?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "waouh_agent_intents_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_agent_missions: {
        Row: {
          channel: string
          completed_at: string | null
          constraints: Json
          created_at: string
          current_plan_id: string | null
          dossier_id: string | null
          goal: string
          id: string
          last_error: string | null
          locale: string
          next_run_at: string | null
          owner_id: string
          preferences: Json
          status: string
          updated_at: string
        }
        Insert: {
          channel?: string
          completed_at?: string | null
          constraints?: Json
          created_at?: string
          current_plan_id?: string | null
          dossier_id?: string | null
          goal: string
          id?: string
          last_error?: string | null
          locale?: string
          next_run_at?: string | null
          owner_id: string
          preferences?: Json
          status?: string
          updated_at?: string
        }
        Update: {
          channel?: string
          completed_at?: string | null
          constraints?: Json
          created_at?: string
          current_plan_id?: string | null
          dossier_id?: string | null
          goal?: string
          id?: string
          last_error?: string | null
          locale?: string
          next_run_at?: string | null
          owner_id?: string
          preferences?: Json
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_agent_missions_current_plan_fk"
            columns: ["current_plan_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_agent_missions_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "waouh_mission_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_agent_outbox: {
        Row: {
          aggregate_id: string
          aggregate_type: string
          attempt_count: number
          created_at: string
          dedupe_key: string
          delivered_at: string | null
          event_type: string
          id: string
          last_error: string | null
          locked_at: string | null
          locked_by: string | null
          mission_id: string | null
          next_attempt_at: string
          owner_id: string
          payload: Json
          status: string
          updated_at: string
        }
        Insert: {
          aggregate_id: string
          aggregate_type: string
          attempt_count?: number
          created_at?: string
          dedupe_key: string
          delivered_at?: string | null
          event_type: string
          id?: string
          last_error?: string | null
          locked_at?: string | null
          locked_by?: string | null
          mission_id?: string | null
          next_attempt_at?: string
          owner_id: string
          payload?: Json
          status?: string
          updated_at?: string
        }
        Update: {
          aggregate_id?: string
          aggregate_type?: string
          attempt_count?: number
          created_at?: string
          dedupe_key?: string
          delivered_at?: string | null
          event_type?: string
          id?: string
          last_error?: string | null
          locked_at?: string | null
          locked_by?: string | null
          mission_id?: string | null
          next_attempt_at?: string
          owner_id?: string
          payload?: Json
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_agent_outbox_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_agent_plans: {
        Row: {
          activated_at: string | null
          completed_at: string | null
          created_at: string
          id: string
          mission_id: string
          owner_id: string
          rationale: string | null
          status: string
          updated_at: string
          version: number
        }
        Insert: {
          activated_at?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          mission_id: string
          owner_id: string
          rationale?: string | null
          status?: string
          updated_at?: string
          version: number
        }
        Update: {
          activated_at?: string | null
          completed_at?: string | null
          created_at?: string
          id?: string
          mission_id?: string
          owner_id?: string
          rationale?: string | null
          status?: string
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "waouh_agent_plans_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_agent_steps: {
        Row: {
          attempt_count: number
          completed_at: string | null
          created_at: string
          id: string
          idempotency_key: string | null
          input: Json
          last_error: string | null
          max_attempts: number
          mission_id: string
          output: Json
          owner_id: string
          plan_id: string
          requires_approval: boolean
          sequence_no: number
          started_at: string | null
          status: string
          tool_name: string
          updated_at: string
        }
        Insert: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          id?: string
          idempotency_key?: string | null
          input?: Json
          last_error?: string | null
          max_attempts?: number
          mission_id: string
          output?: Json
          owner_id: string
          plan_id: string
          requires_approval?: boolean
          sequence_no: number
          started_at?: string | null
          status?: string
          tool_name: string
          updated_at?: string
        }
        Update: {
          attempt_count?: number
          completed_at?: string | null
          created_at?: string
          id?: string
          idempotency_key?: string | null
          input?: Json
          last_error?: string | null
          max_attempts?: number
          mission_id?: string
          output?: Json
          owner_id?: string
          plan_id?: string
          requires_approval?: boolean
          sequence_no?: number
          started_at?: string | null
          status?: string
          tool_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_agent_steps_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_agent_steps_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_ai_agent_chunks: {
        Row: {
          agent_id: string
          content: string
          created_at: string
          embedding: string | null
          id: string
          metadata: Json | null
          source_type: string
          user_id: string
        }
        Insert: {
          agent_id: string
          content: string
          created_at?: string
          embedding?: string | null
          id?: string
          metadata?: Json | null
          source_type: string
          user_id: string
        }
        Update: {
          agent_id?: string
          content?: string
          created_at?: string
          embedding?: string | null
          id?: string
          metadata?: Json | null
          source_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_ai_agent_chunks_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "waouh_ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_ai_agent_conversations: {
        Row: {
          agent_id: string
          created_at: string
          handoff_reason: string | null
          human_takeover: boolean
          id: string
          last_activity: string
          messages: Json
          needs_handoff: boolean
          operator_messages: Json
          updated_at: string
          user_id: string
          wa_contact_name: string | null
          wa_contact_phone: string
        }
        Insert: {
          agent_id: string
          created_at?: string
          handoff_reason?: string | null
          human_takeover?: boolean
          id?: string
          last_activity?: string
          messages?: Json
          needs_handoff?: boolean
          operator_messages?: Json
          updated_at?: string
          user_id: string
          wa_contact_name?: string | null
          wa_contact_phone: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          handoff_reason?: string | null
          human_takeover?: boolean
          id?: string
          last_activity?: string
          messages?: Json
          needs_handoff?: boolean
          operator_messages?: Json
          updated_at?: string
          user_id?: string
          wa_contact_name?: string | null
          wa_contact_phone?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_ai_agent_conversations_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "waouh_ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_ai_agent_partner_products: {
        Row: {
          agent_id: string
          created_at: string
          product_id: string
          user_id: string
        }
        Insert: {
          agent_id: string
          created_at?: string
          product_id: string
          user_id: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          product_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_ai_agent_partner_products_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "waouh_ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_ai_agent_partner_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_products"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_ai_agent_products: {
        Row: {
          active: boolean
          agent_id: string
          created_at: string
          description: string | null
          id: string
          name: string
          photo_url: string | null
          position: number
          price_fcfa: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          agent_id: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          photo_url?: string | null
          position?: number
          price_fcfa?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          agent_id?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          photo_url?: string | null
          position?: number
          price_fcfa?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_ai_agent_products_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "waouh_ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_ai_agents: {
        Row: {
          agent_type: string
          capabilities: Json
          created_at: string
          google_sheet_url: string | null
          id: string
          knowledge_sources: Json
          name: string
          paused_contacts: Json
          persona: Json
          sector: string
          stats: Json
          status: string
          system_prompt: string | null
          template_id: string | null
          updated_at: string
          user_id: string
          waha_session_id: string | null
          waha_session_name: string | null
          website_url: string | null
        }
        Insert: {
          agent_type?: string
          capabilities?: Json
          created_at?: string
          google_sheet_url?: string | null
          id?: string
          knowledge_sources?: Json
          name: string
          paused_contacts?: Json
          persona?: Json
          sector?: string
          stats?: Json
          status?: string
          system_prompt?: string | null
          template_id?: string | null
          updated_at?: string
          user_id: string
          waha_session_id?: string | null
          waha_session_name?: string | null
          website_url?: string | null
        }
        Update: {
          agent_type?: string
          capabilities?: Json
          created_at?: string
          google_sheet_url?: string | null
          id?: string
          knowledge_sources?: Json
          name?: string
          paused_contacts?: Json
          persona?: Json
          sector?: string
          stats?: Json
          status?: string
          system_prompt?: string | null
          template_id?: string | null
          updated_at?: string
          user_id?: string
          waha_session_id?: string | null
          waha_session_name?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      waouh_alert_config: {
        Row: {
          cooldown_minutes: number
          enabled: boolean
          id: string
          last_alert_sent_at: string | null
          threshold_422: number
          threshold_429: number
          threshold_5xx: number
          threshold_global_pct: number
          updated_at: string
          updated_by: string | null
          webhook_secret: string | null
          webhook_url: string | null
          window_minutes: number
        }
        Insert: {
          cooldown_minutes?: number
          enabled?: boolean
          id?: string
          last_alert_sent_at?: string | null
          threshold_422?: number
          threshold_429?: number
          threshold_5xx?: number
          threshold_global_pct?: number
          updated_at?: string
          updated_by?: string | null
          webhook_secret?: string | null
          webhook_url?: string | null
          window_minutes?: number
        }
        Update: {
          cooldown_minutes?: number
          enabled?: boolean
          id?: string
          last_alert_sent_at?: string | null
          threshold_422?: number
          threshold_429?: number
          threshold_5xx?: number
          threshold_global_pct?: number
          updated_at?: string
          updated_by?: string | null
          webhook_secret?: string | null
          webhook_url?: string | null
          window_minutes?: number
        }
        Relationships: []
      }
      waouh_alert_history: {
        Row: {
          count: number | null
          created_at: string
          delivered: boolean
          error: string | null
          id: string
          payload: Json | null
          rule: string
          severity: string
        }
        Insert: {
          count?: number | null
          created_at?: string
          delivered?: boolean
          error?: string | null
          id?: string
          payload?: Json | null
          rule: string
          severity: string
        }
        Update: {
          count?: number | null
          created_at?: string
          delivered?: boolean
          error?: string | null
          id?: string
          payload?: Json | null
          rule?: string
          severity?: string
        }
        Relationships: []
      }
      waouh_articles: {
        Row: {
          address_description: string | null
          ai_attributes: Json
          ai_canonical_key: string | null
          ai_quality_score: number | null
          ai_visual_fingerprint: Json
          barcode_type: string | null
          brand: string | null
          category: string
          city: string | null
          condition: string
          contact_whatsapp: string | null
          created_at: string
          currency: string
          description: string | null
          expires_at: string
          gtin: string | null
          id: string
          interests_count: number
          last_verified_at: string | null
          location: unknown
          market_price_max: number | null
          market_price_min: number | null
          model: string | null
          origin: string
          origin_signal_id: string | null
          partner_id: string | null
          photos: string[]
          price: number
          radius_km: number
          seller_id: string
          source_channel: string | null
          status: string
          title: string
          updated_at: string
          views_count: number
        }
        Insert: {
          address_description?: string | null
          ai_attributes?: Json
          ai_canonical_key?: string | null
          ai_quality_score?: number | null
          ai_visual_fingerprint?: Json
          barcode_type?: string | null
          brand?: string | null
          category: string
          city?: string | null
          condition?: string
          contact_whatsapp?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          expires_at?: string
          gtin?: string | null
          id?: string
          interests_count?: number
          last_verified_at?: string | null
          location?: unknown
          market_price_max?: number | null
          market_price_min?: number | null
          model?: string | null
          origin?: string
          origin_signal_id?: string | null
          partner_id?: string | null
          photos?: string[]
          price: number
          radius_km?: number
          seller_id: string
          source_channel?: string | null
          status?: string
          title: string
          updated_at?: string
          views_count?: number
        }
        Update: {
          address_description?: string | null
          ai_attributes?: Json
          ai_canonical_key?: string | null
          ai_quality_score?: number | null
          ai_visual_fingerprint?: Json
          barcode_type?: string | null
          brand?: string | null
          category?: string
          city?: string | null
          condition?: string
          contact_whatsapp?: string | null
          created_at?: string
          currency?: string
          description?: string | null
          expires_at?: string
          gtin?: string | null
          id?: string
          interests_count?: number
          last_verified_at?: string | null
          location?: unknown
          market_price_max?: number | null
          market_price_min?: number | null
          model?: string | null
          origin?: string
          origin_signal_id?: string | null
          partner_id?: string | null
          photos?: string[]
          price?: number
          radius_km?: number
          seller_id?: string
          source_channel?: string | null
          status?: string
          title?: string
          updated_at?: string
          views_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "waouh_articles_origin_signal_fk"
            columns: ["origin_signal_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_signals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_articles_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_articles_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_articles_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_attendance_employees: {
        Row: {
          active: boolean
          created_at: string
          employee_code: string | null
          full_name: string
          id: string
          msisdn: string
          msisdn_last4: string | null
          site_id: string
          user_id: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          employee_code?: string | null
          full_name: string
          id?: string
          msisdn: string
          msisdn_last4?: string | null
          site_id: string
          user_id: string
        }
        Update: {
          active?: boolean
          created_at?: string
          employee_code?: string | null
          full_name?: string
          id?: string
          msisdn?: string
          msisdn_last4?: string | null
          site_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_attendance_employees_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_attendance_sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_attendance_employees_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_attendance_sites_public"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_attendance_events: {
        Row: {
          action: string
          created_at: string
          distance_m: number | null
          employee_id: string
          id: string
          lat: number | null
          lng: number | null
          notification_sent: boolean | null
          site_id: string
        }
        Insert: {
          action: string
          created_at?: string
          distance_m?: number | null
          employee_id: string
          id?: string
          lat?: number | null
          lng?: number | null
          notification_sent?: boolean | null
          site_id: string
        }
        Update: {
          action?: string
          created_at?: string
          distance_m?: number | null
          employee_id?: string
          id?: string
          lat?: number | null
          lng?: number | null
          notification_sent?: boolean | null
          site_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_attendance_events_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "waouh_attendance_employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_attendance_events_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "waouh_attendance_employees_public"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_attendance_events_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_attendance_sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_attendance_events_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_attendance_sites_public"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_attendance_sites: {
        Row: {
          active: boolean
          address: string | null
          created_at: string
          employer_msisdn: string
          id: string
          lat: number
          lng: number
          name: string
          qr_token: string
          radius_m: number
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          address?: string | null
          created_at?: string
          employer_msisdn: string
          id?: string
          lat: number
          lng: number
          name: string
          qr_token?: string
          radius_m?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          address?: string | null
          created_at?: string
          employer_msisdn?: string
          id?: string
          lat?: number
          lng?: number
          name?: string
          qr_token?: string
          radius_m?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      waouh_avatar_contact_limits: {
        Row: {
          endpoint: string
          journey_id: string
          owner_id: string
          reserved_at: string
        }
        Insert: {
          endpoint: string
          journey_id: string
          owner_id: string
          reserved_at?: string
        }
        Update: {
          endpoint?: string
          journey_id?: string
          owner_id?: string
          reserved_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_avatar_contact_limits_journey_id_fkey"
            columns: ["journey_id"]
            isOneToOne: false
            referencedRelation: "waouh_opportunity_journeys"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_avatar_mandates: {
        Row: {
          allow_blind_message: boolean
          allow_email: boolean
          allow_public_business: boolean
          allow_sms_rcs: boolean
          allow_waouh: boolean
          allow_whatsapp: boolean
          autonomy_mode: string
          budget_max: number | null
          city: string | null
          contacted_count: number
          created_at: string
          dossier_id: string | null
          expires_at: string
          goal: string
          id: string
          last_run_at: string | null
          max_contacts: number
          max_followups: number
          metadata: Json
          min_actionability_score: number
          min_match_score: number
          mode: string
          next_run_at: string | null
          normalized_query: string | null
          owner_id: string
          qualified_count: number
          replied_count: number
          require_approval_for_c1: boolean
          status: string
          updated_at: string
        }
        Insert: {
          allow_blind_message?: boolean
          allow_email?: boolean
          allow_public_business?: boolean
          allow_sms_rcs?: boolean
          allow_waouh?: boolean
          allow_whatsapp?: boolean
          autonomy_mode?: string
          budget_max?: number | null
          city?: string | null
          contacted_count?: number
          created_at?: string
          dossier_id?: string | null
          expires_at?: string
          goal: string
          id?: string
          last_run_at?: string | null
          max_contacts?: number
          max_followups?: number
          metadata?: Json
          min_actionability_score?: number
          min_match_score?: number
          mode: string
          next_run_at?: string | null
          normalized_query?: string | null
          owner_id: string
          qualified_count?: number
          replied_count?: number
          require_approval_for_c1?: boolean
          status?: string
          updated_at?: string
        }
        Update: {
          allow_blind_message?: boolean
          allow_email?: boolean
          allow_public_business?: boolean
          allow_sms_rcs?: boolean
          allow_waouh?: boolean
          allow_whatsapp?: boolean
          autonomy_mode?: string
          budget_max?: number | null
          city?: string | null
          contacted_count?: number
          created_at?: string
          dossier_id?: string | null
          expires_at?: string
          goal?: string
          id?: string
          last_run_at?: string | null
          max_contacts?: number
          max_followups?: number
          metadata?: Json
          min_actionability_score?: number
          min_match_score?: number
          mode?: string
          next_run_at?: string | null
          normalized_query?: string | null
          owner_id?: string
          qualified_count?: number
          replied_count?: number
          require_approval_for_c1?: boolean
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_avatar_mandates_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "waouh_mission_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_avatar_prefs: {
        Row: {
          auth_user_id: string
          autonomy_settings: Json | null
          cadence: string
          created_at: string
          last_briefing_at: string | null
          last_digest: string | null
          notify_digest: boolean
          notify_events: boolean
          quiet_end: number
          quiet_start: number
          updated_at: string
          welcome: boolean
        }
        Insert: {
          auth_user_id: string
          autonomy_settings?: Json | null
          cadence?: string
          created_at?: string
          last_briefing_at?: string | null
          last_digest?: string | null
          notify_digest?: boolean
          notify_events?: boolean
          quiet_end?: number
          quiet_start?: number
          updated_at?: string
          welcome?: boolean
        }
        Update: {
          auth_user_id?: string
          autonomy_settings?: Json | null
          cadence?: string
          created_at?: string
          last_briefing_at?: string | null
          last_digest?: string | null
          notify_digest?: boolean
          notify_events?: boolean
          quiet_end?: number
          quiet_start?: number
          updated_at?: string
          welcome?: boolean
        }
        Relationships: []
      }
      waouh_avatar_worker_leases: {
        Row: {
          expires_at: string
          name: string
          token: string
        }
        Insert: {
          expires_at: string
          name: string
          token: string
        }
        Update: {
          expires_at?: string
          name?: string
          token?: string
        }
        Relationships: []
      }
      waouh_bi_datasources: {
        Row: {
          created_at: string
          id: string
          last_ingested_at: string | null
          name: string
          profile: Json
          row_count: number | null
          sample_rows: Json | null
          schema: Json | null
          smart_mapping: Json
          source_type: string
          source_url: string | null
          storage_path: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          last_ingested_at?: string | null
          name: string
          profile?: Json
          row_count?: number | null
          sample_rows?: Json | null
          schema?: Json | null
          smart_mapping?: Json
          source_type?: string
          source_url?: string | null
          storage_path?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_ingested_at?: string | null
          name?: string
          profile?: Json
          row_count?: number | null
          sample_rows?: Json | null
          schema?: Json | null
          smart_mapping?: Json
          source_type?: string
          source_url?: string | null
          storage_path?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      waouh_bi_queries: {
        Row: {
          answer: string | null
          chart_spec: Json
          created_at: string
          datasource_id: string
          id: string
          insights: Json
          question: string
          result: Json | null
          source_id: string | null
          spec: Json | null
          summary: string | null
          table_rows: Json
          user_id: string
        }
        Insert: {
          answer?: string | null
          chart_spec?: Json
          created_at?: string
          datasource_id: string
          id?: string
          insights?: Json
          question: string
          result?: Json | null
          source_id?: string | null
          spec?: Json | null
          summary?: string | null
          table_rows?: Json
          user_id: string
        }
        Update: {
          answer?: string | null
          chart_spec?: Json
          created_at?: string
          datasource_id?: string
          id?: string
          insights?: Json
          question?: string
          result?: Json | null
          source_id?: string | null
          spec?: Json | null
          summary?: string | null
          table_rows?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_bi_queries_datasource_id_fkey"
            columns: ["datasource_id"]
            isOneToOne: false
            referencedRelation: "waouh_bi_datasources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_bi_queries_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "waouh_bi_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_bi_rows: {
        Row: {
          created_at: string
          datasource_id: string
          id: string
          normalized_row: Json
          row_data: Json
          row_index: number
          user_id: string
        }
        Insert: {
          created_at?: string
          datasource_id: string
          id?: string
          normalized_row?: Json
          row_data?: Json
          row_index: number
          user_id: string
        }
        Update: {
          created_at?: string
          datasource_id?: string
          id?: string
          normalized_row?: Json
          row_data?: Json
          row_index?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_bi_rows_datasource_id_fkey"
            columns: ["datasource_id"]
            isOneToOne: false
            referencedRelation: "waouh_bi_datasources"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_bi_source_rows: {
        Row: {
          created_at: string
          id: string
          row_data: Json
          row_number: number
          source_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          row_data?: Json
          row_number: number
          source_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          row_data?: Json
          row_number?: number
          source_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_bi_source_rows_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "waouh_bi_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_bi_sources: {
        Row: {
          column_count: number
          columns: Json
          created_at: string
          id: string
          last_error: string | null
          metadata: Json
          name: string
          row_count: number
          source_type: string
          source_url: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          column_count?: number
          columns?: Json
          created_at?: string
          id?: string
          last_error?: string | null
          metadata?: Json
          name: string
          row_count?: number
          source_type: string
          source_url?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          column_count?: number
          columns?: Json
          created_at?: string
          id?: string
          last_error?: string | null
          metadata?: Json
          name?: string
          row_count?: number
          source_type?: string
          source_url?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      waouh_business_evidence: {
        Row: {
          application_outcome: string | null
          application_outcome_at: string | null
          application_outcome_note: string | null
          application_prepared_at: string | null
          application_submitted_at: string | null
          component_id: string
          issue: string | null
          issue_at: string | null
          owner_rating: number | null
          payment_received_at: string | null
          payment_reported_at: string | null
          provider_rating: number | null
          receipt_at: string | null
          receipt_handover_at: string | null
          receipt_handover_note: string | null
          receipt_handover_photo_url: string | null
          receipt_note: string | null
          receipt_photo_url: string | null
          version: number
        }
        Insert: {
          application_outcome?: string | null
          application_outcome_at?: string | null
          application_outcome_note?: string | null
          application_prepared_at?: string | null
          application_submitted_at?: string | null
          component_id: string
          issue?: string | null
          issue_at?: string | null
          owner_rating?: number | null
          payment_received_at?: string | null
          payment_reported_at?: string | null
          provider_rating?: number | null
          receipt_at?: string | null
          receipt_handover_at?: string | null
          receipt_handover_note?: string | null
          receipt_handover_photo_url?: string | null
          receipt_note?: string | null
          receipt_photo_url?: string | null
          version: number
        }
        Update: {
          application_outcome?: string | null
          application_outcome_at?: string | null
          application_outcome_note?: string | null
          application_prepared_at?: string | null
          application_submitted_at?: string | null
          component_id?: string
          issue?: string | null
          issue_at?: string | null
          owner_rating?: number | null
          payment_received_at?: string | null
          payment_reported_at?: string | null
          provider_rating?: number | null
          receipt_at?: string | null
          receipt_handover_at?: string | null
          receipt_handover_note?: string | null
          receipt_handover_photo_url?: string | null
          receipt_note?: string | null
          receipt_photo_url?: string | null
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "waouh_business_evidence_component_id_fkey"
            columns: ["component_id"]
            isOneToOne: false
            referencedRelation: "waouh_convergence_components"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_business_messages: {
        Row: {
          actor_id: string
          author_kind: string
          component_id: string
          created_at: string
          id: string
          request_id: string
          text: string
        }
        Insert: {
          actor_id: string
          author_kind?: string
          component_id: string
          created_at?: string
          id?: string
          request_id: string
          text: string
        }
        Update: {
          actor_id?: string
          author_kind?: string
          component_id?: string
          created_at?: string
          id?: string
          request_id?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_business_messages_component_id_fkey"
            columns: ["component_id"]
            isOneToOne: false
            referencedRelation: "waouh_convergence_components"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_buyer_profiles: {
        Row: {
          ai_intent: Json
          ai_priority_score: number | null
          category: string | null
          contact_whatsapp: string | null
          created_at: string
          id: string
          is_active: boolean
          keywords: string[]
          location: unknown
          min_condition: string | null
          notified_article_ids: string[]
          origin: string
          origin_signal_id: string | null
          price_max: number | null
          price_min: number | null
          query_text: string
          radius_km: number
          reference_photos: string[] | null
          source_channel: string | null
          user_id: string
        }
        Insert: {
          ai_intent?: Json
          ai_priority_score?: number | null
          category?: string | null
          contact_whatsapp?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          keywords?: string[]
          location?: unknown
          min_condition?: string | null
          notified_article_ids?: string[]
          origin?: string
          origin_signal_id?: string | null
          price_max?: number | null
          price_min?: number | null
          query_text: string
          radius_km?: number
          reference_photos?: string[] | null
          source_channel?: string | null
          user_id: string
        }
        Update: {
          ai_intent?: Json
          ai_priority_score?: number | null
          category?: string | null
          contact_whatsapp?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          keywords?: string[]
          location?: unknown
          min_condition?: string | null
          notified_article_ids?: string[]
          origin?: string
          origin_signal_id?: string | null
          price_max?: number | null
          price_min?: number | null
          query_text?: string
          radius_km?: number
          reference_photos?: string[] | null
          source_channel?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_buyer_profiles_origin_signal_fk"
            columns: ["origin_signal_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_signals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_buyer_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_cache: {
        Row: {
          cache_key: string
          created_at: string
          expires_at: string
          value: Json
        }
        Insert: {
          cache_key: string
          created_at?: string
          expires_at: string
          value: Json
        }
        Update: {
          cache_key?: string
          created_at?: string
          expires_at?: string
          value?: Json
        }
        Relationships: []
      }
      waouh_catalog_backups: {
        Row: {
          bytes_size: number
          created_at: string
          created_by: string | null
          id: string
          notes: string | null
          rows_count: number
          storage_path: string
          trigger: string
        }
        Insert: {
          bytes_size?: number
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          rows_count?: number
          storage_path: string
          trigger?: string
        }
        Update: {
          bytes_size?: number
          created_at?: string
          created_by?: string | null
          id?: string
          notes?: string | null
          rows_count?: number
          storage_path?: string
          trigger?: string
        }
        Relationships: []
      }
      waouh_chat_threads: {
        Row: {
          active_key: string | null
          article_id: string | null
          buyer_user_id: string | null
          closed_at: string | null
          created_at: string
          cycle_id: string
          deal_id: string | null
          id: string
          last_message_at: string | null
          metadata: Json
          negotiation_id: string | null
          owner_user_id: string | null
          search_request_id: string | null
          seller_user_id: string | null
          source: string | null
          status: string
          thread_key: string
          thread_type: string
          transaction_id: string | null
          updated_at: string
        }
        Insert: {
          active_key?: string | null
          article_id?: string | null
          buyer_user_id?: string | null
          closed_at?: string | null
          created_at?: string
          cycle_id?: string
          deal_id?: string | null
          id?: string
          last_message_at?: string | null
          metadata?: Json
          negotiation_id?: string | null
          owner_user_id?: string | null
          search_request_id?: string | null
          seller_user_id?: string | null
          source?: string | null
          status?: string
          thread_key: string
          thread_type?: string
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          active_key?: string | null
          article_id?: string | null
          buyer_user_id?: string | null
          closed_at?: string | null
          created_at?: string
          cycle_id?: string
          deal_id?: string | null
          id?: string
          last_message_at?: string | null
          metadata?: Json
          negotiation_id?: string | null
          owner_user_id?: string | null
          search_request_id?: string | null
          seller_user_id?: string | null
          source?: string | null
          status?: string
          thread_key?: string
          thread_type?: string
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_chat_threads_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_chat_threads_buyer_user_id_fkey"
            columns: ["buyer_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_chat_threads_owner_user_id_fkey"
            columns: ["owner_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_chat_threads_seller_user_id_fkey"
            columns: ["seller_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_collection_admin_events: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: Json
          id: number
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details: Json
          id?: never
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: Json
          id?: never
        }
        Relationships: []
      }
      waouh_collection_attempts: {
        Row: {
          attempt: number
          finished_at: string | null
          job_id: string
          lease_token: string
          report: Json | null
          started_at: string
        }
        Insert: {
          attempt: number
          finished_at?: string | null
          job_id: string
          lease_token: string
          report?: Json | null
          started_at?: string
        }
        Update: {
          attempt?: number
          finished_at?: string | null
          job_id?: string
          lease_token?: string
          report?: Json | null
          started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_attempts_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_collection_cost_receipts: {
        Row: {
          actor_id: string | null
          amount: number
          currency: string
          id: number
          period_end: string
          period_start: string
          provider: string
          recorded_at: string
          reference: string
        }
        Insert: {
          actor_id?: string | null
          amount: number
          currency: string
          id?: never
          period_end: string
          period_start: string
          provider: string
          recorded_at?: string
          reference: string
        }
        Update: {
          actor_id?: string | null
          amount?: number
          currency?: string
          id?: never
          period_end?: string
          period_start?: string
          provider?: string
          recorded_at?: string
          reference?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_cost_receipts_provider_fkey"
            columns: ["provider"]
            isOneToOne: false
            referencedRelation: "waouh_collection_policies"
            referencedColumns: ["provider"]
          },
        ]
      }
      waouh_collection_document_versions: {
        Row: {
          content_hash: string
          created_at: string
          document_id: string
          facts: Json
          id: number
        }
        Insert: {
          content_hash: string
          created_at?: string
          document_id: string
          facts: Json
          id?: never
        }
        Update: {
          content_hash?: string
          created_at?: string
          document_id?: string
          facts?: Json
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_document_versions_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_pages"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_collection_documents: {
        Row: {
          envelope: Json
          job_id: string | null
          record_id: number
          updated_at: string
        }
        Insert: {
          envelope: Json
          job_id?: string | null
          record_id: number
          updated_at?: string
        }
        Update: {
          envelope?: Json
          job_id?: string | null
          record_id?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_documents_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_collection_documents_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: true
            referencedRelation: "waouh_data_records"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_collection_engine_runs: {
        Row: {
          actor_id: string | null
          created_at: string
          duration_ms: number
          engine_key: string
          error_code: string | null
          id: string
          job_id: string | null
          purpose: string
          status: string
          target_id: string | null
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          duration_ms: number
          engine_key: string
          error_code?: string | null
          id?: string
          job_id?: string | null
          purpose: string
          status: string
          target_id?: string | null
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          duration_ms?: number
          engine_key?: string
          error_code?: string | null
          id?: string
          job_id?: string | null
          purpose?: string
          status?: string
          target_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_engine_runs_engine_key_fkey"
            columns: ["engine_key"]
            isOneToOne: false
            referencedRelation: "waouh_collection_engines"
            referencedColumns: ["engine_key"]
          },
          {
            foreignKeyName: "waouh_collection_engine_runs_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_collection_engine_runs_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_targets"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_collection_engines: {
        Row: {
          checked_at: string | null
          enabled: boolean
          engine_key: string
          installed_version: string | null
          last_check_status: string | null
          last_test_at: string | null
          last_test_status: string | null
          max_document_kb: number
          timeout_seconds: number
          updated_at: string
        }
        Insert: {
          checked_at?: string | null
          enabled?: boolean
          engine_key: string
          installed_version?: string | null
          last_check_status?: string | null
          last_test_at?: string | null
          last_test_status?: string | null
          max_document_kb?: number
          timeout_seconds?: number
          updated_at?: string
        }
        Update: {
          checked_at?: string | null
          enabled?: boolean
          engine_key?: string
          installed_version?: string | null
          last_check_status?: string | null
          last_test_at?: string | null
          last_test_status?: string | null
          max_document_kb?: number
          timeout_seconds?: number
          updated_at?: string
        }
        Relationships: []
      }
      waouh_collection_entries: {
        Row: {
          alias_of: number | null
          audit_note: string
          entry_no: number
          label: string
          platform_key: string
          target_id: string | null
          test_at: string | null
          test_config_hash: string | null
          test_report: Json | null
          test_status: string | null
          url: string
        }
        Insert: {
          alias_of?: number | null
          audit_note?: string
          entry_no: number
          label: string
          platform_key: string
          target_id?: string | null
          test_at?: string | null
          test_config_hash?: string | null
          test_report?: Json | null
          test_status?: string | null
          url: string
        }
        Update: {
          alias_of?: number | null
          audit_note?: string
          entry_no?: number
          label?: string
          platform_key?: string
          target_id?: string | null
          test_at?: string | null
          test_config_hash?: string | null
          test_report?: Json | null
          test_status?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_entries_alias_of_fkey"
            columns: ["alias_of"]
            isOneToOne: false
            referencedRelation: "waouh_collection_entries"
            referencedColumns: ["entry_no"]
          },
          {
            foreignKeyName: "waouh_collection_entries_platform_key_fkey"
            columns: ["platform_key"]
            isOneToOne: false
            referencedRelation: "waouh_collection_platforms"
            referencedColumns: ["platform_key"]
          },
          {
            foreignKeyName: "waouh_collection_entries_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_targets"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_collection_jobs: {
        Row: {
          attempts: number
          created_at: string
          dedupe_key: string
          dossier_id: string | null
          estimated_cost: number
          expires_at: string
          finished_at: string | null
          handler: string
          id: string
          inline: boolean
          lane: string
          lease_token: string | null
          lease_until: string | null
          max_calls: number
          max_items: number
          max_pages: number
          not_before: string
          owner_id: string | null
          payload: Json
          priority: number
          provider: string
          report: Json
          reserved_calls: number
          reserved_items: number
          reserved_pages: number
          started_at: string | null
          status: string
          target_id: string | null
        }
        Insert: {
          attempts?: number
          created_at?: string
          dedupe_key: string
          dossier_id?: string | null
          estimated_cost?: number
          expires_at?: string
          finished_at?: string | null
          handler: string
          id?: string
          inline?: boolean
          lane: string
          lease_token?: string | null
          lease_until?: string | null
          max_calls?: number
          max_items?: number
          max_pages?: number
          not_before?: string
          owner_id?: string | null
          payload?: Json
          priority?: number
          provider: string
          report?: Json
          reserved_calls?: number
          reserved_items?: number
          reserved_pages?: number
          started_at?: string | null
          status?: string
          target_id?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          dedupe_key?: string
          dossier_id?: string | null
          estimated_cost?: number
          expires_at?: string
          finished_at?: string | null
          handler?: string
          id?: string
          inline?: boolean
          lane?: string
          lease_token?: string | null
          lease_until?: string | null
          max_calls?: number
          max_items?: number
          max_pages?: number
          not_before?: string
          owner_id?: string | null
          payload?: Json
          priority?: number
          provider?: string
          report?: Json
          reserved_calls?: number
          reserved_items?: number
          reserved_pages?: number
          started_at?: string | null
          status?: string
          target_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_jobs_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_targets"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_collection_observations: {
        Row: {
          content_hash: string
          first_seen_at: string
          identity_key: string
          job_id: string | null
          last_checked_at: string
          record_id: string
          record_kind: string
        }
        Insert: {
          content_hash: string
          first_seen_at?: string
          identity_key: string
          job_id?: string | null
          last_checked_at?: string
          record_id: string
          record_kind: string
        }
        Update: {
          content_hash?: string
          first_seen_at?: string
          identity_key?: string
          job_id?: string | null
          last_checked_at?: string
          record_id?: string
          record_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_observations_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_jobs"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_collection_page_usage: {
        Row: {
          day: string
          hostname: string
          pages: number
        }
        Insert: {
          day?: string
          hostname: string
          pages?: number
        }
        Update: {
          day?: string
          hostname?: string
          pages?: number
        }
        Relationships: []
      }
      waouh_collection_pages: {
        Row: {
          content_hash: string | null
          etag: string | null
          first_seen_at: string
          id: string
          kind: string
          last_checked_at: string | null
          last_error: string | null
          last_modified: string | null
          last_seen_at: string
          missing_count: number
          next_due_at: string
          record_id: string | null
          state: string
          target_id: string
          url: string
        }
        Insert: {
          content_hash?: string | null
          etag?: string | null
          first_seen_at?: string
          id?: string
          kind: string
          last_checked_at?: string | null
          last_error?: string | null
          last_modified?: string | null
          last_seen_at?: string
          missing_count?: number
          next_due_at?: string
          record_id?: string | null
          state?: string
          target_id: string
          url: string
        }
        Update: {
          content_hash?: string | null
          etag?: string | null
          first_seen_at?: string
          id?: string
          kind?: string
          last_checked_at?: string | null
          last_error?: string | null
          last_modified?: string | null
          last_seen_at?: string
          missing_count?: number
          next_due_at?: string
          record_id?: string | null
          state?: string
          target_id?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_pages_target_id_fkey"
            columns: ["target_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_targets"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_collection_platforms: {
        Row: {
          access_state: string
          adapter_key: string
          attribution: string
          daily_page_limit: number
          discovery_minutes: number
          engine_key: string
          hostname: string
          label: string
          media_authorized: boolean
          media_hosts: string[]
          platform_key: string
          recheck_minutes: number
          rights_reference: string
          transport: string
          updated_at: string
        }
        Insert: {
          access_state?: string
          adapter_key?: string
          attribution?: string
          daily_page_limit?: number
          discovery_minutes?: number
          engine_key?: string
          hostname: string
          label: string
          media_authorized?: boolean
          media_hosts?: string[]
          platform_key: string
          recheck_minutes?: number
          rights_reference?: string
          transport?: string
          updated_at?: string
        }
        Update: {
          access_state?: string
          adapter_key?: string
          attribution?: string
          daily_page_limit?: number
          discovery_minutes?: number
          engine_key?: string
          hostname?: string
          label?: string
          media_authorized?: boolean
          media_hosts?: string[]
          platform_key?: string
          recheck_minutes?: number
          rights_reference?: string
          transport?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_platforms_engine_key_fkey"
            columns: ["engine_key"]
            isOneToOne: false
            referencedRelation: "waouh_collection_engines"
            referencedColumns: ["engine_key"]
          },
        ]
      }
      waouh_collection_policies: {
        Row: {
          consumption_profile: string
          cooldown_until: string | null
          cost_currency: string | null
          daily_item_limit: number | null
          daily_page_limit: number | null
          enrichment_pct: number
          estimated_call_cost: number | null
          estimated_daily_cost_limit: number | null
          last_block_reason: string | null
          mission_pct: number
          paused: boolean
          pricing_observed_at: string | null
          pricing_reference: string | null
          provider: string
          retry_pct: number
          watch_pct: number
        }
        Insert: {
          consumption_profile?: string
          cooldown_until?: string | null
          cost_currency?: string | null
          daily_item_limit?: number | null
          daily_page_limit?: number | null
          enrichment_pct?: number
          estimated_call_cost?: number | null
          estimated_daily_cost_limit?: number | null
          last_block_reason?: string | null
          mission_pct?: number
          paused?: boolean
          pricing_observed_at?: string | null
          pricing_reference?: string | null
          provider: string
          retry_pct?: number
          watch_pct?: number
        }
        Update: {
          consumption_profile?: string
          cooldown_until?: string | null
          cost_currency?: string | null
          daily_item_limit?: number | null
          daily_page_limit?: number | null
          enrichment_pct?: number
          estimated_call_cost?: number | null
          estimated_daily_cost_limit?: number | null
          last_block_reason?: string | null
          mission_pct?: number
          paused?: boolean
          pricing_observed_at?: string | null
          pricing_reference?: string | null
          provider?: string
          retry_pct?: number
          watch_pct?: number
        }
        Relationships: []
      }
      waouh_collection_targets: {
        Row: {
          adaptive: boolean
          categories: string[]
          empty_streak: number
          enabled: boolean
          engine_key: string
          error_streak: number
          etag: string | null
          handler: string
          id: string
          interval_minutes: number
          label: string
          last_attempt_at: string | null
          last_modified: string | null
          last_outcome: string | null
          last_success_at: string | null
          last_useful_at: string | null
          next_due_at: string
          provider: string
          query: string | null
          radar_source_id: string | null
          url: string | null
          zones: string[]
        }
        Insert: {
          adaptive?: boolean
          categories?: string[]
          empty_streak?: number
          enabled?: boolean
          engine_key?: string
          error_streak?: number
          etag?: string | null
          handler: string
          id?: string
          interval_minutes?: number
          label: string
          last_attempt_at?: string | null
          last_modified?: string | null
          last_outcome?: string | null
          last_success_at?: string | null
          last_useful_at?: string | null
          next_due_at?: string
          provider: string
          query?: string | null
          radar_source_id?: string | null
          url?: string | null
          zones?: string[]
        }
        Update: {
          adaptive?: boolean
          categories?: string[]
          empty_streak?: number
          enabled?: boolean
          engine_key?: string
          error_streak?: number
          etag?: string | null
          handler?: string
          id?: string
          interval_minutes?: number
          label?: string
          last_attempt_at?: string | null
          last_modified?: string | null
          last_outcome?: string | null
          last_success_at?: string | null
          last_useful_at?: string | null
          next_due_at?: string
          provider?: string
          query?: string | null
          radar_source_id?: string | null
          url?: string | null
          zones?: string[]
        }
        Relationships: [
          {
            foreignKeyName: "waouh_collection_targets_engine_key_fkey"
            columns: ["engine_key"]
            isOneToOne: false
            referencedRelation: "waouh_collection_engines"
            referencedColumns: ["engine_key"]
          },
          {
            foreignKeyName: "waouh_collection_targets_provider_fkey"
            columns: ["provider"]
            isOneToOne: false
            referencedRelation: "waouh_collection_policies"
            referencedColumns: ["provider"]
          },
        ]
      }
      waouh_collection_usage: {
        Row: {
          day: string
          estimated_cost: number
          lane: string
          provider: string
          reserved_items: number
          reserved_pages: number
          units: number
        }
        Insert: {
          day: string
          estimated_cost?: number
          lane: string
          provider: string
          reserved_items?: number
          reserved_pages?: number
          units?: number
        }
        Update: {
          day?: string
          estimated_cost?: number
          lane?: string
          provider?: string
          reserved_items?: number
          reserved_pages?: number
          units?: number
        }
        Relationships: []
      }
      waouh_collection_worker_health: {
        Row: {
          details: Json
          last_seen_at: string
          worker: string
        }
        Insert: {
          details?: Json
          last_seen_at?: string
          worker: string
        }
        Update: {
          details?: Json
          last_seen_at?: string
          worker?: string
        }
        Relationships: []
      }
      waouh_commerce_actions: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          idem: string
          response: Json | null
          status: string
          thread_id: string | null
          updated_at: string
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          idem: string
          response?: Json | null
          status?: string
          thread_id?: string | null
          updated_at?: string
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          idem?: string
          response?: Json | null
          status?: string
          thread_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      waouh_commerce_entities: {
        Row: {
          canonical_key: string | null
          city: string | null
          country_code: string
          created_at: string
          entity_type: string
          first_seen_at: string
          id: string
          last_seen_at: string
          metadata: Json
          primary_name: string | null
          source_keys: string[]
          trust_score: number
          updated_at: string
          verification_state: string
        }
        Insert: {
          canonical_key?: string | null
          city?: string | null
          country_code?: string
          created_at?: string
          entity_type?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          metadata?: Json
          primary_name?: string | null
          source_keys?: string[]
          trust_score?: number
          updated_at?: string
          verification_state?: string
        }
        Update: {
          canonical_key?: string | null
          city?: string | null
          country_code?: string
          created_at?: string
          entity_type?: string
          first_seen_at?: string
          id?: string
          last_seen_at?: string
          metadata?: Json
          primary_name?: string | null
          source_keys?: string[]
          trust_score?: number
          updated_at?: string
          verification_state?: string
        }
        Relationships: []
      }
      waouh_commerce_events: {
        Row: {
          actor_role: string | null
          actor_user_id: string | null
          article_id: string | null
          correlation_id: string | null
          created_at: string
          deal_id: string | null
          entity_id: string | null
          entity_type: string
          event_type: string
          id: string
          negotiation_id: string | null
          next_state: string | null
          payload: Json
          previous_state: string | null
          thread_id: string | null
          transaction_id: string | null
        }
        Insert: {
          actor_role?: string | null
          actor_user_id?: string | null
          article_id?: string | null
          correlation_id?: string | null
          created_at?: string
          deal_id?: string | null
          entity_id?: string | null
          entity_type: string
          event_type: string
          id?: string
          negotiation_id?: string | null
          next_state?: string | null
          payload?: Json
          previous_state?: string | null
          thread_id?: string | null
          transaction_id?: string | null
        }
        Update: {
          actor_role?: string | null
          actor_user_id?: string | null
          article_id?: string | null
          correlation_id?: string | null
          created_at?: string
          deal_id?: string | null
          entity_id?: string | null
          entity_type?: string
          event_type?: string
          id?: string
          negotiation_id?: string | null
          next_state?: string | null
          payload?: Json
          previous_state?: string | null
          thread_id?: string | null
          transaction_id?: string | null
        }
        Relationships: []
      }
      waouh_commission_settings: {
        Row: {
          bonus_volume: Json | null
          commission_partner_pct_sur_plateforme: number
          commission_plateforme_pct: number
          id: number
          seuil_payout_fcfa: number | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          bonus_volume?: Json | null
          commission_partner_pct_sur_plateforme?: number
          commission_plateforme_pct?: number
          id?: number
          seuil_payout_fcfa?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          bonus_volume?: Json | null
          commission_partner_pct_sur_plateforme?: number
          commission_plateforme_pct?: number
          id?: number
          seuil_payout_fcfa?: number | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      waouh_contact_packs: {
        Row: {
          actionability_score: number
          available_channels: Json
          best_channel: string | null
          contactability_level: string
          created_at: string
          entity_id: string | null
          expires_at: string | null
          fabric_id: string
          fallback_channels: Json
          last_enriched_at: string | null
          last_verified_at: string | null
          masked_contacts: Json
          message_template: string | null
          metadata: Json
          next_best_action: string
          readiness_level: string
          readiness_score: number
          source_key: string | null
          updated_at: string
          verification: Json
        }
        Insert: {
          actionability_score?: number
          available_channels?: Json
          best_channel?: string | null
          contactability_level?: string
          created_at?: string
          entity_id?: string | null
          expires_at?: string | null
          fabric_id: string
          fallback_channels?: Json
          last_enriched_at?: string | null
          last_verified_at?: string | null
          masked_contacts?: Json
          message_template?: string | null
          metadata?: Json
          next_best_action?: string
          readiness_level?: string
          readiness_score?: number
          source_key?: string | null
          updated_at?: string
          verification?: Json
        }
        Update: {
          actionability_score?: number
          available_channels?: Json
          best_channel?: string | null
          contactability_level?: string
          created_at?: string
          entity_id?: string | null
          expires_at?: string | null
          fabric_id?: string
          fallback_channels?: Json
          last_enriched_at?: string | null
          last_verified_at?: string | null
          masked_contacts?: Json
          message_template?: string | null
          metadata?: Json
          next_best_action?: string
          readiness_level?: string
          readiness_score?: number
          source_key?: string | null
          updated_at?: string
          verification?: Json
        }
        Relationships: [
          {
            foreignKeyName: "waouh_contact_packs_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "waouh_commerce_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_contact_routing_decisions: {
        Row: {
          allowed: boolean
          checked_at: string
          id: number
          journey_id: string | null
          owner_id: string | null
          policy_version: number
          queue_id: string | null
          reason: string
          source: string | null
        }
        Insert: {
          allowed: boolean
          checked_at?: string
          id?: never
          journey_id?: string | null
          owner_id?: string | null
          policy_version?: number
          queue_id?: string | null
          reason: string
          source?: string | null
        }
        Update: {
          allowed?: boolean
          checked_at?: string
          id?: never
          journey_id?: string | null
          owner_id?: string | null
          policy_version?: number
          queue_id?: string | null
          reason?: string
          source?: string | null
        }
        Relationships: []
      }
      waouh_convergence_agreements: {
        Row: {
          component_id: string
          created_at: string
          id: string
          owner_accepted_at: string | null
          owner_completed_at: string | null
          owner_note: string | null
          provider_accepted_at: string | null
          provider_completed_at: string | null
          provider_note: string | null
          status: string
          terms: Json
          updated_at: string
          version: number
        }
        Insert: {
          component_id: string
          created_at?: string
          id?: string
          owner_accepted_at?: string | null
          owner_completed_at?: string | null
          owner_note?: string | null
          provider_accepted_at?: string | null
          provider_completed_at?: string | null
          provider_note?: string | null
          status?: string
          terms: Json
          updated_at?: string
          version?: number
        }
        Update: {
          component_id?: string
          created_at?: string
          id?: string
          owner_accepted_at?: string | null
          owner_completed_at?: string | null
          owner_note?: string | null
          provider_accepted_at?: string | null
          provider_completed_at?: string | null
          provider_note?: string | null
          status?: string
          terms?: Json
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "waouh_convergence_agreements_component_id_fkey"
            columns: ["component_id"]
            isOneToOne: true
            referencedRelation: "waouh_convergence_components"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_convergence_components: {
        Row: {
          amount: number | null
          availability: string | null
          created_at: string
          exclusions: string
          extra_cost: number | null
          id: string
          invite_expires_at: string | null
          invite_hash: string | null
          kind: string
          mission_id: string
          plan_id: string
          provider_id: string | null
          scope: string
          source_ref: string | null
          source_snapshot: Json
          source_url: string | null
          title: string
          unit: string
        }
        Insert: {
          amount?: number | null
          availability?: string | null
          created_at?: string
          exclusions?: string
          extra_cost?: number | null
          id?: string
          invite_expires_at?: string | null
          invite_hash?: string | null
          kind: string
          mission_id: string
          plan_id: string
          provider_id?: string | null
          scope?: string
          source_ref?: string | null
          source_snapshot?: Json
          source_url?: string | null
          title: string
          unit?: string
        }
        Update: {
          amount?: number | null
          availability?: string | null
          created_at?: string
          exclusions?: string
          extra_cost?: number | null
          id?: string
          invite_expires_at?: string | null
          invite_hash?: string | null
          kind?: string
          mission_id?: string
          plan_id?: string
          provider_id?: string | null
          scope?: string
          source_ref?: string | null
          source_snapshot?: Json
          source_url?: string | null
          title?: string
          unit?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_convergence_components_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_convergence_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_convergence_components_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "waouh_convergence_plans"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_convergence_events: {
        Row: {
          actor_id: string
          created_at: string
          event_type: string
          id: number
          mission_id: string | null
          payload: Json
        }
        Insert: {
          actor_id: string
          created_at?: string
          event_type: string
          id?: never
          mission_id?: string | null
          payload?: Json
        }
        Update: {
          actor_id?: string
          created_at?: string
          event_type?: string
          id?: never
          mission_id?: string | null
          payload?: Json
        }
        Relationships: [
          {
            foreignKeyName: "waouh_convergence_events_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_convergence_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_convergence_missions: {
        Row: {
          budget_max: number | null
          city: string
          created_at: string
          criteria: Json
          deadline: string | null
          dossier_id: string | null
          goal: string
          id: string
          kind: string
          landmark: string | null
          owner_id: string
          request_key: string
          selected_plan_id: string | null
          status: string
          updated_at: string
        }
        Insert: {
          budget_max?: number | null
          city: string
          created_at?: string
          criteria?: Json
          deadline?: string | null
          dossier_id?: string | null
          goal: string
          id?: string
          kind: string
          landmark?: string | null
          owner_id: string
          request_key: string
          selected_plan_id?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          budget_max?: number | null
          city?: string
          created_at?: string
          criteria?: Json
          deadline?: string | null
          dossier_id?: string | null
          goal?: string
          id?: string
          kind?: string
          landmark?: string | null
          owner_id?: string
          request_key?: string
          selected_plan_id?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "convergence_selected_plan_fk"
            columns: ["selected_plan_id"]
            isOneToOne: false
            referencedRelation: "waouh_convergence_plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_convergence_missions_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "waouh_mission_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_convergence_plans: {
        Row: {
          created_at: string
          id: string
          mission_id: string
          origin: string
          rationale: string | null
          requirements: Json
          title: string
        }
        Insert: {
          created_at?: string
          id?: string
          mission_id: string
          origin?: string
          rationale?: string | null
          requirements?: Json
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          mission_id?: string
          origin?: string
          rationale?: string | null
          requirements?: Json
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_convergence_plans_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_convergence_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_convergence_pool_members: {
        Row: {
          accepted_version: number | null
          joined_at: string
          mission_id: string
          owner_id: string
          pool_id: string
        }
        Insert: {
          accepted_version?: number | null
          joined_at?: string
          mission_id: string
          owner_id: string
          pool_id: string
        }
        Update: {
          accepted_version?: number | null
          joined_at?: string
          mission_id?: string
          owner_id?: string
          pool_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_convergence_pool_members_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_convergence_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_convergence_pool_members_pool_id_fkey"
            columns: ["pool_id"]
            isOneToOne: false
            referencedRelation: "waouh_convergence_pools"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_convergence_pools: {
        Row: {
          city: string
          created_at: string
          deadline: string
          id: string
          invite_expires_at: string | null
          invite_hash: string | null
          kind: string
          minimum_members: number
          owner_id: string
          provider_id: string | null
          quote_expires_at: string | null
          quote_scope: string | null
          quote_version: number
          shared_cost: number | null
          status: string
          topic: string
        }
        Insert: {
          city: string
          created_at?: string
          deadline: string
          id?: string
          invite_expires_at?: string | null
          invite_hash?: string | null
          kind: string
          minimum_members?: number
          owner_id: string
          provider_id?: string | null
          quote_expires_at?: string | null
          quote_scope?: string | null
          quote_version?: number
          shared_cost?: number | null
          status?: string
          topic: string
        }
        Update: {
          city?: string
          created_at?: string
          deadline?: string
          id?: string
          invite_expires_at?: string | null
          invite_hash?: string | null
          kind?: string
          minimum_members?: number
          owner_id?: string
          provider_id?: string | null
          quote_expires_at?: string | null
          quote_scope?: string | null
          quote_version?: number
          shared_cost?: number | null
          status?: string
          topic?: string
        }
        Relationships: []
      }
      waouh_conversation_bus_events: {
        Row: {
          article_id: string | null
          channel: string
          counterparty_auth_user_id: string | null
          created_at: string
          deal_id: string | null
          direction: string
          event_type: string
          external_ref: string | null
          fabric_id: string | null
          id: string
          journey_id: string | null
          mandate_id: string | null
          negotiation_id: string | null
          owner_id: string | null
          payload: Json
          status: string
          thread_id: string | null
        }
        Insert: {
          article_id?: string | null
          channel?: string
          counterparty_auth_user_id?: string | null
          created_at?: string
          deal_id?: string | null
          direction?: string
          event_type: string
          external_ref?: string | null
          fabric_id?: string | null
          id?: string
          journey_id?: string | null
          mandate_id?: string | null
          negotiation_id?: string | null
          owner_id?: string | null
          payload?: Json
          status?: string
          thread_id?: string | null
        }
        Update: {
          article_id?: string | null
          channel?: string
          counterparty_auth_user_id?: string | null
          created_at?: string
          deal_id?: string | null
          direction?: string
          event_type?: string
          external_ref?: string | null
          fabric_id?: string | null
          id?: string
          journey_id?: string | null
          mandate_id?: string | null
          negotiation_id?: string | null
          owner_id?: string | null
          payload?: Json
          status?: string
          thread_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_conversation_bus_events_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_conversation_bus_events_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "waouh_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_conversation_bus_events_journey_id_fkey"
            columns: ["journey_id"]
            isOneToOne: false
            referencedRelation: "waouh_opportunity_journeys"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_conversation_bus_events_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "waouh_avatar_mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_conversation_bus_events_negotiation_id_fkey"
            columns: ["negotiation_id"]
            isOneToOne: false
            referencedRelation: "waouh_negotiations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_conversation_bus_events_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_conversations: {
        Row: {
          archived_at: string | null
          history_cutoff_at: string | null
          channel: string
          context: Json
          current_article_id: string | null
          current_transaction_id: string | null
          id: string
          last_direction: string | null
          last_inbound_at: string | null
          last_intent: string | null
          last_message: string | null
          phone_number: string
          state: string
          unread_count: number
          updated_at: string
          user_id: string | null
        }
        Insert: {
          archived_at?: string | null
          history_cutoff_at?: string | null
          channel?: string
          context?: Json
          current_article_id?: string | null
          current_transaction_id?: string | null
          id?: string
          last_direction?: string | null
          last_inbound_at?: string | null
          last_intent?: string | null
          last_message?: string | null
          phone_number: string
          state?: string
          unread_count?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          archived_at?: string | null
          history_cutoff_at?: string | null
          channel?: string
          context?: Json
          current_article_id?: string | null
          current_transaction_id?: string | null
          id?: string
          last_direction?: string | null
          last_inbound_at?: string | null
          last_intent?: string | null
          last_message?: string | null
          phone_number?: string
          state?: string
          unread_count?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_conversations_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_couriers: {
        Row: {
          active: boolean
          city: string | null
          created_at: string
          id: string
          name: string
          notes: string | null
          phone_number: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          city?: string | null
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          phone_number: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          city?: string | null
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          phone_number?: string
          updated_at?: string
        }
        Relationships: []
      }
      waouh_data_records: {
        Row: {
          admin_note: string
          admin_patch: Json
          admin_state: string
          city: string | null
          curated_source_version: number | null
          first_seen_at: string
          id: number
          kind: string
          last_seen_at: string
          revision: number
          source_deleted: boolean
          source_key: string
          source_observed_at: string
          source_payload: Json
          source_record_id: string
          source_table: string
          source_version: number
          subject: string
        }
        Insert: {
          admin_note?: string
          admin_patch?: Json
          admin_state?: string
          city?: string | null
          curated_source_version?: number | null
          first_seen_at?: string
          id?: never
          kind: string
          last_seen_at?: string
          revision?: number
          source_deleted?: boolean
          source_key: string
          source_observed_at: string
          source_payload: Json
          source_record_id: string
          source_table: string
          source_version?: number
          subject?: string
        }
        Update: {
          admin_note?: string
          admin_patch?: Json
          admin_state?: string
          city?: string | null
          curated_source_version?: number | null
          first_seen_at?: string
          id?: never
          kind?: string
          last_seen_at?: string
          revision?: number
          source_deleted?: boolean
          source_key?: string
          source_observed_at?: string
          source_payload?: Json
          source_record_id?: string
          source_table?: string
          source_version?: number
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_data_records_source_table_fkey"
            columns: ["source_table"]
            isOneToOne: false
            referencedRelation: "waouh_data_source_registry"
            referencedColumns: ["source_table"]
          },
        ]
      }
      waouh_data_revisions: {
        Row: {
          actor_id: string | null
          operation: string
          reason: string | null
          record_id: number
          recorded_at: string
          revision: number
          snapshot: Json
        }
        Insert: {
          actor_id?: string | null
          operation: string
          reason?: string | null
          record_id: number
          recorded_at?: string
          revision: number
          snapshot: Json
        }
        Update: {
          actor_id?: string | null
          operation?: string
          reason?: string | null
          record_id?: number
          recorded_at?: string
          revision?: number
          snapshot?: Json
        }
        Relationships: [
          {
            foreignKeyName: "waouh_data_revisions_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "waouh_data_records"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_data_source_registry: {
        Row: {
          backfill_cursor: string | null
          backfill_done: boolean
          backfilled_rows: number
          key_column: string
          kind: string
          last_backfill_at: string | null
          source_table: string
        }
        Insert: {
          backfill_cursor?: string | null
          backfill_done?: boolean
          backfilled_rows?: number
          key_column: string
          kind: string
          last_backfill_at?: string | null
          source_table: string
        }
        Update: {
          backfill_cursor?: string | null
          backfill_done?: boolean
          backfilled_rows?: number
          key_column?: string
          kind?: string
          last_backfill_at?: string | null
          source_table?: string
        }
        Relationships: []
      }
      waouh_deal_room_links: {
        Row: {
          active: boolean
          blocked_reason: string | null
          control_mode: string
          counter_rounds: number
          created_at: string
          expires_at: string | null
          followups: number
          id: string
          initial_sent: boolean
          last_offer_actor: string | null
          mandate: Json
          mandate_revision: number
          next_run_at: string | null
          owner_id: string
          processed_offer_version: number
          source_ref: string
          thread_id: string | null
        }
        Insert: {
          active?: boolean
          blocked_reason?: string | null
          control_mode?: string
          counter_rounds?: number
          created_at?: string
          expires_at?: string | null
          followups?: number
          id: string
          initial_sent?: boolean
          last_offer_actor?: string | null
          mandate?: Json
          mandate_revision?: number
          next_run_at?: string | null
          owner_id: string
          processed_offer_version?: number
          source_ref: string
          thread_id?: string | null
        }
        Update: {
          active?: boolean
          blocked_reason?: string | null
          control_mode?: string
          counter_rounds?: number
          created_at?: string
          expires_at?: string | null
          followups?: number
          id?: string
          initial_sent?: boolean
          last_offer_actor?: string | null
          mandate?: Json
          mandate_revision?: number
          next_run_at?: string | null
          owner_id?: string
          processed_offer_version?: number
          source_ref?: string
          thread_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_deal_room_links_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "waouh_convergence_components"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_deals: {
        Row: {
          amount: number
          article_id: string | null
          assigned_at: string | null
          buyer_payment_selected_at: string | null
          buyer_user_id: string
          cancelled_at: string | null
          commission_amount: number | null
          commission_rate: number | null
          commission_status: string
          courier_name: string | null
          courier_phone: string | null
          courier_user_id: string | null
          created_at: string
          delivered_at: string | null
          dropoff_address: string | null
          eta_at: string | null
          eta_minutes: number | null
          fulfillment_mode: string
          id: string
          negotiation_id: string | null
          notes: string | null
          paid_at: string | null
          payment_method: string | null
          payment_status: string
          picked_up_at: string | null
          pickup_address: string | null
          seller_confirmed_at: string | null
          seller_user_id: string
          settlement_completed_at: string | null
          status: string
          thread_id: string | null
          updated_at: string
        }
        Insert: {
          amount?: number
          article_id?: string | null
          assigned_at?: string | null
          buyer_payment_selected_at?: string | null
          buyer_user_id: string
          cancelled_at?: string | null
          commission_amount?: number | null
          commission_rate?: number | null
          commission_status?: string
          courier_name?: string | null
          courier_phone?: string | null
          courier_user_id?: string | null
          created_at?: string
          delivered_at?: string | null
          dropoff_address?: string | null
          eta_at?: string | null
          eta_minutes?: number | null
          fulfillment_mode?: string
          id?: string
          negotiation_id?: string | null
          notes?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_status?: string
          picked_up_at?: string | null
          pickup_address?: string | null
          seller_confirmed_at?: string | null
          seller_user_id: string
          settlement_completed_at?: string | null
          status?: string
          thread_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          article_id?: string | null
          assigned_at?: string | null
          buyer_payment_selected_at?: string | null
          buyer_user_id?: string
          cancelled_at?: string | null
          commission_amount?: number | null
          commission_rate?: number | null
          commission_status?: string
          courier_name?: string | null
          courier_phone?: string | null
          courier_user_id?: string | null
          created_at?: string
          delivered_at?: string | null
          dropoff_address?: string | null
          eta_at?: string | null
          eta_minutes?: number | null
          fulfillment_mode?: string
          id?: string
          negotiation_id?: string | null
          notes?: string | null
          paid_at?: string | null
          payment_method?: string | null
          payment_status?: string
          picked_up_at?: string | null
          pickup_address?: string | null
          seller_confirmed_at?: string | null
          seller_user_id?: string
          settlement_completed_at?: string | null
          status?: string
          thread_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_deals_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_diffusion_approvals: {
        Row: {
          audience_filters: Json
          audience_recipients: Json
          audience_snapshot: Json
          campaign_id: string | null
          created_at: string
          excluded_phones: string[]
          id: string
          media_url: string | null
          message_template: string
          quota_approved: number | null
          quota_requested: number
          reason: string | null
          requested_by: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          updated_at: string
        }
        Insert: {
          audience_filters?: Json
          audience_recipients?: Json
          audience_snapshot?: Json
          campaign_id?: string | null
          created_at?: string
          excluded_phones?: string[]
          id?: string
          media_url?: string | null
          message_template: string
          quota_approved?: number | null
          quota_requested?: number
          reason?: string | null
          requested_by: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          audience_filters?: Json
          audience_recipients?: Json
          audience_snapshot?: Json
          campaign_id?: string | null
          created_at?: string
          excluded_phones?: string[]
          id?: string
          media_url?: string | null
          message_template?: string
          quota_approved?: number | null
          quota_requested?: number
          reason?: string | null
          requested_by?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_diffusion_approvals_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "v_diffusion_campaign_kpis"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "waouh_diffusion_approvals_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_discovery_sources: {
        Row: {
          capabilities: Json
          connector_mode: string
          created_at: string
          default_contactability: string
          family: string
          id: string
          label: string
          metadata: Json
          operational_state: string
          source_key: string
          supports_business: boolean
          supports_buy: boolean
          supports_contact: boolean
          supports_sell: boolean
          trust_weight: number
          updated_at: string
        }
        Insert: {
          capabilities?: Json
          connector_mode: string
          created_at?: string
          default_contactability?: string
          family: string
          id?: string
          label: string
          metadata?: Json
          operational_state?: string
          source_key: string
          supports_business?: boolean
          supports_buy?: boolean
          supports_contact?: boolean
          supports_sell?: boolean
          trust_weight?: number
          updated_at?: string
        }
        Update: {
          capabilities?: Json
          connector_mode?: string
          created_at?: string
          default_contactability?: string
          family?: string
          id?: string
          label?: string
          metadata?: Json
          operational_state?: string
          source_key?: string
          supports_business?: boolean
          supports_buy?: boolean
          supports_contact?: boolean
          supports_sell?: boolean
          trust_weight?: number
          updated_at?: string
        }
        Relationships: []
      }
      waouh_domain_policies: {
        Row: {
          access_mode: string
          active: boolean
          agent_identity_required: boolean
          allowed_actions: string[]
          api_base_url: string | null
          created_at: string
          domain: string
          id: string
          last_reviewed_at: string | null
          rate_limit_per_minute: number
          review_notes: string | null
          reviewed_by: string | null
          robots_reviewed: boolean
          terms_reviewed: boolean
          updated_at: string
        }
        Insert: {
          access_mode: string
          active?: boolean
          agent_identity_required?: boolean
          allowed_actions?: string[]
          api_base_url?: string | null
          created_at?: string
          domain: string
          id?: string
          last_reviewed_at?: string | null
          rate_limit_per_minute?: number
          review_notes?: string | null
          reviewed_by?: string | null
          robots_reviewed?: boolean
          terms_reviewed?: boolean
          updated_at?: string
        }
        Update: {
          access_mode?: string
          active?: boolean
          agent_identity_required?: boolean
          allowed_actions?: string[]
          api_base_url?: string | null
          created_at?: string
          domain?: string
          id?: string
          last_reviewed_at?: string | null
          rate_limit_per_minute?: number
          review_notes?: string | null
          reviewed_by?: string | null
          robots_reviewed?: boolean
          terms_reviewed?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      waouh_e2e_test_runs: {
        Row: {
          created_at: string
          finished_at: string | null
          id: string
          scenario: string
          source: string
          started_at: string
          status: string
          steps: Json
          summary: Json
          triggered_by: string | null
        }
        Insert: {
          created_at?: string
          finished_at?: string | null
          id?: string
          scenario: string
          source: string
          started_at?: string
          status?: string
          steps?: Json
          summary?: Json
          triggered_by?: string | null
        }
        Update: {
          created_at?: string
          finished_at?: string | null
          id?: string
          scenario?: string
          source?: string
          started_at?: string
          status?: string
          steps?: Json
          summary?: Json
          triggered_by?: string | null
        }
        Relationships: []
      }
      waouh_enrichment_tasks: {
        Row: {
          created_at: string
          dossier_id: string | null
          evidence: Json
          expires_at: string
          field: string
          id: string
          job_id: string | null
          objective: string
          owner_id: string | null
          priority: number
          record_id: number | null
          resolved_at: string | null
          source_url: string | null
          status: string
          subject: string
        }
        Insert: {
          created_at?: string
          dossier_id?: string | null
          evidence?: Json
          expires_at?: string
          field: string
          id?: string
          job_id?: string | null
          objective: string
          owner_id?: string | null
          priority?: number
          record_id?: number | null
          resolved_at?: string | null
          source_url?: string | null
          status?: string
          subject: string
        }
        Update: {
          created_at?: string
          dossier_id?: string | null
          evidence?: Json
          expires_at?: string
          field?: string
          id?: string
          job_id?: string | null
          objective?: string
          owner_id?: string | null
          priority?: number
          record_id?: number | null
          resolved_at?: string | null
          source_url?: string | null
          status?: string
          subject?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_enrichment_tasks_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "waouh_collection_jobs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_enrichment_tasks_record_id_fkey"
            columns: ["record_id"]
            isOneToOne: false
            referencedRelation: "waouh_data_records"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_entity_contacts: {
        Row: {
          avg_reply_delay_seconds: number | null
          channel: string
          consent_state: string
          contactability_level: string
          created_at: string
          entity_id: string
          failure_count: number
          id: string
          is_public_business: boolean
          is_whatsapp_reachable: boolean | null
          last_failure_at: string | null
          last_success_at: string | null
          metrics: Json
          preferred_rank: number
          public_value: string | null
          reply_count: number
          sent_count: number
          source_key: string
          updated_at: string
          value_encrypted: string | null
          value_hash: string | null
          value_last4: string | null
          verification_status: string
          verified_at: string | null
        }
        Insert: {
          avg_reply_delay_seconds?: number | null
          channel: string
          consent_state?: string
          contactability_level?: string
          created_at?: string
          entity_id: string
          failure_count?: number
          id?: string
          is_public_business?: boolean
          is_whatsapp_reachable?: boolean | null
          last_failure_at?: string | null
          last_success_at?: string | null
          metrics?: Json
          preferred_rank?: number
          public_value?: string | null
          reply_count?: number
          sent_count?: number
          source_key: string
          updated_at?: string
          value_encrypted?: string | null
          value_hash?: string | null
          value_last4?: string | null
          verification_status?: string
          verified_at?: string | null
        }
        Update: {
          avg_reply_delay_seconds?: number | null
          channel?: string
          consent_state?: string
          contactability_level?: string
          created_at?: string
          entity_id?: string
          failure_count?: number
          id?: string
          is_public_business?: boolean
          is_whatsapp_reachable?: boolean | null
          last_failure_at?: string | null
          last_success_at?: string | null
          metrics?: Json
          preferred_rank?: number
          public_value?: string | null
          reply_count?: number
          sent_count?: number
          source_key?: string
          updated_at?: string
          value_encrypted?: string | null
          value_hash?: string | null
          value_last4?: string | null
          verification_status?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_entity_contacts_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "waouh_commerce_entities"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_external_agreements: {
        Row: {
          counterparty_accepted_at: string | null
          created_at: string
          id: string
          journey_id: string
          owner_accepted_at: string | null
          payment_received_at: string | null
          payment_reported_at: string | null
          proposed_by: string
          received_at: string | null
          shipped_at: string | null
          superseded_at: string | null
          terms: Json
        }
        Insert: {
          counterparty_accepted_at?: string | null
          created_at?: string
          id?: string
          journey_id: string
          owner_accepted_at?: string | null
          payment_received_at?: string | null
          payment_reported_at?: string | null
          proposed_by: string
          received_at?: string | null
          shipped_at?: string | null
          superseded_at?: string | null
          terms: Json
        }
        Update: {
          counterparty_accepted_at?: string | null
          created_at?: string
          id?: string
          journey_id?: string
          owner_accepted_at?: string | null
          payment_received_at?: string | null
          payment_reported_at?: string | null
          proposed_by?: string
          received_at?: string | null
          shipped_at?: string | null
          superseded_at?: string | null
          terms?: Json
        }
        Relationships: [
          {
            foreignKeyName: "waouh_external_agreements_journey_id_fkey"
            columns: ["journey_id"]
            isOneToOne: false
            referencedRelation: "waouh_opportunity_journeys"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_external_commerce_signals: {
        Row: {
          actor_handle: string | null
          actor_name: string | null
          actor_type: string
          ai_extraction: Json
          availability: string | null
          brand: string | null
          canonical_key: string | null
          category: string | null
          city: string | null
          condition: string | null
          confidence: number
          contact_consent_basis: string
          contact_phone_last4: string | null
          contact_summary: Json
          contactability_level: string
          country_code: string
          created_at: string
          currency: string
          entity_id: string | null
          evidence: Json
          expires_at: string | null
          has_whatsapp: boolean
          id: string
          intent: string
          latitude: number | null
          longitude: number | null
          model: string | null
          observed_at: string
          photo_urls: string[]
          price_max: number | null
          price_min: number | null
          primary_photo_url: string | null
          product_name: string | null
          quantity: number | null
          raw_text: string | null
          source_external_id: string | null
          source_id: string | null
          source_key: string
          source_url: string | null
          status: string
          submitted_by: string | null
          trust_score: number
          unit: string | null
          updated_at: string
          whatsapp_phone_last4: string | null
        }
        Insert: {
          actor_handle?: string | null
          actor_name?: string | null
          actor_type?: string
          ai_extraction?: Json
          availability?: string | null
          brand?: string | null
          canonical_key?: string | null
          category?: string | null
          city?: string | null
          condition?: string | null
          confidence?: number
          contact_consent_basis?: string
          contact_phone_last4?: string | null
          contact_summary?: Json
          contactability_level?: string
          country_code?: string
          created_at?: string
          currency?: string
          entity_id?: string | null
          evidence?: Json
          expires_at?: string | null
          has_whatsapp?: boolean
          id?: string
          intent?: string
          latitude?: number | null
          longitude?: number | null
          model?: string | null
          observed_at?: string
          photo_urls?: string[]
          price_max?: number | null
          price_min?: number | null
          primary_photo_url?: string | null
          product_name?: string | null
          quantity?: number | null
          raw_text?: string | null
          source_external_id?: string | null
          source_id?: string | null
          source_key: string
          source_url?: string | null
          status?: string
          submitted_by?: string | null
          trust_score?: number
          unit?: string | null
          updated_at?: string
          whatsapp_phone_last4?: string | null
        }
        Update: {
          actor_handle?: string | null
          actor_name?: string | null
          actor_type?: string
          ai_extraction?: Json
          availability?: string | null
          brand?: string | null
          canonical_key?: string | null
          category?: string | null
          city?: string | null
          condition?: string | null
          confidence?: number
          contact_consent_basis?: string
          contact_phone_last4?: string | null
          contact_summary?: Json
          contactability_level?: string
          country_code?: string
          created_at?: string
          currency?: string
          entity_id?: string | null
          evidence?: Json
          expires_at?: string | null
          has_whatsapp?: boolean
          id?: string
          intent?: string
          latitude?: number | null
          longitude?: number | null
          model?: string | null
          observed_at?: string
          photo_urls?: string[]
          price_max?: number | null
          price_min?: number | null
          primary_photo_url?: string | null
          product_name?: string | null
          quantity?: number | null
          raw_text?: string | null
          source_external_id?: string | null
          source_id?: string | null
          source_key?: string
          source_url?: string | null
          status?: string
          submitted_by?: string | null
          trust_score?: number
          unit?: string | null
          updated_at?: string
          whatsapp_phone_last4?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_external_commerce_signals_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "waouh_commerce_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_external_commerce_signals_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "waouh_discovery_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_external_invites: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          journey_id: string
          revoked_at: string | null
          token_hash: string
        }
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          journey_id: string
          revoked_at?: string | null
          token_hash: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          journey_id?: string
          revoked_at?: string | null
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_external_invites_journey_id_fkey"
            columns: ["journey_id"]
            isOneToOne: false
            referencedRelation: "waouh_opportunity_journeys"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_external_listings: {
        Row: {
          category: string | null
          city: string | null
          condition: string | null
          currency: string | null
          description: string | null
          id: string
          image_url: string | null
          matched_buyer_ids: string[] | null
          price: number | null
          promoted_article_id: string | null
          raw: Json | null
          scraped_at: string
          seller_name: string | null
          seller_phone: string | null
          seller_user_id: string | null
          source: string
          source_url: string
          status: string
          title: string | null
        }
        Insert: {
          category?: string | null
          city?: string | null
          condition?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          matched_buyer_ids?: string[] | null
          price?: number | null
          promoted_article_id?: string | null
          raw?: Json | null
          scraped_at?: string
          seller_name?: string | null
          seller_phone?: string | null
          seller_user_id?: string | null
          source: string
          source_url: string
          status?: string
          title?: string | null
        }
        Update: {
          category?: string | null
          city?: string | null
          condition?: string | null
          currency?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          matched_buyer_ids?: string[] | null
          price?: number | null
          promoted_article_id?: string | null
          raw?: Json | null
          scraped_at?: string
          seller_name?: string | null
          seller_phone?: string | null
          seller_user_id?: string | null
          source?: string
          source_url?: string
          status?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_external_listings_promoted_article_id_fkey"
            columns: ["promoted_article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_external_listings_seller_user_id_fkey"
            columns: ["seller_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_frontend_module_audit: {
        Row: {
          action: string
          actor_id: string | null
          after_state: Json | null
          before_state: Json | null
          created_at: string
          id: string
          module_key: string
        }
        Insert: {
          action?: string
          actor_id?: string | null
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          id?: string
          module_key: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          id?: string
          module_key?: string
        }
        Relationships: []
      }
      waouh_frontend_module_roles: {
        Row: {
          module_key: string
          role_id: string
        }
        Insert: {
          module_key: string
          role_id: string
        }
        Update: {
          module_key?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_frontend_module_roles_module_key_fkey"
            columns: ["module_key"]
            isOneToOne: false
            referencedRelation: "waouh_frontend_modules"
            referencedColumns: ["module_key"]
          },
          {
            foreignKeyName: "waouh_frontend_module_roles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_frontend_modules: {
        Row: {
          access_enabled: boolean
          automation_enabled: boolean
          enabled: boolean
          label: string
          metadata: Json
          module_key: string
          section: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          access_enabled?: boolean
          automation_enabled?: boolean
          enabled?: boolean
          label: string
          metadata?: Json
          module_key: string
          section: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          access_enabled?: boolean
          automation_enabled?: boolean
          enabled?: boolean
          label?: string
          metadata?: Json
          module_key?: string
          section?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      waouh_guardian_actions: {
        Row: {
          action: string
          finished_at: string | null
          id: string
          incident_id: string
          reason_code: string
          request_id: string
          started_at: string
          status: string
        }
        Insert: {
          action: string
          finished_at?: string | null
          id?: string
          incident_id: string
          reason_code?: string
          request_id: string
          started_at?: string
          status?: string
        }
        Update: {
          action?: string
          finished_at?: string | null
          id?: string
          incident_id?: string
          reason_code?: string
          request_id?: string
          started_at?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_guardian_actions_incident_id_fkey"
            columns: ["incident_id"]
            isOneToOne: false
            referencedRelation: "waouh_guardian_incidents"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_guardian_audit: {
        Row: {
          actor_id: string | null
          created_at: string
          details: Json
          event: string
          id: number
        }
        Insert: {
          actor_id?: string | null
          created_at?: string
          details?: Json
          event: string
          id?: never
        }
        Update: {
          actor_id?: string | null
          created_at?: string
          details?: Json
          event?: string
          id?: never
        }
        Relationships: []
      }
      waouh_guardian_client_events: {
        Row: {
          code: string
          created_at: string
          id: number
          platform: string
          surface: string
          user_id: string
        }
        Insert: {
          code: string
          created_at?: string
          id?: never
          platform: string
          surface: string
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          id?: never
          platform?: string
          surface?: string
          user_id?: string
        }
        Relationships: []
      }
      waouh_guardian_client_limits: {
        Row: {
          bucket: string
          count: number
          user_id: string
        }
        Insert: {
          bucket: string
          count: number
          user_id: string
        }
        Update: {
          bucket?: string
          count?: number
          user_id?: string
        }
        Relationships: []
      }
      waouh_guardian_components: {
        Row: {
          cause_code: string
          component: string
          details: Json
          failure_streak: number
          first_failure_at: string | null
          fresh_for_seconds: number
          last_healthy_at: string | null
          last_seen_at: string | null
          latency_ms: number | null
          observer: string
          recovery_streak: number
          status: string
        }
        Insert: {
          cause_code?: string
          component: string
          details?: Json
          failure_streak?: number
          first_failure_at?: string | null
          fresh_for_seconds: number
          last_healthy_at?: string | null
          last_seen_at?: string | null
          latency_ms?: number | null
          observer: string
          recovery_streak?: number
          status?: string
        }
        Update: {
          cause_code?: string
          component?: string
          details?: Json
          failure_streak?: number
          first_failure_at?: string | null
          fresh_for_seconds?: number
          last_healthy_at?: string | null
          last_seen_at?: string | null
          latency_ms?: number | null
          observer?: string
          recovery_streak?: number
          status?: string
        }
        Relationships: []
      }
      waouh_guardian_incidents: {
        Row: {
          cause_code: string
          component: string
          detected_at: string
          id: string
          last_seen_at: string
          notified_at: string | null
          notified_states: string[]
          recovery_notified_at: string | null
          resolution_code: string | null
          resolved_at: string | null
          severity: string
          status: string
        }
        Insert: {
          cause_code: string
          component: string
          detected_at?: string
          id?: string
          last_seen_at?: string
          notified_at?: string | null
          notified_states?: string[]
          recovery_notified_at?: string | null
          resolution_code?: string | null
          resolved_at?: string | null
          severity: string
          status?: string
        }
        Update: {
          cause_code?: string
          component?: string
          detected_at?: string
          id?: string
          last_seen_at?: string
          notified_at?: string | null
          notified_states?: string[]
          recovery_notified_at?: string | null
          resolution_code?: string | null
          resolved_at?: string | null
          severity?: string
          status?: string
        }
        Relationships: []
      }
      waouh_guardian_observations: {
        Row: {
          cause_code: string
          component: string
          latency_ms: number | null
          observed_at: string
          observer: string
          report_id: string
          status: string
        }
        Insert: {
          cause_code: string
          component: string
          latency_ms?: number | null
          observed_at: string
          observer: string
          report_id: string
          status: string
        }
        Update: {
          cause_code?: string
          component?: string
          latency_ms?: number | null
          observed_at?: string
          observer?: string
          report_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_guardian_observations_component_observer_fkey"
            columns: ["component", "observer"]
            isOneToOne: false
            referencedRelation: "waouh_guardian_components"
            referencedColumns: ["component", "observer"]
          },
        ]
      }
      waouh_guardian_settings: {
        Row: {
          activated_at: string | null
          alerts_enabled: boolean
          auto_repair_enabled: boolean
          id: boolean
          maintenance_until: string | null
          tick_lease_until: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          activated_at?: string | null
          alerts_enabled?: boolean
          auto_repair_enabled?: boolean
          id?: boolean
          maintenance_until?: string | null
          tick_lease_until?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          activated_at?: string | null
          alerts_enabled?: boolean
          auto_repair_enabled?: boolean
          id?: boolean
          maintenance_until?: string | null
          tick_lease_until?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      waouh_interests: {
        Row: {
          article_id: string
          buyer_profile_id: string | null
          buyer_user_id: string | null
          created_at: string
          id: string
          payload: Json | null
          seller_user_id: string | null
          source: string | null
          thread_id: string | null
        }
        Insert: {
          article_id: string
          buyer_profile_id?: string | null
          buyer_user_id?: string | null
          created_at?: string
          id?: string
          payload?: Json | null
          seller_user_id?: string | null
          source?: string | null
          thread_id?: string | null
        }
        Update: {
          article_id?: string
          buyer_profile_id?: string | null
          buyer_user_id?: string | null
          created_at?: string
          id?: string
          payload?: Json | null
          seller_user_id?: string | null
          source?: string | null
          thread_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_interests_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_journey_evidence_events: {
        Row: {
          article_id: string | null
          deal_id: string | null
          event_type: string
          evidence: Json
          id: number
          journey_id: string
          mandate_id: string | null
          negotiation_id: string | null
          owner_id: string
          previous_stage: string | null
          recorded_at: string
          stage: string
          thread_id: string | null
        }
        Insert: {
          article_id?: string | null
          deal_id?: string | null
          event_type: string
          evidence?: Json
          id?: never
          journey_id: string
          mandate_id?: string | null
          negotiation_id?: string | null
          owner_id: string
          previous_stage?: string | null
          recorded_at?: string
          stage: string
          thread_id?: string | null
        }
        Update: {
          article_id?: string | null
          deal_id?: string | null
          event_type?: string
          evidence?: Json
          id?: never
          journey_id?: string
          mandate_id?: string | null
          negotiation_id?: string | null
          owner_id?: string
          previous_stage?: string | null
          recorded_at?: string
          stage?: string
          thread_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_journey_evidence_events_journey_id_fkey"
            columns: ["journey_id"]
            isOneToOne: false
            referencedRelation: "waouh_opportunity_journeys"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_lid_phone_map: {
        Row: {
          created_at: string
          display_name: string | null
          id: string
          jid: string | null
          last_synced_at: string
          lid: string
          phone: string | null
          phone_e164: string | null
          pushname: string | null
          session: string | null
          source: string | null
        }
        Insert: {
          created_at?: string
          display_name?: string | null
          id?: string
          jid?: string | null
          last_synced_at?: string
          lid: string
          phone?: string | null
          phone_e164?: string | null
          pushname?: string | null
          session?: string | null
          source?: string | null
        }
        Update: {
          created_at?: string
          display_name?: string | null
          id?: string
          jid?: string | null
          last_synced_at?: string
          lid?: string
          phone?: string | null
          phone_e164?: string | null
          pushname?: string | null
          session?: string | null
          source?: string | null
        }
        Relationships: []
      }
      waouh_lid_sync_runs: {
        Row: {
          contacts_fetched: number | null
          contacts_mapped: number | null
          error: string | null
          finished_at: string | null
          id: string
          rows_backfilled: number | null
          session: string | null
          started_at: string | null
          status: string | null
        }
        Insert: {
          contacts_fetched?: number | null
          contacts_mapped?: number | null
          error?: string | null
          finished_at?: string | null
          id?: string
          rows_backfilled?: number | null
          session?: string | null
          started_at?: string | null
          status?: string | null
        }
        Update: {
          contacts_fetched?: number | null
          contacts_mapped?: number | null
          error?: string | null
          finished_at?: string | null
          id?: string
          rows_backfilled?: number | null
          session?: string | null
          started_at?: string | null
          status?: string | null
        }
        Relationships: []
      }
      waouh_market_snapshots: {
        Row: {
          average_amount: number | null
          canonical_key: string | null
          category: string | null
          city: string | null
          currency: string
          id: string
          max_amount: number | null
          median_amount: number | null
          min_amount: number | null
          observed_at: string
          owner_id: string | null
          query: string
          sample_count: number
          source_mix: Json
        }
        Insert: {
          average_amount?: number | null
          canonical_key?: string | null
          category?: string | null
          city?: string | null
          currency?: string
          id?: string
          max_amount?: number | null
          median_amount?: number | null
          min_amount?: number | null
          observed_at?: string
          owner_id?: string | null
          query: string
          sample_count?: number
          source_mix?: Json
        }
        Update: {
          average_amount?: number | null
          canonical_key?: string | null
          category?: string | null
          city?: string | null
          currency?: string
          id?: string
          max_amount?: number | null
          median_amount?: number | null
          min_amount?: number | null
          observed_at?: string
          owner_id?: string | null
          query?: string
          sample_count?: number
          source_mix?: Json
        }
        Relationships: []
      }
      waouh_media_assets: {
        Row: {
          alt_text: string | null
          article_id: string | null
          business_id: string | null
          created_at: string
          id: string
          media_type: string
          metadata: Json
          mime_type: string
          mission_id: string | null
          owner_id: string
          scan_status: string
          sha256: string | null
          size_bytes: number
          status: string
          storage_bucket: string
          storage_path: string
          updated_at: string
          visibility: string
        }
        Insert: {
          alt_text?: string | null
          article_id?: string | null
          business_id?: string | null
          created_at?: string
          id?: string
          media_type: string
          metadata?: Json
          mime_type: string
          mission_id?: string | null
          owner_id: string
          scan_status?: string
          sha256?: string | null
          size_bytes?: number
          status?: string
          storage_bucket: string
          storage_path: string
          updated_at?: string
          visibility?: string
        }
        Update: {
          alt_text?: string | null
          article_id?: string | null
          business_id?: string | null
          created_at?: string
          id?: string
          media_type?: string
          metadata?: Json
          mime_type?: string
          mission_id?: string | null
          owner_id?: string
          scan_status?: string
          sha256?: string | null
          size_bytes?: number
          status?: string
          storage_bucket?: string
          storage_path?: string
          updated_at?: string
          visibility?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_media_assets_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_media_assets_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_media_assets_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_missions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_messages: {
        Row: {
          article_id: string | null
          attachments: Json | null
          channel: string
          conversation_id: string | null
          created_at: string
          direction: string
          id: string
          meta: Json | null
          phone_number: string | null
          text: string
          thread_id: string | null
          user_id: string | null
          web_session_id: string | null
        }
        Insert: {
          article_id?: string | null
          attachments?: Json | null
          channel?: string
          conversation_id?: string | null
          created_at?: string
          direction: string
          id?: string
          meta?: Json | null
          phone_number?: string | null
          text: string
          thread_id?: string | null
          user_id?: string | null
          web_session_id?: string | null
        }
        Update: {
          article_id?: string | null
          attachments?: Json | null
          channel?: string
          conversation_id?: string | null
          created_at?: string
          direction?: string
          id?: string
          meta?: Json | null
          phone_number?: string | null
          text?: string
          thread_id?: string | null
          user_id?: string | null
          web_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "waouh_conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_mission_dossier_events: {
        Row: {
          data: Json
          dossier_id: string
          entity_id: string | null
          entity_type: string
          event_key: string
          event_type: string
          id: number
          occurred_at: string
          owner_id: string
        }
        Insert: {
          data?: Json
          dossier_id: string
          entity_id?: string | null
          entity_type: string
          event_key: string
          event_type: string
          id?: never
          occurred_at?: string
          owner_id: string
        }
        Update: {
          data?: Json
          dossier_id?: string
          entity_id?: string | null
          entity_type?: string
          event_key?: string
          event_type?: string
          id?: never
          occurred_at?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_mission_dossier_events_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "waouh_mission_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_mission_dossier_links: {
        Row: {
          dossier_id: string
          entity_id: string
          entity_type: string
          owner_id: string
        }
        Insert: {
          dossier_id: string
          entity_id: string
          entity_type: string
          owner_id: string
        }
        Update: {
          dossier_id?: string
          entity_id?: string
          entity_type?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_mission_dossier_links_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "waouh_mission_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_mission_dossiers: {
        Row: {
          created_at: string
          goal: string
          id: string
          mode: string
          owner_id: string
          request_key: string
        }
        Insert: {
          created_at?: string
          goal: string
          id?: string
          mode: string
          owner_id: string
          request_key: string
        }
        Update: {
          created_at?: string
          goal?: string
          id?: string
          mode?: string
          owner_id?: string
          request_key?: string
        }
        Relationships: []
      }
      waouh_mission_field_proofs: {
        Row: {
          dossier_id: string
          expires_at: string | null
          field: string
          fingerprint: string
          id: number
          method: string
          observed_at: string | null
          owner_id: string
          quote: string | null
          recorded_at: string
          source_ref: string
          source_url: string | null
          state: string
          subject_ref: string
          value: Json | null
        }
        Insert: {
          dossier_id: string
          expires_at?: string | null
          field: string
          fingerprint: string
          id?: never
          method: string
          observed_at?: string | null
          owner_id: string
          quote?: string | null
          recorded_at?: string
          source_ref: string
          source_url?: string | null
          state: string
          subject_ref: string
          value?: Json | null
        }
        Update: {
          dossier_id?: string
          expires_at?: string | null
          field?: string
          fingerprint?: string
          id?: never
          method?: string
          observed_at?: string | null
          owner_id?: string
          quote?: string | null
          recorded_at?: string
          source_ref?: string
          source_url?: string | null
          state?: string
          subject_ref?: string
          value?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_mission_field_proofs_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "waouh_mission_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_mission_usage: {
        Row: {
          actual_cost: number | null
          created_at: string
          currency: string | null
          dossier_id: string
          id: string
          operation: string
          owner_id: string
          provider: string
          receipt_ref: string | null
          units: number
        }
        Insert: {
          actual_cost?: number | null
          created_at?: string
          currency?: string | null
          dossier_id: string
          id?: string
          operation: string
          owner_id: string
          provider: string
          receipt_ref?: string | null
          units: number
        }
        Update: {
          actual_cost?: number | null
          created_at?: string
          currency?: string | null
          dossier_id?: string
          id?: string
          operation?: string
          owner_id?: string
          provider?: string
          receipt_ref?: string | null
          units?: number
        }
        Relationships: [
          {
            foreignKeyName: "waouh_mission_usage_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "waouh_mission_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_module_revision: {
        Row: {
          id: number
          revision: number
        }
        Insert: {
          id: number
          revision?: number
        }
        Update: {
          id?: number
          revision?: number
        }
        Relationships: []
      }
      waouh_negotiations: {
        Row: {
          article_id: string | null
          buyer_user_id: string | null
          closed_at: string | null
          contact_shared_at: string | null
          created_at: string
          id: string
          last_actor: string | null
          last_offer_price: number | null
          match_id: string | null
          meta: Json
          seller_user_id: string | null
          state: string
          thread_id: string | null
          transaction_id: string | null
          updated_at: string
        }
        Insert: {
          article_id?: string | null
          buyer_user_id?: string | null
          closed_at?: string | null
          contact_shared_at?: string | null
          created_at?: string
          id?: string
          last_actor?: string | null
          last_offer_price?: number | null
          match_id?: string | null
          meta?: Json
          seller_user_id?: string | null
          state?: string
          thread_id?: string | null
          transaction_id?: string | null
          updated_at?: string
        }
        Update: {
          article_id?: string | null
          buyer_user_id?: string | null
          closed_at?: string | null
          contact_shared_at?: string | null
          created_at?: string
          id?: string
          last_actor?: string | null
          last_offer_price?: number | null
          match_id?: string | null
          meta?: Json
          seller_user_id?: string | null
          state?: string
          thread_id?: string | null
          transaction_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_negotiations_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_negotiations_buyer_user_id_fkey"
            columns: ["buyer_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_negotiations_match_id_fkey"
            columns: ["match_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_matches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_negotiations_seller_user_id_fkey"
            columns: ["seller_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_negotiations_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_nexus_matches: {
        Row: {
          article_id: string
          availability_score: number
          buyer_auth_id: string | null
          buyer_profile_id: string
          created_at: string
          freshness_score: number
          id: string
          last_evaluated_at: string
          location_score: number
          price_score: number
          reasons: Json
          relevance_score: number
          seller_auth_id: string | null
          source: string
          status: string
          total_score: number
          trust_score: number
          updated_at: string
        }
        Insert: {
          article_id: string
          availability_score?: number
          buyer_auth_id?: string | null
          buyer_profile_id: string
          created_at?: string
          freshness_score?: number
          id?: string
          last_evaluated_at?: string
          location_score?: number
          price_score?: number
          reasons?: Json
          relevance_score?: number
          seller_auth_id?: string | null
          source?: string
          status?: string
          total_score?: number
          trust_score?: number
          updated_at?: string
        }
        Update: {
          article_id?: string
          availability_score?: number
          buyer_auth_id?: string | null
          buyer_profile_id?: string
          created_at?: string
          freshness_score?: number
          id?: string
          last_evaluated_at?: string
          location_score?: number
          price_score?: number
          reasons?: Json
          relevance_score?: number
          seller_auth_id?: string | null
          source?: string
          status?: string
          total_score?: number
          trust_score?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_nexus_matches_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_nexus_matches_buyer_profile_id_fkey"
            columns: ["buyer_profile_id"]
            isOneToOne: false
            referencedRelation: "waouh_buyer_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_nexus_preferences: {
        Row: {
          auto_negotiate: boolean
          availability_weight: number
          contact_mode: string
          created_at: string
          freshness_weight: number
          location_weight: number
          max_auto_discount_percent: number | null
          metadata: Json
          mode: string
          owner_id: string
          preferred_city: string | null
          price_weight: number
          relevance_weight: number
          trust_weight: number
          updated_at: string
        }
        Insert: {
          auto_negotiate?: boolean
          availability_weight?: number
          contact_mode?: string
          created_at?: string
          freshness_weight?: number
          location_weight?: number
          max_auto_discount_percent?: number | null
          metadata?: Json
          mode?: string
          owner_id: string
          preferred_city?: string | null
          price_weight?: number
          relevance_weight?: number
          trust_weight?: number
          updated_at?: string
        }
        Update: {
          auto_negotiate?: boolean
          availability_weight?: number
          contact_mode?: string
          created_at?: string
          freshness_weight?: number
          location_weight?: number
          max_auto_discount_percent?: number | null
          metadata?: Json
          mode?: string
          owner_id?: string
          preferred_city?: string | null
          price_weight?: number
          relevance_weight?: number
          trust_weight?: number
          updated_at?: string
        }
        Relationships: []
      }
      waouh_notifications: {
        Row: {
          article_id: string | null
          channel: string | null
          conversation_id: string | null
          dedupe_key: string | null
          delivered_at: string | null
          delivery_status: string | null
          id: string
          notification_type: string
          opened: boolean
          payload: Json | null
          photos: string[] | null
          push_sent_at: string | null
          read_at: string | null
          sent_at: string
          thread_id: string | null
          user_id: string
          web_session_id: string | null
        }
        Insert: {
          article_id?: string | null
          channel?: string | null
          conversation_id?: string | null
          dedupe_key?: string | null
          delivered_at?: string | null
          delivery_status?: string | null
          id?: string
          notification_type: string
          opened?: boolean
          payload?: Json | null
          photos?: string[] | null
          push_sent_at?: string | null
          read_at?: string | null
          sent_at?: string
          thread_id?: string | null
          user_id: string
          web_session_id?: string | null
        }
        Update: {
          article_id?: string | null
          channel?: string | null
          conversation_id?: string | null
          dedupe_key?: string | null
          delivered_at?: string | null
          delivery_status?: string | null
          id?: string
          notification_type?: string
          opened?: boolean
          payload?: Json | null
          photos?: string[] | null
          push_sent_at?: string | null
          read_at?: string | null
          sent_at?: string
          thread_id?: string | null
          user_id?: string
          web_session_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_notifications_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_notifications_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_offer_events: {
        Row: {
          actor_id: string | null
          buyer_id: string
          created_at: string
          event_type: string
          id: string
          offer_id: string
          payload: Json
          seller_id: string
        }
        Insert: {
          actor_id?: string | null
          buyer_id: string
          created_at?: string
          event_type: string
          id?: string
          offer_id: string
          payload?: Json
          seller_id: string
        }
        Update: {
          actor_id?: string | null
          buyer_id?: string
          created_at?: string
          event_type?: string
          id?: string
          offer_id?: string
          payload?: Json
          seller_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_offer_events_offer_id_fkey"
            columns: ["offer_id"]
            isOneToOne: false
            referencedRelation: "waouh_signed_offers"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_opportunity_events: {
        Row: {
          contactability_level: string | null
          created_at: string
          event_type: string
          from_state: string | null
          id: string
          journey_id: string
          owner_id: string
          payload: Json
          to_state: string | null
        }
        Insert: {
          contactability_level?: string | null
          created_at?: string
          event_type: string
          from_state?: string | null
          id?: string
          journey_id: string
          owner_id: string
          payload?: Json
          to_state?: string | null
        }
        Update: {
          contactability_level?: string | null
          created_at?: string
          event_type?: string
          from_state?: string | null
          id?: string
          journey_id?: string
          owner_id?: string
          payload?: Json
          to_state?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_opportunity_events_journey_id_fkey"
            columns: ["journey_id"]
            isOneToOne: false
            referencedRelation: "waouh_opportunity_journeys"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_opportunity_journeys: {
        Row: {
          actionability_score: number
          actor_name: string | null
          article_id: string | null
          avatar_message: string | null
          city: string | null
          completed_at: string | null
          contact_channel: string | null
          contact_id: string | null
          contact_last4: string | null
          contact_pack: Json
          contactability_level: string
          created_at: string
          deal_id: string | null
          dossier_id: string | null
          entity_id: string | null
          fabric_id: string
          id: string
          last_action: string | null
          last_activity_at: string | null
          last_contact_at: string | null
          last_message: string | null
          last_response_at: string | null
          mandate_id: string | null
          masked_contact: Json | null
          metadata: Json
          mode: string
          negotiation_id: string | null
          next_action: string | null
          next_best_action: string
          owner_id: string
          progress: number | null
          proposed_amount: number | null
          readiness_level: string
          readiness_score: number
          source_key: string | null
          source_url: string | null
          stage: string | null
          started_at: string | null
          state: string
          subject: string | null
          target_waouh_user_id: string | null
          thread_id: string | null
          timeline: Json | null
          title: string
          updated_at: string
        }
        Insert: {
          actionability_score?: number
          actor_name?: string | null
          article_id?: string | null
          avatar_message?: string | null
          city?: string | null
          completed_at?: string | null
          contact_channel?: string | null
          contact_id?: string | null
          contact_last4?: string | null
          contact_pack?: Json
          contactability_level?: string
          created_at?: string
          deal_id?: string | null
          dossier_id?: string | null
          entity_id?: string | null
          fabric_id: string
          id?: string
          last_action?: string | null
          last_activity_at?: string | null
          last_contact_at?: string | null
          last_message?: string | null
          last_response_at?: string | null
          mandate_id?: string | null
          masked_contact?: Json | null
          metadata?: Json
          mode: string
          negotiation_id?: string | null
          next_action?: string | null
          next_best_action?: string
          owner_id: string
          progress?: number | null
          proposed_amount?: number | null
          readiness_level?: string
          readiness_score?: number
          source_key?: string | null
          source_url?: string | null
          stage?: string | null
          started_at?: string | null
          state?: string
          subject?: string | null
          target_waouh_user_id?: string | null
          thread_id?: string | null
          timeline?: Json | null
          title: string
          updated_at?: string
        }
        Update: {
          actionability_score?: number
          actor_name?: string | null
          article_id?: string | null
          avatar_message?: string | null
          city?: string | null
          completed_at?: string | null
          contact_channel?: string | null
          contact_id?: string | null
          contact_last4?: string | null
          contact_pack?: Json
          contactability_level?: string
          created_at?: string
          deal_id?: string | null
          dossier_id?: string | null
          entity_id?: string | null
          fabric_id?: string
          id?: string
          last_action?: string | null
          last_activity_at?: string | null
          last_contact_at?: string | null
          last_message?: string | null
          last_response_at?: string | null
          mandate_id?: string | null
          masked_contact?: Json | null
          metadata?: Json
          mode?: string
          negotiation_id?: string | null
          next_action?: string | null
          next_best_action?: string
          owner_id?: string
          progress?: number | null
          proposed_amount?: number | null
          readiness_level?: string
          readiness_score?: number
          source_key?: string | null
          source_url?: string | null
          stage?: string | null
          started_at?: string | null
          state?: string
          subject?: string | null
          target_waouh_user_id?: string | null
          thread_id?: string | null
          timeline?: Json | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_opportunity_journeys_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_opportunity_journeys_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "waouh_entity_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_opportunity_journeys_deal_id_fkey"
            columns: ["deal_id"]
            isOneToOne: false
            referencedRelation: "waouh_deals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_opportunity_journeys_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "waouh_mission_dossiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_opportunity_journeys_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "waouh_commerce_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_opportunity_journeys_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "waouh_avatar_mandates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_opportunity_journeys_negotiation_id_fkey"
            columns: ["negotiation_id"]
            isOneToOne: false
            referencedRelation: "waouh_negotiations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_opportunity_journeys_target_waouh_user_id_fkey"
            columns: ["target_waouh_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_opportunity_journeys_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_outbound_queue: {
        Row: {
          attempts: number
          channel: string
          circuit_open_until: string | null
          created_at: string
          dedupe_key: string | null
          event_type: string | null
          id: string
          image_url: string | null
          last_error: string | null
          max_attempts: number
          message_id: string | null
          next_attempt_at: string | null
          payload: Json
          read_at: string | null
          sent_at: string | null
          status: string
          template: string
          to_phone: string | null
          to_user_id: string | null
          transaction_id: string | null
          updated_at: string
          web_session_id: string | null
        }
        Insert: {
          attempts?: number
          channel?: string
          circuit_open_until?: string | null
          created_at?: string
          dedupe_key?: string | null
          event_type?: string | null
          id?: string
          image_url?: string | null
          last_error?: string | null
          max_attempts?: number
          message_id?: string | null
          next_attempt_at?: string | null
          payload?: Json
          read_at?: string | null
          sent_at?: string | null
          status?: string
          template: string
          to_phone?: string | null
          to_user_id?: string | null
          transaction_id?: string | null
          updated_at?: string
          web_session_id?: string | null
        }
        Update: {
          attempts?: number
          channel?: string
          circuit_open_until?: string | null
          created_at?: string
          dedupe_key?: string | null
          event_type?: string | null
          id?: string
          image_url?: string | null
          last_error?: string | null
          max_attempts?: number
          message_id?: string | null
          next_attempt_at?: string | null
          payload?: Json
          read_at?: string | null
          sent_at?: string | null
          status?: string
          template?: string
          to_phone?: string | null
          to_user_id?: string | null
          transaction_id?: string | null
          updated_at?: string
          web_session_id?: string | null
        }
        Relationships: []
      }
      waouh_partner_activity: {
        Row: {
          actor_id: string | null
          business_id: string | null
          created_at: string
          event_type: Database["public"]["Enums"]["waouh_partner_activity_type"]
          id: string
          metadata: Json | null
          partner_id: string
          product_id: string | null
          sale_id: string | null
          title: string | null
        }
        Insert: {
          actor_id?: string | null
          business_id?: string | null
          created_at?: string
          event_type: Database["public"]["Enums"]["waouh_partner_activity_type"]
          id?: string
          metadata?: Json | null
          partner_id: string
          product_id?: string | null
          sale_id?: string | null
          title?: string | null
        }
        Update: {
          actor_id?: string | null
          business_id?: string | null
          created_at?: string
          event_type?: Database["public"]["Enums"]["waouh_partner_activity_type"]
          id?: string
          metadata?: Json | null
          partner_id?: string
          product_id?: string | null
          sale_id?: string | null
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_partner_activity_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_partner_activity_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_partner_activity_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_partner_activity_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_partner_activity_sale_id_fkey"
            columns: ["sale_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_sales"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_partner_audit_log: {
        Row: {
          action: string
          admin_id: string | null
          created_at: string
          id: string
          partner_id: string
          payload: Json | null
          reason: string | null
        }
        Insert: {
          action: string
          admin_id?: string | null
          created_at?: string
          id?: string
          partner_id: string
          payload?: Json | null
          reason?: string | null
        }
        Update: {
          action?: string
          admin_id?: string | null
          created_at?: string
          id?: string
          partner_id?: string
          payload?: Json | null
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_partner_audit_log_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_partner_audit_log_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_partner_businesses: {
        Row: {
          adresse_complete: string | null
          categorie: string | null
          code_court: string | null
          created_at: string
          description: string | null
          email: string | null
          geohash: string | null
          gerant_nom: string | null
          gerant_role: string | null
          horaires: Json | null
          id: string
          langues_parlees: string[] | null
          lat: number | null
          lng: number | null
          mobile_money_number: string | null
          mobile_money_operator: string | null
          nom_entreprise: string
          note_qualite: number | null
          partner_id: string
          photo_principale: string | null
          photos: string[] | null
          quartier: string | null
          site_web: string | null
          sous_categorie: string | null
          statut: string | null
          tags: string[] | null
          telephone: string | null
          updated_at: string
          verifie_admin: boolean | null
          ville: string | null
          whatsapp: string | null
        }
        Insert: {
          adresse_complete?: string | null
          categorie?: string | null
          code_court?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          geohash?: string | null
          gerant_nom?: string | null
          gerant_role?: string | null
          horaires?: Json | null
          id?: string
          langues_parlees?: string[] | null
          lat?: number | null
          lng?: number | null
          mobile_money_number?: string | null
          mobile_money_operator?: string | null
          nom_entreprise: string
          note_qualite?: number | null
          partner_id: string
          photo_principale?: string | null
          photos?: string[] | null
          quartier?: string | null
          site_web?: string | null
          sous_categorie?: string | null
          statut?: string | null
          tags?: string[] | null
          telephone?: string | null
          updated_at?: string
          verifie_admin?: boolean | null
          ville?: string | null
          whatsapp?: string | null
        }
        Update: {
          adresse_complete?: string | null
          categorie?: string | null
          code_court?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          geohash?: string | null
          gerant_nom?: string | null
          gerant_role?: string | null
          horaires?: Json | null
          id?: string
          langues_parlees?: string[] | null
          lat?: number | null
          lng?: number | null
          mobile_money_number?: string | null
          mobile_money_operator?: string | null
          nom_entreprise?: string
          note_qualite?: number | null
          partner_id?: string
          photo_principale?: string | null
          photos?: string[] | null
          quartier?: string | null
          site_web?: string | null
          sous_categorie?: string | null
          statut?: string | null
          tags?: string[] | null
          telephone?: string | null
          updated_at?: string
          verifie_admin?: boolean | null
          ville?: string | null
          whatsapp?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_partner_businesses_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_partner_businesses_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_partner_payouts: {
        Row: {
          created_at: string
          id: string
          mobile_money_ref: string | null
          montant_total: number
          nb_ventes: number
          notes: string | null
          paid_at: string | null
          partner_id: string
          paye_par: string | null
          payment_proof_url: string | null
          periode_debut: string
          periode_fin: string
          statut: string
        }
        Insert: {
          created_at?: string
          id?: string
          mobile_money_ref?: string | null
          montant_total: number
          nb_ventes?: number
          notes?: string | null
          paid_at?: string | null
          partner_id: string
          paye_par?: string | null
          payment_proof_url?: string | null
          periode_debut: string
          periode_fin: string
          statut?: string
        }
        Update: {
          created_at?: string
          id?: string
          mobile_money_ref?: string | null
          montant_total?: number
          nb_ventes?: number
          notes?: string | null
          paid_at?: string | null
          partner_id?: string
          paye_par?: string | null
          payment_proof_url?: string | null
          periode_debut?: string
          periode_fin?: string
          statut?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_partner_payouts_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_partner_payouts_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_partner_permissions: {
        Row: {
          created_at: string
          granted_by: string | null
          id: string
          partner_id: string
          permission: Database["public"]["Enums"]["waouh_partner_permission"]
        }
        Insert: {
          created_at?: string
          granted_by?: string | null
          id?: string
          partner_id: string
          permission: Database["public"]["Enums"]["waouh_partner_permission"]
        }
        Update: {
          created_at?: string
          granted_by?: string | null
          id?: string
          partner_id?: string
          permission?: Database["public"]["Enums"]["waouh_partner_permission"]
        }
        Relationships: [
          {
            foreignKeyName: "waouh_partner_permissions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_partner_permissions_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_partner_products: {
        Row: {
          business_id: string
          categorie: string | null
          created_at: string
          derniere_maj: string | null
          description: string | null
          devise: string | null
          disponible: boolean | null
          id: string
          nom: string
          partner_id: string
          photos: string[] | null
          prix_max: number | null
          prix_min: number | null
          stock_estime: number | null
          stock_last_updated_at: string | null
          stock_minimum: number
          stock_target: number | null
          tags: string[] | null
          unite: string | null
          updated_at: string
        }
        Insert: {
          business_id: string
          categorie?: string | null
          created_at?: string
          derniere_maj?: string | null
          description?: string | null
          devise?: string | null
          disponible?: boolean | null
          id?: string
          nom: string
          partner_id: string
          photos?: string[] | null
          prix_max?: number | null
          prix_min?: number | null
          stock_estime?: number | null
          stock_last_updated_at?: string | null
          stock_minimum?: number
          stock_target?: number | null
          tags?: string[] | null
          unite?: string | null
          updated_at?: string
        }
        Update: {
          business_id?: string
          categorie?: string | null
          created_at?: string
          derniere_maj?: string | null
          description?: string | null
          devise?: string | null
          disponible?: boolean | null
          id?: string
          nom?: string
          partner_id?: string
          photos?: string[] | null
          prix_max?: number | null
          prix_min?: number | null
          stock_estime?: number | null
          stock_last_updated_at?: string | null
          stock_minimum?: number
          stock_target?: number | null
          tags?: string[] | null
          unite?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_partner_products_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_partner_products_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_partner_products_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_partner_sales: {
        Row: {
          business_id: string | null
          buyer_phone: string | null
          commission_partner: number
          commission_plateforme: number
          created_at: string
          date_paiement_commission: string | null
          date_vente: string
          id: string
          montant_vente: number
          partner_id: string
          payout_id: string | null
          product_id: string | null
          source: string | null
          statut: string
          transaction_id: string | null
        }
        Insert: {
          business_id?: string | null
          buyer_phone?: string | null
          commission_partner: number
          commission_plateforme: number
          created_at?: string
          date_paiement_commission?: string | null
          date_vente?: string
          id?: string
          montant_vente: number
          partner_id: string
          payout_id?: string | null
          product_id?: string | null
          source?: string | null
          statut?: string
          transaction_id?: string | null
        }
        Update: {
          business_id?: string | null
          buyer_phone?: string | null
          commission_partner?: number
          commission_plateforme?: number
          created_at?: string
          date_paiement_commission?: string | null
          date_vente?: string
          id?: string
          montant_vente?: number
          partner_id?: string
          payout_id?: string | null
          product_id?: string | null
          source?: string | null
          statut?: string
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_partner_sales_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_partner_sales_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_partner_sales_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_partner_sales_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_partner_sales_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "waouh_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_partner_stock_movements: {
        Row: {
          balance_after: number
          balance_before: number
          created_at: string
          id: string
          metadata: Json
          movement_type: string
          note: string | null
          partner_id: string
          product_id: string
          quantity: number
          reason: string | null
          source: string
          user_id: string
        }
        Insert: {
          balance_after: number
          balance_before: number
          created_at?: string
          id?: string
          metadata?: Json
          movement_type: string
          note?: string | null
          partner_id: string
          product_id: string
          quantity: number
          reason?: string | null
          source?: string
          user_id: string
        }
        Update: {
          balance_after?: number
          balance_before?: number
          created_at?: string
          id?: string
          metadata?: Json
          movement_type?: string
          note?: string | null
          partner_id?: string
          product_id?: string
          quantity?: number
          reason?: string | null
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_partner_stock_movements_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_partner_stock_movements_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_partner_stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_products"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_partners: {
        Row: {
          code_partenaire: string
          created_at: string
          date_activation: string | null
          email: string | null
          id: string
          kyc_doc_url: string | null
          kyc_verified: boolean | null
          mobile_money_number: string | null
          mobile_money_operator: string | null
          niveau: string | null
          nom: string
          notes_admin: string | null
          pays: string | null
          statut: string
          telephone: string | null
          updated_at: string
          user_id: string
          ville: string | null
          whatsapp: string | null
        }
        Insert: {
          code_partenaire: string
          created_at?: string
          date_activation?: string | null
          email?: string | null
          id?: string
          kyc_doc_url?: string | null
          kyc_verified?: boolean | null
          mobile_money_number?: string | null
          mobile_money_operator?: string | null
          niveau?: string | null
          nom: string
          notes_admin?: string | null
          pays?: string | null
          statut?: string
          telephone?: string | null
          updated_at?: string
          user_id: string
          ville?: string | null
          whatsapp?: string | null
        }
        Update: {
          code_partenaire?: string
          created_at?: string
          date_activation?: string | null
          email?: string | null
          id?: string
          kyc_doc_url?: string | null
          kyc_verified?: boolean | null
          mobile_money_number?: string | null
          mobile_money_operator?: string | null
          niveau?: string | null
          nom?: string
          notes_admin?: string | null
          pays?: string | null
          statut?: string
          telephone?: string | null
          updated_at?: string
          user_id?: string
          ville?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      waouh_payments: {
        Row: {
          amount: number
          created_at: string
          error_message: string | null
          id: string
          msisdn: string
          operator: string
          payment_type: string
          qosic_response: Json | null
          qosic_transref: string | null
          status: string
          transaction_id: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          error_message?: string | null
          id?: string
          msisdn: string
          operator: string
          payment_type?: string
          qosic_response?: Json | null
          qosic_transref?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          error_message?: string | null
          id?: string
          msisdn?: string
          operator?: string
          payment_type?: string
          qosic_response?: Json | null
          qosic_transref?: string | null
          status?: string
          transaction_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_payments_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "waouh_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_persistent_intents: {
        Row: {
          budget_max: number | null
          city: string | null
          created_at: string
          expires_at: string | null
          id: string
          last_actionable_count: number
          last_result_count: number
          last_scan_at: string | null
          mandate_id: string | null
          metadata: Json
          min_actionability_score: number
          min_match_score: number
          mode: string
          next_scan_at: string
          owner_id: string
          query_text: string
          scan_interval_minutes: number
          status: string
          updated_at: string
        }
        Insert: {
          budget_max?: number | null
          city?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          last_actionable_count?: number
          last_result_count?: number
          last_scan_at?: string | null
          mandate_id?: string | null
          metadata?: Json
          min_actionability_score?: number
          min_match_score?: number
          mode: string
          next_scan_at?: string
          owner_id: string
          query_text: string
          scan_interval_minutes?: number
          status?: string
          updated_at?: string
        }
        Update: {
          budget_max?: number | null
          city?: string | null
          created_at?: string
          expires_at?: string | null
          id?: string
          last_actionable_count?: number
          last_result_count?: number
          last_scan_at?: string | null
          mandate_id?: string | null
          metadata?: Json
          min_actionability_score?: number
          min_match_score?: number
          mode?: string
          next_scan_at?: string
          owner_id?: string
          query_text?: string
          scan_interval_minutes?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_persistent_intents_mandate_id_fkey"
            columns: ["mandate_id"]
            isOneToOne: false
            referencedRelation: "waouh_avatar_mandates"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_pipeline_events: {
        Row: {
          created_at: string
          details: Json | null
          id: string
          signal_id: string | null
          status: string
          step: string
        }
        Insert: {
          created_at?: string
          details?: Json | null
          id?: string
          signal_id?: string | null
          status: string
          step: string
        }
        Update: {
          created_at?: string
          details?: Json | null
          id?: string
          signal_id?: string | null
          status?: string
          step?: string
        }
        Relationships: []
      }
      waouh_presence_audit_log: {
        Row: {
          action: string
          actor_user_id: string | null
          created_at: string
          details: Json
          entity_id: string | null
          entity_type: string
          id: string
          site_id: string | null
        }
        Insert: {
          action: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json
          entity_id?: string | null
          entity_type: string
          id?: string
          site_id?: string | null
        }
        Update: {
          action?: string
          actor_user_id?: string | null
          created_at?: string
          details?: Json
          entity_id?: string | null
          entity_type?: string
          id?: string
          site_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_presence_audit_log_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_presence_events: {
        Row: {
          accuracy_meters: number | null
          action: string
          actor_user_id: string | null
          distance_meters: number | null
          id: string
          inside_radius: boolean | null
          latitude: number | null
          longitude: number | null
          member_id: string | null
          metadata: Json
          occurred_at: string
          request_id: string | null
          site_id: string
          source: string
          token_id: string | null
          user_id: string
        }
        Insert: {
          accuracy_meters?: number | null
          action: string
          actor_user_id?: string | null
          distance_meters?: number | null
          id?: string
          inside_radius?: boolean | null
          latitude?: number | null
          longitude?: number | null
          member_id?: string | null
          metadata?: Json
          occurred_at?: string
          request_id?: string | null
          site_id: string
          source?: string
          token_id?: string | null
          user_id: string
        }
        Update: {
          accuracy_meters?: number | null
          action?: string
          actor_user_id?: string | null
          distance_meters?: number | null
          id?: string
          inside_radius?: boolean | null
          latitude?: number | null
          longitude?: number | null
          member_id?: string | null
          metadata?: Json
          occurred_at?: string
          request_id?: string | null
          site_id?: string
          source?: string
          token_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_presence_events_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_presence_events_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_presence_events_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_qr_tokens"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_presence_members: {
        Row: {
          created_at: string
          display_name: string
          employee_code: string
          id: string
          member_email: string | null
          member_phone: string | null
          member_user_id: string | null
          pin_hash: string | null
          role: string
          site_id: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_name: string
          employee_code: string
          id?: string
          member_email?: string | null
          member_phone?: string | null
          member_user_id?: string | null
          pin_hash?: string | null
          role?: string
          site_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          employee_code?: string
          id?: string
          member_email?: string | null
          member_phone?: string | null
          member_user_id?: string | null
          pin_hash?: string | null
          role?: string
          site_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_presence_members_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_presence_notification_log: {
        Row: {
          created_at: string
          detail: string | null
          event_id: string
          id: string
          recipient_msisdn: string | null
          session_name: string | null
          site_id: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          detail?: string | null
          event_id: string
          id?: string
          recipient_msisdn?: string | null
          session_name?: string | null
          site_id: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          detail?: string | null
          event_id?: string
          id?: string
          recipient_msisdn?: string | null
          session_name?: string | null
          site_id?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_presence_notification_log_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: true
            referencedRelation: "waouh_presence_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_presence_notification_log_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_presence_pin_attempts: {
        Row: {
          client_hash: string
          employee_code: string
          failed_at: string
          id: string
          site_id: string
        }
        Insert: {
          client_hash: string
          employee_code: string
          failed_at?: string
          id?: string
          site_id: string
        }
        Update: {
          client_hash?: string
          employee_code?: string
          failed_at?: string
          id?: string
          site_id?: string
        }
        Relationships: []
      }
      waouh_presence_qr_tokens: {
        Row: {
          created_at: string
          created_by: string
          expires_at: string
          id: string
          revoked_at: string | null
          site_id: string
          token_hash: string
          use_count: number
          use_limit: number
        }
        Insert: {
          created_at?: string
          created_by: string
          expires_at: string
          id?: string
          revoked_at?: string | null
          site_id: string
          token_hash: string
          use_count?: number
          use_limit?: number
        }
        Update: {
          created_at?: string
          created_by?: string
          expires_at?: string
          id?: string
          revoked_at?: string | null
          site_id?: string
          token_hash?: string
          use_count?: number
          use_limit?: number
        }
        Relationships: [
          {
            foreignKeyName: "waouh_presence_qr_tokens_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_presence_sessions: {
        Row: {
          break_seconds: number
          break_started_at: string | null
          check_in_at: string
          check_in_event_id: string
          check_out_at: string | null
          check_out_event_id: string | null
          created_at: string
          id: string
          member_id: string | null
          site_id: string
          status: string
          updated_at: string
          user_id: string
          work_date: string
        }
        Insert: {
          break_seconds?: number
          break_started_at?: string | null
          check_in_at?: string
          check_in_event_id: string
          check_out_at?: string | null
          check_out_event_id?: string | null
          created_at?: string
          id?: string
          member_id?: string | null
          site_id: string
          status?: string
          updated_at?: string
          user_id: string
          work_date?: string
        }
        Update: {
          break_seconds?: number
          break_started_at?: string | null
          check_in_at?: string
          check_in_event_id?: string
          check_out_at?: string | null
          check_out_event_id?: string | null
          created_at?: string
          id?: string
          member_id?: string | null
          site_id?: string
          status?: string
          updated_at?: string
          user_id?: string
          work_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_presence_sessions_check_in_event_id_fkey"
            columns: ["check_in_event_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_presence_sessions_check_out_event_id_fkey"
            columns: ["check_out_event_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_presence_sessions_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_presence_sessions_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_presence_sites"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_presence_sites: {
        Row: {
          active: boolean
          address: string | null
          created_at: string
          id: string
          latitude: number
          longitude: number
          max_accuracy_meters: number
          name: string
          radius_meters: number
          require_employee_code: boolean
          require_geolocation: boolean
          require_pin: boolean
          responsible_whatsapp: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active?: boolean
          address?: string | null
          created_at?: string
          id?: string
          latitude: number
          longitude: number
          max_accuracy_meters?: number
          name: string
          radius_meters?: number
          require_employee_code?: boolean
          require_geolocation?: boolean
          require_pin?: boolean
          responsible_whatsapp?: string | null
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active?: boolean
          address?: string | null
          created_at?: string
          id?: string
          latitude?: number
          longitude?: number
          max_accuracy_meters?: number
          name?: string
          radius_meters?: number
          require_employee_code?: boolean
          require_geolocation?: boolean
          require_pin?: boolean
          responsible_whatsapp?: string | null
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      waouh_price_observations: {
        Row: {
          amount: number
          article_id: string | null
          available: boolean
          created_at: string
          currency: string
          evidence: Json
          id: string
          observed_at: string
          owner_id: string
          previous_amount: number | null
          source: string
          source_url: string | null
          watchlist_id: string
        }
        Insert: {
          amount: number
          article_id?: string | null
          available?: boolean
          created_at?: string
          currency?: string
          evidence?: Json
          id?: string
          observed_at?: string
          owner_id: string
          previous_amount?: number | null
          source: string
          source_url?: string | null
          watchlist_id: string
        }
        Update: {
          amount?: number
          article_id?: string | null
          available?: boolean
          created_at?: string
          currency?: string
          evidence?: Json
          id?: string
          observed_at?: string
          owner_id?: string
          previous_amount?: number | null
          source?: string
          source_url?: string | null
          watchlist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_price_observations_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_price_observations_watchlist_id_fkey"
            columns: ["watchlist_id"]
            isOneToOne: false
            referencedRelation: "waouh_watchlists"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_price_snapshots: {
        Row: {
          article_id: string | null
          category: string | null
          city: string | null
          confidence: string
          created_at: string
          id: string
          n_internal: number
          n_radar: number
          n_web: number
          query: string
          sources: Json
          stats: Json
        }
        Insert: {
          article_id?: string | null
          category?: string | null
          city?: string | null
          confidence?: string
          created_at?: string
          id?: string
          n_internal?: number
          n_radar?: number
          n_web?: number
          query: string
          sources?: Json
          stats?: Json
        }
        Update: {
          article_id?: string | null
          category?: string | null
          city?: string | null
          confidence?: string
          created_at?: string
          id?: string
          n_internal?: number
          n_radar?: number
          n_web?: number
          query?: string
          sources?: Json
          stats?: Json
        }
        Relationships: [
          {
            foreignKeyName: "waouh_price_snapshots_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_processed_events: {
        Row: {
          created_at: string
          event_id: string
          source: string
        }
        Insert: {
          created_at?: string
          event_id: string
          source?: string
        }
        Update: {
          created_at?: string
          event_id?: string
          source?: string
        }
        Relationships: []
      }
      waouh_radar_api_configs: {
        Row: {
          active: boolean
          api_key: string | null
          auth_mode: string
          base_url: string | null
          created_at: string
          daily_quota: number
          docs_url: string | null
          extra_config: Json
          id: string
          label: string | null
          last_sync_at: string | null
          last_sync_message: string | null
          last_sync_status: string | null
          last_test_at: string | null
          last_test_message: string | null
          last_test_status: string | null
          provider: string
          source_key: string | null
          updated_at: string
          updated_by: string | null
          usage_reset_at: string
          usage_today: number
        }
        Insert: {
          active?: boolean
          api_key?: string | null
          auth_mode?: string
          base_url?: string | null
          created_at?: string
          daily_quota?: number
          docs_url?: string | null
          extra_config?: Json
          id?: string
          label?: string | null
          last_sync_at?: string | null
          last_sync_message?: string | null
          last_sync_status?: string | null
          last_test_at?: string | null
          last_test_message?: string | null
          last_test_status?: string | null
          provider: string
          source_key?: string | null
          updated_at?: string
          updated_by?: string | null
          usage_reset_at?: string
          usage_today?: number
        }
        Update: {
          active?: boolean
          api_key?: string | null
          auth_mode?: string
          base_url?: string | null
          created_at?: string
          daily_quota?: number
          docs_url?: string | null
          extra_config?: Json
          id?: string
          label?: string | null
          last_sync_at?: string | null
          last_sync_message?: string | null
          last_sync_status?: string | null
          last_test_at?: string | null
          last_test_message?: string | null
          last_test_status?: string | null
          provider?: string
          source_key?: string | null
          updated_at?: string
          updated_by?: string | null
          usage_reset_at?: string
          usage_today?: number
        }
        Relationships: []
      }
      waouh_radar_auto_settings: {
        Row: {
          auto_default_for_new_contacts: boolean
          auto_enabled: boolean
          id: number
          max_per_contact_per_day: number
          max_total_per_day: number
          pause_until: string | null
          quiet_hours_end: string
          quiet_hours_start: string
          timezone: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          auto_default_for_new_contacts?: boolean
          auto_enabled?: boolean
          id?: number
          max_per_contact_per_day?: number
          max_total_per_day?: number
          pause_until?: string | null
          quiet_hours_end?: string
          quiet_hours_start?: string
          timezone?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          auto_default_for_new_contacts?: boolean
          auto_enabled?: boolean
          id?: number
          max_per_contact_per_day?: number
          max_total_per_day?: number
          pause_until?: string | null
          quiet_hours_end?: string
          quiet_hours_start?: string
          timezone?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      waouh_radar_campaign_runs: {
        Row: {
          campaign_id: string
          contacts_sent: number
          contacts_skipped: number
          contacts_targeted: number
          created_at: string
          errors: Json
          finished_at: string | null
          id: string
          started_at: string
        }
        Insert: {
          campaign_id: string
          contacts_sent?: number
          contacts_skipped?: number
          contacts_targeted?: number
          created_at?: string
          errors?: Json
          finished_at?: string | null
          id?: string
          started_at?: string
        }
        Update: {
          campaign_id?: string
          contacts_sent?: number
          contacts_skipped?: number
          contacts_targeted?: number
          created_at?: string
          errors?: Json
          finished_at?: string | null
          id?: string
          started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_radar_campaign_runs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "v_diffusion_campaign_kpis"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "waouh_radar_campaign_runs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_radar_campaign_sends: {
        Row: {
          audience_phone_e164: string | null
          campaign_id: string
          contact_id: string | null
          created_at: string
          error: string | null
          id: string
          last_relaunched_at: string | null
          outbound_queue_id: string | null
          phone_e164: string
          relaunch_count: number
          response_at: string | null
          run_id: string | null
          sent_at: string | null
          status: string
        }
        Insert: {
          audience_phone_e164?: string | null
          campaign_id: string
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          last_relaunched_at?: string | null
          outbound_queue_id?: string | null
          phone_e164: string
          relaunch_count?: number
          response_at?: string | null
          run_id?: string | null
          sent_at?: string | null
          status?: string
        }
        Update: {
          audience_phone_e164?: string | null
          campaign_id?: string
          contact_id?: string | null
          created_at?: string
          error?: string | null
          id?: string
          last_relaunched_at?: string | null
          outbound_queue_id?: string | null
          phone_e164?: string
          relaunch_count?: number
          response_at?: string | null
          run_id?: string | null
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_radar_campaign_sends_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "v_diffusion_campaign_kpis"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "waouh_radar_campaign_sends_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_radar_campaign_sends_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_radar_campaign_sends_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_campaign_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_radar_campaigns: {
        Row: {
          approval_id: string | null
          article_id: string | null
          created_at: string
          created_by: string | null
          id: string
          last_run_at: string | null
          max_per_contact_per_week: number
          media_url: string | null
          message_template: string
          mode: string
          name: string
          next_run_at: string | null
          quota_approved: number | null
          quota_consumed: number
          rate_limit_per_hour: number
          requires_approval: boolean
          schedule: Json
          segment: Json
          status: string
          updated_at: string
        }
        Insert: {
          approval_id?: string | null
          article_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_run_at?: string | null
          max_per_contact_per_week?: number
          media_url?: string | null
          message_template: string
          mode?: string
          name: string
          next_run_at?: string | null
          quota_approved?: number | null
          quota_consumed?: number
          rate_limit_per_hour?: number
          requires_approval?: boolean
          schedule?: Json
          segment?: Json
          status?: string
          updated_at?: string
        }
        Update: {
          approval_id?: string | null
          article_id?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          last_run_at?: string | null
          max_per_contact_per_week?: number
          media_url?: string | null
          message_template?: string
          mode?: string
          name?: string
          next_run_at?: string | null
          quota_approved?: number | null
          quota_consumed?: number
          rate_limit_per_hour?: number
          requires_approval?: boolean
          schedule?: Json
          segment?: Json
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_radar_campaigns_approval_id_fkey"
            columns: ["approval_id"]
            isOneToOne: false
            referencedRelation: "waouh_diffusion_approvals"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_radar_contacts: {
        Row: {
          auto_notify: boolean
          categories: string[]
          cities: string[]
          created_at: string
          display_name: string | null
          first_seen_at: string
          id: string
          intent_buy_count: number
          intent_sell_count: number
          last_message_at: string | null
          last_seen_at: string
          metadata: Json
          notes: string | null
          phone_e164: string
          phone_e164_normalized: string | null
          signal_count: number
          source: string | null
          status: string
          tags: string[]
          updated_at: string
        }
        Insert: {
          auto_notify?: boolean
          categories?: string[]
          cities?: string[]
          created_at?: string
          display_name?: string | null
          first_seen_at?: string
          id?: string
          intent_buy_count?: number
          intent_sell_count?: number
          last_message_at?: string | null
          last_seen_at?: string
          metadata?: Json
          notes?: string | null
          phone_e164: string
          phone_e164_normalized?: string | null
          signal_count?: number
          source?: string | null
          status?: string
          tags?: string[]
          updated_at?: string
        }
        Update: {
          auto_notify?: boolean
          categories?: string[]
          cities?: string[]
          created_at?: string
          display_name?: string | null
          first_seen_at?: string
          id?: string
          intent_buy_count?: number
          intent_sell_count?: number
          last_message_at?: string | null
          last_seen_at?: string
          metadata?: Json
          notes?: string | null
          phone_e164?: string
          phone_e164_normalized?: string | null
          signal_count?: number
          source?: string | null
          status?: string
          tags?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      waouh_radar_matches: {
        Row: {
          created_at: string
          id: string
          notification_channel: string | null
          notified_at: string | null
          response: string | null
          score: number
          signal_id: string | null
          target_buyer_profile_id: string | null
          target_user_id: string | null
          thread_id: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          notification_channel?: string | null
          notified_at?: string | null
          response?: string | null
          score: number
          signal_id?: string | null
          target_buyer_profile_id?: string | null
          target_user_id?: string | null
          thread_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          notification_channel?: string | null
          notified_at?: string | null
          response?: string | null
          score?: number
          signal_id?: string | null
          target_buyer_profile_id?: string | null
          target_user_id?: string | null
          thread_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_radar_matches_signal_id_fkey"
            columns: ["signal_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_signals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_radar_matches_target_buyer_profile_id_fkey"
            columns: ["target_buyer_profile_id"]
            isOneToOne: false
            referencedRelation: "waouh_buyer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_radar_matches_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_radar_profiles: {
        Row: {
          avg_price: number | null
          categories: string[] | null
          cities: string[] | null
          contact_handle: string | null
          contact_phone: string | null
          created_at: string
          display_name: string | null
          id: string
          invited_at: string | null
          joined_user_id: string | null
          last_seen_at: string | null
          opt_in: boolean | null
          reliability_score: number | null
          role: string
          signals_count: number | null
          waouh_user_id: string | null
        }
        Insert: {
          avg_price?: number | null
          categories?: string[] | null
          cities?: string[] | null
          contact_handle?: string | null
          contact_phone?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          invited_at?: string | null
          joined_user_id?: string | null
          last_seen_at?: string | null
          opt_in?: boolean | null
          reliability_score?: number | null
          role?: string
          signals_count?: number | null
          waouh_user_id?: string | null
        }
        Update: {
          avg_price?: number | null
          categories?: string[] | null
          cities?: string[] | null
          contact_handle?: string | null
          contact_phone?: string | null
          created_at?: string
          display_name?: string | null
          id?: string
          invited_at?: string | null
          joined_user_id?: string | null
          last_seen_at?: string | null
          opt_in?: boolean | null
          reliability_score?: number | null
          role?: string
          signals_count?: number | null
          waouh_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_radar_profiles_waouh_user_id_fkey"
            columns: ["waouh_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_radar_signals: {
        Row: {
          captured_at: string
          category: string | null
          city: string | null
          confidence: number | null
          contact_handle: string | null
          contact_phone: string | null
          converted_negotiation_id: string | null
          embedding: string | null
          id: string
          intent: string | null
          needs_enrichment: boolean
          price: number | null
          product: Json | null
          promoted_article_id: string | null
          promoted_buyer_profile_id: string | null
          raw_payload: Json | null
          raw_text: string | null
          raw_url: string | null
          source_id: string | null
          source_type: string | null
          status: string
          thread_id: string | null
          waouh_user_id: string | null
        }
        Insert: {
          captured_at?: string
          category?: string | null
          city?: string | null
          confidence?: number | null
          contact_handle?: string | null
          contact_phone?: string | null
          converted_negotiation_id?: string | null
          embedding?: string | null
          id?: string
          intent?: string | null
          needs_enrichment?: boolean
          price?: number | null
          product?: Json | null
          promoted_article_id?: string | null
          promoted_buyer_profile_id?: string | null
          raw_payload?: Json | null
          raw_text?: string | null
          raw_url?: string | null
          source_id?: string | null
          source_type?: string | null
          status?: string
          thread_id?: string | null
          waouh_user_id?: string | null
        }
        Update: {
          captured_at?: string
          category?: string | null
          city?: string | null
          confidence?: number | null
          contact_handle?: string | null
          contact_phone?: string | null
          converted_negotiation_id?: string | null
          embedding?: string | null
          id?: string
          intent?: string | null
          needs_enrichment?: boolean
          price?: number | null
          product?: Json | null
          promoted_article_id?: string | null
          promoted_buyer_profile_id?: string | null
          raw_payload?: Json | null
          raw_text?: string | null
          raw_url?: string | null
          source_id?: string | null
          source_type?: string | null
          status?: string
          thread_id?: string | null
          waouh_user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_radar_signals_converted_negotiation_id_fkey"
            columns: ["converted_negotiation_id"]
            isOneToOne: false
            referencedRelation: "waouh_negotiations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_radar_signals_promoted_article_id_fkey"
            columns: ["promoted_article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_radar_signals_promoted_buyer_profile_id_fkey"
            columns: ["promoted_buyer_profile_id"]
            isOneToOne: false
            referencedRelation: "waouh_buyer_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_radar_signals_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "waouh_radar_sources"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_radar_signals_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_radar_signals_waouh_user_id_fkey"
            columns: ["waouh_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_radar_sources: {
        Row: {
          active: boolean
          config: Json | null
          created_at: string
          id: string
          identifier: string
          label: string | null
          last_scan_at: string | null
          last_signal_count: number | null
          scan_freq_min: number
          type: string
        }
        Insert: {
          active?: boolean
          config?: Json | null
          created_at?: string
          id?: string
          identifier: string
          label?: string | null
          last_scan_at?: string | null
          last_signal_count?: number | null
          scan_freq_min?: number
          type: string
        }
        Update: {
          active?: boolean
          config?: Json | null
          created_at?: string
          id?: string
          identifier?: string
          label?: string | null
          last_scan_at?: string | null
          last_signal_count?: number | null
          scan_freq_min?: number
          type?: string
        }
        Relationships: []
      }
      waouh_rate_limit: {
        Row: {
          count: number
          phone: string
          window_started_at: string
        }
        Insert: {
          count?: number
          phone: string
          window_started_at?: string
        }
        Update: {
          count?: number
          phone?: string
          window_started_at?: string
        }
        Relationships: []
      }
      waouh_ratings: {
        Row: {
          comment: string | null
          created_at: string
          id: string
          ratee_id: string
          rater_id: string
          rating: number
          transaction_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          id?: string
          ratee_id: string
          rater_id: string
          rating: number
          transaction_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          id?: string
          ratee_id?: string
          rater_id?: string
          rating?: number
          transaction_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_ratings_ratee_id_fkey"
            columns: ["ratee_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_ratings_rater_id_fkey"
            columns: ["rater_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_ratings_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "waouh_transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_room_deliveries: {
        Row: {
          agreement_version: number
          assigned_at: string | null
          attempts: number
          courier_id: string | null
          courier_name: string | null
          created_at: string
          delivered_at: string | null
          delivery_address: string
          delivery_fee: number | null
          picked_up_at: string | null
          pickup_city: string | null
          room_id: string
          status: string
          token_hash: string | null
          updated_at: string
        }
        Insert: {
          agreement_version: number
          assigned_at?: string | null
          attempts?: number
          courier_id?: string | null
          courier_name?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_address: string
          delivery_fee?: number | null
          picked_up_at?: string | null
          pickup_city?: string | null
          room_id: string
          status?: string
          token_hash?: string | null
          updated_at?: string
        }
        Update: {
          agreement_version?: number
          assigned_at?: string | null
          attempts?: number
          courier_id?: string | null
          courier_name?: string | null
          created_at?: string
          delivered_at?: string | null
          delivery_address?: string
          delivery_fee?: number | null
          picked_up_at?: string | null
          pickup_city?: string | null
          room_id?: string
          status?: string
          token_hash?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_room_deliveries_courier_id_fkey"
            columns: ["courier_id"]
            isOneToOne: false
            referencedRelation: "waouh_couriers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_room_deliveries_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: true
            referencedRelation: "waouh_deal_room_links"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_room_events: {
        Row: {
          actor_id: string
          actor_kind: string
          created_at: string
          event_type: string
          id: number
          payload: Json
          room_id: string
        }
        Insert: {
          actor_id: string
          actor_kind?: string
          created_at?: string
          event_type: string
          id?: never
          payload?: Json
          room_id: string
        }
        Update: {
          actor_id?: string
          actor_kind?: string
          created_at?: string
          event_type?: string
          id?: never
          payload?: Json
          room_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_room_events_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "waouh_deal_room_links"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_room_guests: {
        Row: {
          channel: string
          consent_basis: string
          contact_id: string | null
          contacted_at: string
          created_at: string
          display_name: string | null
          joined_at: string | null
          last_inbound_at: string | null
          phone_encrypted: string | null
          phone_hash: string | null
          phone_last4: string | null
          reference: string
          relayed_status: string | null
          relayed_until: string | null
          relayed_version: number
          room_id: string
          status: string
          stopped_at: string | null
          token_encrypted: string
          token_expires_at: string
          token_hash: string
        }
        Insert: {
          channel?: string
          consent_basis: string
          contact_id?: string | null
          contacted_at?: string
          created_at?: string
          display_name?: string | null
          joined_at?: string | null
          last_inbound_at?: string | null
          phone_encrypted?: string | null
          phone_hash?: string | null
          phone_last4?: string | null
          reference: string
          relayed_status?: string | null
          relayed_until?: string | null
          relayed_version?: number
          room_id: string
          status?: string
          stopped_at?: string | null
          token_encrypted: string
          token_expires_at: string
          token_hash: string
        }
        Update: {
          channel?: string
          consent_basis?: string
          contact_id?: string | null
          contacted_at?: string
          created_at?: string
          display_name?: string | null
          joined_at?: string | null
          last_inbound_at?: string | null
          phone_encrypted?: string | null
          phone_hash?: string | null
          phone_last4?: string | null
          reference?: string
          relayed_status?: string | null
          relayed_until?: string | null
          relayed_version?: number
          room_id?: string
          status?: string
          stopped_at?: string | null
          token_encrypted?: string
          token_expires_at?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_room_guests_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: true
            referencedRelation: "waouh_deal_room_links"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_room_requests: {
        Row: {
          actor_id: string
          request_body: Json
          request_id: string
          response: Json
        }
        Insert: {
          actor_id: string
          request_body: Json
          request_id: string
          response: Json
        }
        Update: {
          actor_id?: string
          request_body?: Json
          request_id?: string
          response?: Json
        }
        Relationships: []
      }
      waouh_runtime_runs: {
        Row: {
          counters: Json
          finished_at: string | null
          id: string
          started_at: string
          status: string
          worker: string
        }
        Insert: {
          counters?: Json
          finished_at?: string | null
          id?: string
          started_at?: string
          status: string
          worker: string
        }
        Update: {
          counters?: Json
          finished_at?: string | null
          id?: string
          started_at?: string
          status?: string
          worker?: string
        }
        Relationships: []
      }
      waouh_scout_reports: {
        Row: {
          article_id: string | null
          availability: string | null
          catalog_id: string | null
          category: string | null
          city: string | null
          created_at: string
          currency: string
          gtin: string | null
          id: string
          latitude: number | null
          longitude: number | null
          metadata: Json
          note: string | null
          observed_at: string
          observed_price: number | null
          owner_id: string
          photo_urls: Json
          place_name: string | null
          source_type: string
          title: string
          trust_state: string
        }
        Insert: {
          article_id?: string | null
          availability?: string | null
          catalog_id?: string | null
          category?: string | null
          city?: string | null
          created_at?: string
          currency?: string
          gtin?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          metadata?: Json
          note?: string | null
          observed_at?: string
          observed_price?: number | null
          owner_id: string
          photo_urls?: Json
          place_name?: string | null
          source_type?: string
          title: string
          trust_state?: string
        }
        Update: {
          article_id?: string | null
          availability?: string | null
          catalog_id?: string | null
          category?: string | null
          city?: string | null
          created_at?: string
          currency?: string
          gtin?: string | null
          id?: string
          latitude?: number | null
          longitude?: number | null
          metadata?: Json
          note?: string | null
          observed_at?: string
          observed_price?: number | null
          owner_id?: string
          photo_urls?: Json
          place_name?: string | null
          source_type?: string
          title?: string
          trust_state?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_scout_reports_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_scout_reports_catalog_id_fkey"
            columns: ["catalog_id"]
            isOneToOne: false
            referencedRelation: "waouh_unified_catalog"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_search_aliases: {
        Row: {
          alias_id: string
          canonical_id: string
          created_at: string
          reason: string
        }
        Insert: {
          alias_id: string
          canonical_id: string
          created_at?: string
          reason: string
        }
        Update: {
          alias_id?: string
          canonical_id?: string
          created_at?: string
          reason?: string
        }
        Relationships: []
      }
      waouh_search_cache: {
        Row: {
          cache_key: string
          created_at: string
        }
        Insert: {
          cache_key: string
          created_at?: string
        }
        Update: {
          cache_key?: string
          created_at?: string
        }
        Relationships: []
      }
      waouh_search_documents: {
        Row: {
          city_normalized: string
          country_code: string | null
          domain: string
          fabric_id: string
          indexed_at: string
          intent: string
          observed_at: string | null
          price_min: number | null
          search_vector: unknown
          source_key: string
          title_normalized: string
        }
        Insert: {
          city_normalized: string
          country_code?: string | null
          domain: string
          fabric_id: string
          indexed_at?: string
          intent: string
          observed_at?: string | null
          price_min?: number | null
          search_vector: unknown
          source_key: string
          title_normalized: string
        }
        Update: {
          city_normalized?: string
          country_code?: string | null
          domain?: string
          fabric_id?: string
          indexed_at?: string
          intent?: string
          observed_at?: string | null
          price_min?: number | null
          search_vector?: unknown
          source_key?: string
          title_normalized?: string
        }
        Relationships: []
      }
      waouh_seller_policies: {
        Row: {
          active: boolean
          allow_counteroffers: boolean
          article_id: string | null
          auto_expire_minutes: number
          business_id: string | null
          created_at: string
          delivery_zones: string[]
          id: string
          max_discount_percent: number | null
          min_price_amount: number | null
          mode: string
          owner_id: string
          rules: Json
          updated_at: string
        }
        Insert: {
          active?: boolean
          allow_counteroffers?: boolean
          article_id?: string | null
          auto_expire_minutes?: number
          business_id?: string | null
          created_at?: string
          delivery_zones?: string[]
          id?: string
          max_discount_percent?: number | null
          min_price_amount?: number | null
          mode?: string
          owner_id: string
          rules?: Json
          updated_at?: string
        }
        Update: {
          active?: boolean
          allow_counteroffers?: boolean
          article_id?: string | null
          auto_expire_minutes?: number
          business_id?: string | null
          created_at?: string
          delivery_zones?: string[]
          id?: string
          max_discount_percent?: number | null
          min_price_amount?: number | null
          mode?: string
          owner_id?: string
          rules?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_seller_policies_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_seller_policies_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_settings: {
        Row: {
          key: string
          updated_at: string
          value: Json
        }
        Insert: {
          key: string
          updated_at?: string
          value: Json
        }
        Update: {
          key?: string
          updated_at?: string
          value?: Json
        }
        Relationships: []
      }
      waouh_signal_entity_links: {
        Row: {
          confidence: number
          created_at: string
          entity_id: string
          role: string
          signal_id: string
        }
        Insert: {
          confidence?: number
          created_at?: string
          entity_id: string
          role: string
          signal_id: string
        }
        Update: {
          confidence?: number
          created_at?: string
          entity_id?: string
          role?: string
          signal_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_signal_entity_links_entity_id_fkey"
            columns: ["entity_id"]
            isOneToOne: false
            referencedRelation: "waouh_commerce_entities"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_signal_entity_links_signal_id_fkey"
            columns: ["signal_id"]
            isOneToOne: false
            referencedRelation: "waouh_external_commerce_signals"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_signed_offers: {
        Row: {
          amount: number
          article_id: string
          buyer_id: string
          created_at: string
          currency: string
          expires_at: string
          id: string
          issuer_id: string
          mission_id: string
          parent_offer_id: string | null
          quantity: number
          responded_at: string | null
          response_note: string | null
          seller_id: string
          seller_policy_id: string | null
          signature_hash: string
          signature_key_id: number
          signature_payload: Json
          status: string
          terms: Json
          updated_at: string
        }
        Insert: {
          amount: number
          article_id: string
          buyer_id: string
          created_at?: string
          currency?: string
          expires_at: string
          id?: string
          issuer_id: string
          mission_id: string
          parent_offer_id?: string | null
          quantity?: number
          responded_at?: string | null
          response_note?: string | null
          seller_id: string
          seller_policy_id?: string | null
          signature_hash?: string
          signature_key_id?: number
          signature_payload?: Json
          status?: string
          terms?: Json
          updated_at?: string
        }
        Update: {
          amount?: number
          article_id?: string
          buyer_id?: string
          created_at?: string
          currency?: string
          expires_at?: string
          id?: string
          issuer_id?: string
          mission_id?: string
          parent_offer_id?: string | null
          quantity?: number
          responded_at?: string | null
          response_note?: string | null
          seller_id?: string
          seller_policy_id?: string | null
          signature_hash?: string
          signature_key_id?: number
          signature_payload?: Json
          status?: string
          terms?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_signed_offers_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_signed_offers_mission_id_fkey"
            columns: ["mission_id"]
            isOneToOne: false
            referencedRelation: "waouh_agent_missions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_signed_offers_parent_offer_id_fkey"
            columns: ["parent_offer_id"]
            isOneToOne: false
            referencedRelation: "waouh_signed_offers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_signed_offers_seller_policy_id_fkey"
            columns: ["seller_policy_id"]
            isOneToOne: false
            referencedRelation: "waouh_seller_policies"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_statuses: {
        Row: {
          article_id: string | null
          author_avatar_url: string | null
          author_name: string | null
          caption: string | null
          created_at: string
          expires_at: string
          id: string
          idempotency_key: string | null
          lat: number | null
          lng: number | null
          location: string | null
          media_kind: string | null
          media_url: string | null
          media_urls: string[]
          price_fcfa: number | null
          title: string
          type: string
          updated_at: string
          user_id: string
          views_count: number
          waouh_code: string | null
        }
        Insert: {
          article_id?: string | null
          author_avatar_url?: string | null
          author_name?: string | null
          caption?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          idempotency_key?: string | null
          lat?: number | null
          lng?: number | null
          location?: string | null
          media_kind?: string | null
          media_url?: string | null
          media_urls?: string[]
          price_fcfa?: number | null
          title: string
          type: string
          updated_at?: string
          user_id: string
          views_count?: number
          waouh_code?: string | null
        }
        Update: {
          article_id?: string | null
          author_avatar_url?: string | null
          author_name?: string | null
          caption?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          idempotency_key?: string | null
          lat?: number | null
          lng?: number | null
          location?: string | null
          media_kind?: string | null
          media_url?: string | null
          media_urls?: string[]
          price_fcfa?: number | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
          views_count?: number
          waouh_code?: string | null
        }
        Relationships: []
      }
      waouh_stock_agents: {
        Row: {
          alert_msisdn: string | null
          business_name: string | null
          created_at: string
          currency: string | null
          id: string
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          alert_msisdn?: string | null
          business_name?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          alert_msisdn?: string | null
          business_name?: string | null
          created_at?: string
          currency?: string | null
          id?: string
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      waouh_stock_ai_queries: {
        Row: {
          analysis_scope: string
          answer: string
          created_at: string
          datasource_id: string | null
          id: string
          question: string
          result_json: Json
          user_id: string
        }
        Insert: {
          analysis_scope?: string
          answer: string
          created_at?: string
          datasource_id?: string | null
          id?: string
          question: string
          result_json?: Json
          user_id: string
        }
        Update: {
          analysis_scope?: string
          answer?: string
          created_at?: string
          datasource_id?: string | null
          id?: string
          question?: string
          result_json?: Json
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_stock_ai_queries_datasource_id_fkey"
            columns: ["datasource_id"]
            isOneToOne: false
            referencedRelation: "waouh_stock_data_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_stock_alert_log: {
        Row: {
          created_at: string
          id: string
          product_id: string
          recipient_msisdn: string
          sent_on: string
          session_name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          product_id: string
          recipient_msisdn: string
          sent_on?: string
          session_name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          product_id?: string
          recipient_msisdn?: string
          sent_on?: string
          session_name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_stock_alert_log_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_products"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_stock_alert_settings: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          partner_id: string
          recipient_msisdn: string | null
          session_name: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          partner_id: string
          recipient_msisdn?: string | null
          session_name?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          partner_id?: string
          recipient_msisdn?: string | null
          session_name?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_stock_alert_settings_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_stats_v"
            referencedColumns: ["partner_id"]
          },
          {
            foreignKeyName: "waouh_stock_alert_settings_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "waouh_partners"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_stock_data_sources: {
        Row: {
          active_version: string | null
          can_sync: boolean
          configuration: Json
          created_at: string
          credential_ciphertext: string | null
          id: string
          last_error: string | null
          last_synced_at: string | null
          mapping: Json
          name: string
          row_count: number
          source_type: string
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          active_version?: string | null
          can_sync?: boolean
          configuration?: Json
          created_at?: string
          credential_ciphertext?: string | null
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          mapping?: Json
          name: string
          row_count?: number
          source_type: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          active_version?: string | null
          can_sync?: boolean
          configuration?: Json
          created_at?: string
          credential_ciphertext?: string | null
          id?: string
          last_error?: string | null
          last_synced_at?: string | null
          mapping?: Json
          name?: string
          row_count?: number
          source_type?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      waouh_stock_external_records: {
        Row: {
          category: string | null
          cost_price_fcfa: number | null
          datasource_id: string
          external_key: string
          id: string
          import_version: string
          location: string | null
          movement_date: string | null
          movement_quantity: number | null
          movement_type: string | null
          name: string
          quantity: number | null
          raw_data: Json
          record_type: string
          sku: string | null
          supplier: string | null
          synced_at: string
          target_stock: number | null
          threshold_low: number | null
          unit: string | null
          unit_price_fcfa: number | null
          user_id: string
        }
        Insert: {
          category?: string | null
          cost_price_fcfa?: number | null
          datasource_id: string
          external_key: string
          id?: string
          import_version: string
          location?: string | null
          movement_date?: string | null
          movement_quantity?: number | null
          movement_type?: string | null
          name: string
          quantity?: number | null
          raw_data?: Json
          record_type?: string
          sku?: string | null
          supplier?: string | null
          synced_at?: string
          target_stock?: number | null
          threshold_low?: number | null
          unit?: string | null
          unit_price_fcfa?: number | null
          user_id: string
        }
        Update: {
          category?: string | null
          cost_price_fcfa?: number | null
          datasource_id?: string
          external_key?: string
          id?: string
          import_version?: string
          location?: string | null
          movement_date?: string | null
          movement_quantity?: number | null
          movement_type?: string | null
          name?: string
          quantity?: number | null
          raw_data?: Json
          record_type?: string
          sku?: string | null
          supplier?: string | null
          synced_at?: string
          target_stock?: number | null
          threshold_low?: number | null
          unit?: string | null
          unit_price_fcfa?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_stock_external_records_datasource_id_fkey"
            columns: ["datasource_id"]
            isOneToOne: false
            referencedRelation: "waouh_stock_data_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_stock_items: {
        Row: {
          agent_id: string
          category: string | null
          cost_price_fcfa: number | null
          created_at: string
          id: string
          last_alerted_at: string | null
          name: string
          quantity: number
          sku: string | null
          supplier: string | null
          threshold_low: number | null
          unit_price_fcfa: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          agent_id: string
          category?: string | null
          cost_price_fcfa?: number | null
          created_at?: string
          id?: string
          last_alerted_at?: string | null
          name: string
          quantity?: number
          sku?: string | null
          supplier?: string | null
          threshold_low?: number | null
          unit_price_fcfa?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_id?: string
          category?: string | null
          cost_price_fcfa?: number | null
          created_at?: string
          id?: string
          last_alerted_at?: string | null
          name?: string
          quantity?: number
          sku?: string | null
          supplier?: string | null
          threshold_low?: number | null
          unit_price_fcfa?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_stock_items_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "waouh_stock_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_stock_movements: {
        Row: {
          created_at: string
          id: string
          item_id: string
          movement_type: string
          quantity: number
          reason: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          item_id: string
          movement_type: string
          quantity: number
          reason?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          item_id?: string
          movement_type?: string
          quantity?: number
          reason?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_stock_movements_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "waouh_stock_items"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_stock_reorder_requests: {
        Row: {
          created_at: string
          id: string
          note: string | null
          product_id: string
          quantity_requested: number
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          note?: string | null
          product_id: string
          quantity_requested: number
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          note?: string | null
          product_id?: string
          quantity_requested?: number
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_stock_reorder_requests_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "waouh_partner_products"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_audit_log: {
        Row: {
          actor_type: string
          correlation_id: string | null
          created_at: string
          details: Json
          event_type: string
          id: number
          outcome: string
          tel_user_id: string | null
          thread_id: string | null
        }
        Insert: {
          actor_type: string
          correlation_id?: string | null
          created_at?: string
          details?: Json
          event_type: string
          id?: never
          outcome?: string
          tel_user_id?: string | null
          thread_id?: string | null
        }
        Update: {
          actor_type?: string
          correlation_id?: string | null
          created_at?: string
          details?: Json
          event_type?: string
          id?: never
          outcome?: string
          tel_user_id?: string | null
          thread_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_audit_log_tel_user_id_fkey"
            columns: ["tel_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_audit_log_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_capabilities: {
        Row: {
          checked_at: string
          expires_at: string
          id: string
          provider: string
          raw_capabilities: Json
          rcs_reachable: boolean
          supports_cards: boolean
          supports_carousel: boolean
          supports_media: boolean
          supports_native_groups: boolean
          supports_read_receipts: boolean
          supports_typing: boolean
          tel_user_id: string
        }
        Insert: {
          checked_at?: string
          expires_at?: string
          id?: string
          provider: string
          raw_capabilities?: Json
          rcs_reachable?: boolean
          supports_cards?: boolean
          supports_carousel?: boolean
          supports_media?: boolean
          supports_native_groups?: boolean
          supports_read_receipts?: boolean
          supports_typing?: boolean
          tel_user_id: string
        }
        Update: {
          checked_at?: string
          expires_at?: string
          id?: string
          provider?: string
          raw_capabilities?: Json
          rcs_reachable?: boolean
          supports_cards?: boolean
          supports_carousel?: boolean
          supports_media?: boolean
          supports_native_groups?: boolean
          supports_read_receipts?: boolean
          supports_typing?: boolean
          tel_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_capabilities_tel_user_id_fkey"
            columns: ["tel_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_consents: {
        Row: {
          channel: string
          consented_at: string
          evidence_event_id: string | null
          id: string
          purpose: string
          source: string
          status: string
          stopped_at: string | null
          tel_user_id: string
          terms_version: string
          updated_at: string
        }
        Insert: {
          channel: string
          consented_at?: string
          evidence_event_id?: string | null
          id?: string
          purpose?: string
          source: string
          status?: string
          stopped_at?: string | null
          tel_user_id: string
          terms_version: string
          updated_at?: string
        }
        Update: {
          channel?: string
          consented_at?: string
          evidence_event_id?: string | null
          id?: string
          purpose?: string
          source?: string
          status?: string
          stopped_at?: string | null
          tel_user_id?: string
          terms_version?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_consents_tel_user_id_fkey"
            columns: ["tel_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_invite_redemptions: {
        Row: {
          event_id: string | null
          id: string
          invite_id: string
          redeemed_at: string
          tel_user_id: string
        }
        Insert: {
          event_id?: string | null
          id?: string
          invite_id: string
          redeemed_at?: string
          tel_user_id: string
        }
        Update: {
          event_id?: string | null
          id?: string
          invite_id?: string
          redeemed_at?: string
          tel_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_invite_redemptions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_processed_events"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_invite_redemptions_invite_id_fkey"
            columns: ["invite_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_invites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_invite_redemptions_tel_user_id_fkey"
            columns: ["tel_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_invites: {
        Row: {
          campaign: string | null
          code_hash: string
          code_hint: string | null
          created_at: string
          created_by: string | null
          expires_at: string | null
          id: string
          initial_message: string
          max_uses: number
          status: string
          updated_at: string
          use_count: number
        }
        Insert: {
          campaign?: string | null
          code_hash: string
          code_hint?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          initial_message?: string
          max_uses?: number
          status?: string
          updated_at?: string
          use_count?: number
        }
        Update: {
          campaign?: string | null
          code_hash?: string
          code_hint?: string | null
          created_at?: string
          created_by?: string | null
          expires_at?: string | null
          id?: string
          initial_message?: string
          max_uses?: number
          status?: string
          updated_at?: string
          use_count?: number
        }
        Relationships: []
      }
      waouh_tel_messages: {
        Row: {
          body_text: string | null
          channel: string
          content: Json
          correlation_id: string
          created_at: string
          direction: string
          engine_payload: Json | null
          id: string
          in_reply_to_message_id: string | null
          message_type: string
          occurred_at: string
          provider: string
          provider_message_id: string | null
          status: string
          tel_user_id: string | null
          thread_id: string
        }
        Insert: {
          body_text?: string | null
          channel: string
          content?: Json
          correlation_id?: string
          created_at?: string
          direction: string
          engine_payload?: Json | null
          id?: string
          in_reply_to_message_id?: string | null
          message_type?: string
          occurred_at?: string
          provider: string
          provider_message_id?: string | null
          status?: string
          tel_user_id?: string | null
          thread_id: string
        }
        Update: {
          body_text?: string | null
          channel?: string
          content?: Json
          correlation_id?: string
          created_at?: string
          direction?: string
          engine_payload?: Json | null
          id?: string
          in_reply_to_message_id?: string | null
          message_type?: string
          occurred_at?: string
          provider?: string
          provider_message_id?: string | null
          status?: string
          tel_user_id?: string | null
          thread_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_messages_in_reply_to_message_id_fkey"
            columns: ["in_reply_to_message_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_messages_tel_user_id_fkey"
            columns: ["tel_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_messages_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_outbox: {
        Row: {
          attempts: number
          bypass_consent: boolean
          channel_preference: string
          created_at: string
          dedupe_key: string | null
          id: string
          last_error: string | null
          locked_at: string | null
          locked_by: string | null
          max_attempts: number
          message_kind: string
          payload: Json
          provider_message_id: string | null
          scheduled_at: string
          sent_at: string | null
          source_message_id: string | null
          status: string
          target_thread_id: string | null
          target_user_id: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          bypass_consent?: boolean
          channel_preference?: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          last_error?: string | null
          locked_at?: string | null
          locked_by?: string | null
          max_attempts?: number
          message_kind?: string
          payload: Json
          provider_message_id?: string | null
          scheduled_at?: string
          sent_at?: string | null
          source_message_id?: string | null
          status?: string
          target_thread_id?: string | null
          target_user_id: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          bypass_consent?: boolean
          channel_preference?: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          last_error?: string | null
          locked_at?: string | null
          locked_by?: string | null
          max_attempts?: number
          message_kind?: string
          payload?: Json
          provider_message_id?: string | null
          scheduled_at?: string
          sent_at?: string | null
          source_message_id?: string | null
          status?: string
          target_thread_id?: string | null
          target_user_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_outbox_source_message_id_fkey"
            columns: ["source_message_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_outbox_target_thread_id_fkey"
            columns: ["target_thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_threads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_outbox_target_user_id_fkey"
            columns: ["target_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_processed_events: {
        Row: {
          attempts: number
          error_code: string | null
          event_kind: string
          id: string
          locked_at: string | null
          locked_by: string | null
          max_attempts: number
          message_id: string | null
          payload_encrypted: string | null
          payload_hash: string
          processed_at: string | null
          provider: string
          provider_event_id: string
          received_at: string
          scheduled_at: string
          sender_hash: string
          status: string
        }
        Insert: {
          attempts?: number
          error_code?: string | null
          event_kind?: string
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          max_attempts?: number
          message_id?: string | null
          payload_encrypted?: string | null
          payload_hash: string
          processed_at?: string | null
          provider: string
          provider_event_id: string
          received_at?: string
          scheduled_at?: string
          sender_hash: string
          status?: string
        }
        Update: {
          attempts?: number
          error_code?: string | null
          event_kind?: string
          id?: string
          locked_at?: string | null
          locked_by?: string | null
          max_attempts?: number
          message_id?: string | null
          payload_encrypted?: string | null
          payload_hash?: string
          processed_at?: string | null
          provider?: string
          provider_event_id?: string
          received_at?: string
          scheduled_at?: string
          sender_hash?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_processed_events_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_receipts: {
        Row: {
          created_at: string
          id: string
          message_id: string | null
          occurred_at: string
          outbox_id: string | null
          provider: string
          provider_error: Json | null
          provider_event_id: string
          provider_message_id: string
          provider_status: string | null
          status: string
        }
        Insert: {
          created_at?: string
          id?: string
          message_id?: string | null
          occurred_at?: string
          outbox_id?: string | null
          provider: string
          provider_error?: Json | null
          provider_event_id: string
          provider_message_id: string
          provider_status?: string | null
          status: string
        }
        Update: {
          created_at?: string
          id?: string
          message_id?: string | null
          occurred_at?: string
          outbox_id?: string | null
          provider?: string
          provider_error?: Json | null
          provider_event_id?: string
          provider_message_id?: string
          provider_status?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_receipts_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_receipts_outbox_id_fkey"
            columns: ["outbox_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_outbox"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_room_members: {
        Row: {
          joined_at: string
          left_at: string | null
          role: string
          room_id: string
          status: string
          tel_user_id: string
        }
        Insert: {
          joined_at?: string
          left_at?: string | null
          role?: string
          room_id: string
          status?: string
          tel_user_id: string
        }
        Update: {
          joined_at?: string
          left_at?: string | null
          role?: string
          room_id?: string
          status?: string
          tel_user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_room_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_room_members_tel_user_id_fkey"
            columns: ["tel_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_room_messages: {
        Row: {
          body_text: string
          content: Json
          created_at: string
          id: string
          room_id: string
          sender_tel_user_id: string | null
          source_message_id: string | null
        }
        Insert: {
          body_text: string
          content?: Json
          created_at?: string
          id?: string
          room_id: string
          sender_tel_user_id?: string | null
          source_message_id?: string | null
        }
        Update: {
          body_text?: string
          content?: Json
          created_at?: string
          id?: string
          room_id?: string
          sender_tel_user_id?: string | null
          source_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_room_messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_room_messages_sender_tel_user_id_fkey"
            columns: ["sender_tel_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_tel_room_messages_source_message_id_fkey"
            columns: ["source_message_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_messages"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_rooms: {
        Row: {
          code_hash: string
          code_hint: string
          created_at: string
          id: string
          metadata: Json
          mode: string
          name: string
          owner_tel_user_id: string
          status: string
          updated_at: string
        }
        Insert: {
          code_hash: string
          code_hint: string
          created_at?: string
          id?: string
          metadata?: Json
          mode?: string
          name: string
          owner_tel_user_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          code_hash?: string
          code_hint?: string
          created_at?: string
          id?: string
          metadata?: Json
          mode?: string
          name?: string
          owner_tel_user_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_rooms_owner_tel_user_id_fkey"
            columns: ["owner_tel_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_settings: {
        Row: {
          business_phone_display: string | null
          business_phone_e164: string | null
          created_at: string
          default_country_code: string
          default_locale: string
          enabled: boolean
          fallback_to_sms: boolean
          help_text: string
          key: string
          native_groups_enabled: boolean
          provider: string
          public_base_url: string
          rcs_enabled: boolean
          rcs_sender_name: string
          sms_enabled: boolean
          terms_version: string
          updated_at: string
          updated_by: string | null
          virtual_groups_enabled: boolean
        }
        Insert: {
          business_phone_display?: string | null
          business_phone_e164?: string | null
          created_at?: string
          default_country_code?: string
          default_locale?: string
          enabled?: boolean
          fallback_to_sms?: boolean
          help_text?: string
          key?: string
          native_groups_enabled?: boolean
          provider?: string
          public_base_url?: string
          rcs_enabled?: boolean
          rcs_sender_name?: string
          sms_enabled?: boolean
          terms_version?: string
          updated_at?: string
          updated_by?: string | null
          virtual_groups_enabled?: boolean
        }
        Update: {
          business_phone_display?: string | null
          business_phone_e164?: string | null
          created_at?: string
          default_country_code?: string
          default_locale?: string
          enabled?: boolean
          fallback_to_sms?: boolean
          help_text?: string
          key?: string
          native_groups_enabled?: boolean
          provider?: string
          public_base_url?: string
          rcs_enabled?: boolean
          rcs_sender_name?: string
          sms_enabled?: boolean
          terms_version?: string
          updated_at?: string
          updated_by?: string | null
          virtual_groups_enabled?: boolean
        }
        Relationships: []
      }
      waouh_tel_threads: {
        Row: {
          channel: string
          context: Json
          created_at: string
          external_thread_id: string | null
          id: string
          last_message_at: string | null
          provider: string
          status: string
          tel_user_id: string | null
          thread_kind: string
          updated_at: string
        }
        Insert: {
          channel: string
          context?: Json
          created_at?: string
          external_thread_id?: string | null
          id?: string
          last_message_at?: string | null
          provider: string
          status?: string
          tel_user_id?: string | null
          thread_kind?: string
          updated_at?: string
        }
        Update: {
          channel?: string
          context?: Json
          created_at?: string
          external_thread_id?: string | null
          id?: string
          last_message_at?: string | null
          provider?: string
          status?: string
          tel_user_id?: string | null
          thread_kind?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_threads_tel_user_id_fkey"
            columns: ["tel_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_tel_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_tel_users: {
        Row: {
          created_at: string
          deleted_at: string | null
          display_name: string | null
          engine_user_id: string | null
          id: string
          last_seen_at: string | null
          locale: string
          metadata: Json
          phone_encrypted: string
          phone_hash: string
          phone_last4: string | null
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          deleted_at?: string | null
          display_name?: string | null
          engine_user_id?: string | null
          id?: string
          last_seen_at?: string | null
          locale?: string
          metadata?: Json
          phone_encrypted: string
          phone_hash: string
          phone_last4?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          deleted_at?: string | null
          display_name?: string | null
          engine_user_id?: string | null
          id?: string
          last_seen_at?: string | null
          locale?: string
          metadata?: Json
          phone_encrypted?: string
          phone_hash?: string
          phone_last4?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_tel_users_engine_user_id_fkey"
            columns: ["engine_user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_trace_events: {
        Row: {
          actor_user_id: string | null
          article_id: string | null
          correlation_id: string | null
          created_at: string
          deal_id: string | null
          dedup_key: string | null
          error: string | null
          id: string
          intent: string | null
          negotiation_id: string | null
          payload: Json | null
          recipient_user_id: string | null
          role: string | null
          stage: string
          status: string
          trace_id: string | null
          transaction_id: string | null
        }
        Insert: {
          actor_user_id?: string | null
          article_id?: string | null
          correlation_id?: string | null
          created_at?: string
          deal_id?: string | null
          dedup_key?: string | null
          error?: string | null
          id?: string
          intent?: string | null
          negotiation_id?: string | null
          payload?: Json | null
          recipient_user_id?: string | null
          role?: string | null
          stage: string
          status?: string
          trace_id?: string | null
          transaction_id?: string | null
        }
        Update: {
          actor_user_id?: string | null
          article_id?: string | null
          correlation_id?: string | null
          created_at?: string
          deal_id?: string | null
          dedup_key?: string | null
          error?: string | null
          id?: string
          intent?: string | null
          negotiation_id?: string | null
          payload?: Json | null
          recipient_user_id?: string | null
          role?: string | null
          stage?: string
          status?: string
          trace_id?: string | null
          transaction_id?: string | null
        }
        Relationships: []
      }
      waouh_transactions: {
        Row: {
          amount: number
          article_id: string
          buyer_confirmed: boolean
          buyer_id: string
          commission: number
          commission_rate: number | null
          commission_status: string
          completed_at: string | null
          contacts_exchanged_at: string | null
          created_at: string
          currency: string
          escrow_status: string
          id: string
          meeting_location: string | null
          meeting_time: string | null
          negotiated_price: number | null
          payment_method: string
          payment_ref: string | null
          seller_confirmed: boolean
          seller_id: string
          settled_at: string | null
          status: string
          status_history: Json | null
          thread_id: string | null
        }
        Insert: {
          amount: number
          article_id: string
          buyer_confirmed?: boolean
          buyer_id: string
          commission: number
          commission_rate?: number | null
          commission_status?: string
          completed_at?: string | null
          contacts_exchanged_at?: string | null
          created_at?: string
          currency?: string
          escrow_status?: string
          id?: string
          meeting_location?: string | null
          meeting_time?: string | null
          negotiated_price?: number | null
          payment_method: string
          payment_ref?: string | null
          seller_confirmed?: boolean
          seller_id: string
          settled_at?: string | null
          status?: string
          status_history?: Json | null
          thread_id?: string | null
        }
        Update: {
          amount?: number
          article_id?: string
          buyer_confirmed?: boolean
          buyer_id?: string
          commission?: number
          commission_rate?: number | null
          commission_status?: string
          completed_at?: string | null
          contacts_exchanged_at?: string | null
          created_at?: string
          currency?: string
          escrow_status?: string
          id?: string
          meeting_location?: string | null
          meeting_time?: string | null
          negotiated_price?: number | null
          payment_method?: string
          payment_ref?: string | null
          seller_confirmed?: boolean
          seller_id?: string
          settled_at?: string | null
          status?: string
          status_history?: Json | null
          thread_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_transactions_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_transactions_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_transactions_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_transactions_thread_id_fkey"
            columns: ["thread_id"]
            isOneToOne: false
            referencedRelation: "waouh_chat_threads"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_unified_catalog: {
        Row: {
          ai_visual_fingerprint: Json
          barcode_type: string | null
          business_id: string | null
          categorie: string | null
          created_at: string
          description: string | null
          devise: string | null
          expires_at: string | null
          geohash: string | null
          gtin: string | null
          id: string
          is_active: boolean
          last_seen_at: string | null
          lat: number | null
          lng: number | null
          partner_id: string | null
          photos: string[] | null
          priority_rank: number
          prix_max: number | null
          prix_min: number | null
          promoted_article_id: string | null
          qualite_score: number
          quartier: string | null
          raw_payload: Json | null
          source: Database["public"]["Enums"]["waouh_catalog_source"]
          source_ref_id: string
          sous_categorie: string | null
          tags: string[] | null
          titre: string
          type: Database["public"]["Enums"]["waouh_catalog_type"]
          updated_at: string
          vendeur_mobile_money: string | null
          vendeur_nom: string | null
          vendeur_phone: string | null
          vendeur_whatsapp: string | null
          verified: boolean | null
          ville: string | null
        }
        Insert: {
          ai_visual_fingerprint?: Json
          barcode_type?: string | null
          business_id?: string | null
          categorie?: string | null
          created_at?: string
          description?: string | null
          devise?: string | null
          expires_at?: string | null
          geohash?: string | null
          gtin?: string | null
          id?: string
          is_active?: boolean
          last_seen_at?: string | null
          lat?: number | null
          lng?: number | null
          partner_id?: string | null
          photos?: string[] | null
          priority_rank?: number
          prix_max?: number | null
          prix_min?: number | null
          promoted_article_id?: string | null
          qualite_score?: number
          quartier?: string | null
          raw_payload?: Json | null
          source: Database["public"]["Enums"]["waouh_catalog_source"]
          source_ref_id: string
          sous_categorie?: string | null
          tags?: string[] | null
          titre: string
          type?: Database["public"]["Enums"]["waouh_catalog_type"]
          updated_at?: string
          vendeur_mobile_money?: string | null
          vendeur_nom?: string | null
          vendeur_phone?: string | null
          vendeur_whatsapp?: string | null
          verified?: boolean | null
          ville?: string | null
        }
        Update: {
          ai_visual_fingerprint?: Json
          barcode_type?: string | null
          business_id?: string | null
          categorie?: string | null
          created_at?: string
          description?: string | null
          devise?: string | null
          expires_at?: string | null
          geohash?: string | null
          gtin?: string | null
          id?: string
          is_active?: boolean
          last_seen_at?: string | null
          lat?: number | null
          lng?: number | null
          partner_id?: string | null
          photos?: string[] | null
          priority_rank?: number
          prix_max?: number | null
          prix_min?: number | null
          promoted_article_id?: string | null
          qualite_score?: number
          quartier?: string | null
          raw_payload?: Json | null
          source?: Database["public"]["Enums"]["waouh_catalog_source"]
          source_ref_id?: string
          sous_categorie?: string | null
          tags?: string[] | null
          titre?: string
          type?: Database["public"]["Enums"]["waouh_catalog_type"]
          updated_at?: string
          vendeur_mobile_money?: string | null
          vendeur_nom?: string | null
          vendeur_phone?: string | null
          vendeur_whatsapp?: string | null
          verified?: boolean | null
          ville?: string | null
        }
        Relationships: []
      }
      waouh_users: {
        Row: {
          auth_user_id: string | null
          channel: string
          city: string | null
          country: string
          created_at: string
          display_name: string | null
          id: string
          is_verified: boolean
          location: unknown
          phone_number: string | null
          preferred_payment: string
          purchases_count: number
          reputation: number
          sales_count: number
          updated_at: string
          web_session_id: string | null
        }
        Insert: {
          auth_user_id?: string | null
          channel?: string
          city?: string | null
          country?: string
          created_at?: string
          display_name?: string | null
          id?: string
          is_verified?: boolean
          location?: unknown
          phone_number?: string | null
          preferred_payment?: string
          purchases_count?: number
          reputation?: number
          sales_count?: number
          updated_at?: string
          web_session_id?: string | null
        }
        Update: {
          auth_user_id?: string | null
          channel?: string
          city?: string | null
          country?: string
          created_at?: string
          display_name?: string | null
          id?: string
          is_verified?: boolean
          location?: unknown
          phone_number?: string | null
          preferred_payment?: string
          purchases_count?: number
          reputation?: number
          sales_count?: number
          updated_at?: string
          web_session_id?: string | null
        }
        Relationships: []
      }
      waouh_wa_governor_config: {
        Row: {
          cold_share_pct: number
          daily_cap: number
          enabled: boolean
          failure_min_sample: number
          failure_pause_pct: number
          hourly_cap: number
          id: boolean
          max_gap_s: number
          min_gap_s: number
          pause_reason: string | null
          paused_until: string | null
          per_contact_day: number
          per_contact_week: number
          quiet_end: number
          quiet_start: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          cold_share_pct?: number
          daily_cap?: number
          enabled?: boolean
          failure_min_sample?: number
          failure_pause_pct?: number
          hourly_cap?: number
          id?: boolean
          max_gap_s?: number
          min_gap_s?: number
          pause_reason?: string | null
          paused_until?: string | null
          per_contact_day?: number
          per_contact_week?: number
          quiet_end?: number
          quiet_start?: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          cold_share_pct?: number
          daily_cap?: number
          enabled?: boolean
          failure_min_sample?: number
          failure_pause_pct?: number
          hourly_cap?: number
          id?: boolean
          max_gap_s?: number
          min_gap_s?: number
          pause_reason?: string | null
          paused_until?: string | null
          per_contact_day?: number
          per_contact_week?: number
          quiet_end?: number
          quiet_start?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      waouh_wa_send_log: {
        Row: {
          at: string
          error: string | null
          id: string
          kind: string
          outcome: string
          phone: string | null
        }
        Insert: {
          at?: string
          error?: string | null
          id?: string
          kind: string
          outcome?: string
          phone?: string | null
        }
        Update: {
          at?: string
          error?: string | null
          id?: string
          kind?: string
          outcome?: string
          phone?: string | null
        }
        Relationships: []
      }
      waouh_waha_egress_audit: {
        Row: {
          created_at: string
          http_status: number | null
          id: number
          reason: string | null
          result: string
          scope: string
        }
        Insert: {
          created_at?: string
          http_status?: number | null
          id?: never
          reason?: string | null
          result?: string
          scope: string
        }
        Update: {
          created_at?: string
          http_status?: number | null
          id?: never
          reason?: string | null
          result?: string
          scope?: string
        }
        Relationships: []
      }
      waouh_waha_egress_policy: {
        Row: {
          allow_campaigns: boolean
          allow_cold_outreach: boolean
          allow_contact_sync: boolean
          allow_inbound_reply: boolean
          allow_management: boolean
          allow_status: boolean
          allow_transactional: boolean
          calls_per_day: number
          calls_per_minute: number
          enabled: boolean
          id: boolean
          pause_reason: string | null
          paused_until: string | null
          updated_at: string
        }
        Insert: {
          allow_campaigns?: boolean
          allow_cold_outreach?: boolean
          allow_contact_sync?: boolean
          allow_inbound_reply?: boolean
          allow_management?: boolean
          allow_status?: boolean
          allow_transactional?: boolean
          calls_per_day?: number
          calls_per_minute?: number
          enabled?: boolean
          id?: boolean
          pause_reason?: string | null
          paused_until?: string | null
          updated_at?: string
        }
        Update: {
          allow_campaigns?: boolean
          allow_cold_outreach?: boolean
          allow_contact_sync?: boolean
          allow_inbound_reply?: boolean
          allow_management?: boolean
          allow_status?: boolean
          allow_transactional?: boolean
          calls_per_day?: number
          calls_per_minute?: number
          enabled?: boolean
          id?: boolean
          pause_reason?: string | null
          paused_until?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      waouh_watch_events: {
        Row: {
          body: string | null
          created_at: string
          event_type: string
          id: string
          observation_id: string | null
          owner_id: string
          payload: Json
          read_at: string | null
          title: string
          watchlist_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          event_type: string
          id?: string
          observation_id?: string | null
          owner_id: string
          payload?: Json
          read_at?: string | null
          title: string
          watchlist_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          event_type?: string
          id?: string
          observation_id?: string | null
          owner_id?: string
          payload?: Json
          read_at?: string | null
          title?: string
          watchlist_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_watch_events_observation_id_fkey"
            columns: ["observation_id"]
            isOneToOne: false
            referencedRelation: "waouh_price_observations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_watch_events_watchlist_id_fkey"
            columns: ["watchlist_id"]
            isOneToOne: false
            referencedRelation: "waouh_watchlists"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_watchlists: {
        Row: {
          article_id: string | null
          check_interval_minutes: number
          created_at: string
          currency: string
          expires_at: string | null
          id: string
          last_checked_at: string | null
          last_observed_amount: number | null
          next_check_at: string
          owner_id: string
          query: string
          source_url: string | null
          status: string
          target_amount: number | null
          updated_at: string
        }
        Insert: {
          article_id?: string | null
          check_interval_minutes?: number
          created_at?: string
          currency?: string
          expires_at?: string | null
          id?: string
          last_checked_at?: string | null
          last_observed_amount?: number | null
          next_check_at?: string
          owner_id: string
          query: string
          source_url?: string | null
          status?: string
          target_amount?: number | null
          updated_at?: string
        }
        Update: {
          article_id?: string | null
          check_interval_minutes?: number
          created_at?: string
          currency?: string
          expires_at?: string | null
          id?: string
          last_checked_at?: string | null
          last_observed_amount?: number | null
          next_check_at?: string
          owner_id?: string
          query?: string
          source_url?: string | null
          status?: string
          target_amount?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "waouh_watchlists_article_id_fkey"
            columns: ["article_id"]
            isOneToOne: false
            referencedRelation: "waouh_articles"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_accounts: {
        Row: {
          created_at: string
          dashboard_authenticated: boolean | null
          id: string
          is_admin_shared: boolean
          last_activity: string | null
          last_auth_attempt: string | null
          phone_number: string | null
          qr_code: string | null
          session_name: string
          status: string
          updated_at: string
          user_id: string
          waha_authenticated: boolean | null
          waha_session_data: Json | null
          webhook_url: string | null
        }
        Insert: {
          created_at?: string
          dashboard_authenticated?: boolean | null
          id?: string
          is_admin_shared?: boolean
          last_activity?: string | null
          last_auth_attempt?: string | null
          phone_number?: string | null
          qr_code?: string | null
          session_name: string
          status?: string
          updated_at?: string
          user_id: string
          waha_authenticated?: boolean | null
          waha_session_data?: Json | null
          webhook_url?: string | null
        }
        Update: {
          created_at?: string
          dashboard_authenticated?: boolean | null
          id?: string
          is_admin_shared?: boolean
          last_activity?: string | null
          last_auth_attempt?: string | null
          phone_number?: string | null
          qr_code?: string | null
          session_name?: string
          status?: string
          updated_at?: string
          user_id?: string
          waha_authenticated?: boolean | null
          waha_session_data?: Json | null
          webhook_url?: string | null
        }
        Relationships: []
      }
      whatsapp_automations: {
        Row: {
          actions: Json | null
          created_at: string | null
          description: string | null
          execution_count: number | null
          id: string
          integration_id: string
          is_active: boolean | null
          last_executed: string | null
          name: string
          trigger_config: Json | null
          trigger_type: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          actions?: Json | null
          created_at?: string | null
          description?: string | null
          execution_count?: number | null
          id?: string
          integration_id: string
          is_active?: boolean | null
          last_executed?: string | null
          name: string
          trigger_config?: Json | null
          trigger_type: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          actions?: Json | null
          created_at?: string | null
          description?: string | null
          execution_count?: number | null
          id?: string
          integration_id?: string
          is_active?: boolean | null
          last_executed?: string | null
          name?: string
          trigger_config?: Json | null
          trigger_type?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_automations_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_bot_links: {
        Row: {
          auto_response_enabled: boolean | null
          bot_id: string
          created_at: string
          id: string
          is_active: boolean | null
          response_delay_seconds: number | null
          updated_at: string
          welcome_message: string | null
          whatsapp_account_id: string
        }
        Insert: {
          auto_response_enabled?: boolean | null
          bot_id: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          response_delay_seconds?: number | null
          updated_at?: string
          welcome_message?: string | null
          whatsapp_account_id: string
        }
        Update: {
          auto_response_enabled?: boolean | null
          bot_id?: string
          created_at?: string
          id?: string
          is_active?: boolean | null
          response_delay_seconds?: number | null
          updated_at?: string
          welcome_message?: string | null
          whatsapp_account_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_bot_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "whatsapp_bot_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "whatsapp_bot_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "whatsapp_bot_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "whatsapp_bot_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_bot_links_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "whatsapp_bot_links_whatsapp_account_id_fkey"
            columns: ["whatsapp_account_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_campaigns: {
        Row: {
          created_at: string | null
          delivered_count: number | null
          description: string | null
          failed_count: number | null
          id: string
          integration_id: string
          name: string
          read_count: number | null
          replied_count: number | null
          scheduled_at: string | null
          sent_count: number | null
          status: string | null
          target_audience: Json | null
          template_id: string | null
          total_recipients: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          delivered_count?: number | null
          description?: string | null
          failed_count?: number | null
          id?: string
          integration_id: string
          name: string
          read_count?: number | null
          replied_count?: number | null
          scheduled_at?: string | null
          sent_count?: number | null
          status?: string | null
          target_audience?: Json | null
          template_id?: string | null
          total_recipients?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          delivered_count?: number | null
          description?: string | null
          failed_count?: number | null
          id?: string
          integration_id?: string
          name?: string
          read_count?: number | null
          replied_count?: number | null
          scheduled_at?: string | null
          sent_count?: number | null
          status?: string | null
          target_audience?: Json | null
          template_id?: string | null
          total_recipients?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_campaigns_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_integrations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_campaigns_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_contacts: {
        Row: {
          created_at: string | null
          id: string
          integration_id: string
          is_business: boolean | null
          last_seen: string | null
          name: string | null
          notes: string | null
          phone_number: string
          profile_picture_url: string | null
          status: string | null
          tags: Json | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          integration_id: string
          is_business?: boolean | null
          last_seen?: string | null
          name?: string | null
          notes?: string | null
          phone_number: string
          profile_picture_url?: string | null
          status?: string | null
          tags?: Json | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          integration_id?: string
          is_business?: boolean | null
          last_seen?: string | null
          name?: string | null
          notes?: string | null
          phone_number?: string
          profile_picture_url?: string | null
          status?: string | null
          tags?: Json | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_contacts_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_conversations: {
        Row: {
          contact_id: string
          created_at: string | null
          id: string
          integration_id: string
          is_archived: boolean | null
          last_message_at: string | null
          last_message_id: string | null
          tags: Json | null
          unread_count: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          contact_id: string
          created_at?: string | null
          id?: string
          integration_id: string
          is_archived?: boolean | null
          last_message_at?: string | null
          last_message_id?: string | null
          tags?: Json | null
          unread_count?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string | null
          id?: string
          integration_id?: string
          is_archived?: boolean | null
          last_message_at?: string | null
          last_message_id?: string | null
          tags?: Json | null
          unread_count?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_conversations_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_conversations_integration_id_fkey"
            columns: ["integration_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_integrations"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_integrations: {
        Row: {
          access_token: string
          business_account_id: string
          configuration: Json | null
          created_at: string | null
          id: string
          is_active: boolean | null
          last_sync: string | null
          phone_number_id: string
          updated_at: string | null
          user_id: string
          webhook_verify_token: string
        }
        Insert: {
          access_token: string
          business_account_id: string
          configuration?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_sync?: string | null
          phone_number_id: string
          updated_at?: string | null
          user_id: string
          webhook_verify_token: string
        }
        Update: {
          access_token?: string
          business_account_id?: string
          configuration?: Json | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          last_sync?: string | null
          phone_number_id?: string
          updated_at?: string | null
          user_id?: string
          webhook_verify_token?: string
        }
        Relationships: []
      }
      whatsapp_messages: {
        Row: {
          bot_link_id: string | null
          content: string | null
          created_at: string
          from_number: string
          id: string
          is_bot_response: boolean
          is_from_me: boolean
          media_url: string | null
          message_id: string
          message_type: string
          timestamp: string
          to_number: string
          waha_raw_data: Json | null
          whatsapp_account_id: string
        }
        Insert: {
          bot_link_id?: string | null
          content?: string | null
          created_at?: string
          from_number: string
          id?: string
          is_bot_response?: boolean
          is_from_me?: boolean
          media_url?: string | null
          message_id: string
          message_type?: string
          timestamp?: string
          to_number: string
          waha_raw_data?: Json | null
          whatsapp_account_id: string
        }
        Update: {
          bot_link_id?: string | null
          content?: string | null
          created_at?: string
          from_number?: string
          id?: string
          is_bot_response?: boolean
          is_from_me?: boolean
          media_url?: string | null
          message_id?: string
          message_type?: string
          timestamp?: string
          to_number?: string
          waha_raw_data?: Json | null
          whatsapp_account_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_bot_link_id_fkey"
            columns: ["bot_link_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_bot_links"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_messages_whatsapp_account_id_fkey"
            columns: ["whatsapp_account_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_otp_codes: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          expires_at: string
          id: string
          phone: string
          used: boolean
        }
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          expires_at: string
          id?: string
          phone: string
          used?: boolean
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          expires_at?: string
          id?: string
          phone?: string
          used?: boolean
        }
        Relationships: []
      }
      whatsapp_templates: {
        Row: {
          body_content: string
          buttons: Json | null
          category: string
          created_at: string | null
          footer_content: string | null
          header_content: string | null
          header_type: string | null
          id: string
          language: string
          name: string
          status: string | null
          updated_at: string | null
          user_id: string
          variables: Json | null
        }
        Insert: {
          body_content: string
          buttons?: Json | null
          category: string
          created_at?: string | null
          footer_content?: string | null
          header_content?: string | null
          header_type?: string | null
          id?: string
          language?: string
          name: string
          status?: string | null
          updated_at?: string | null
          user_id: string
          variables?: Json | null
        }
        Update: {
          body_content?: string
          buttons?: Json | null
          category?: string
          created_at?: string | null
          footer_content?: string | null
          header_content?: string | null
          header_type?: string | null
          id?: string
          language?: string
          name?: string
          status?: string | null
          updated_at?: string | null
          user_id?: string
          variables?: Json | null
        }
        Relationships: []
      }
    }
    Views: {
      bot_conversation_history: {
        Row: {
          bot_id: string | null
          bot_name: string | null
          bot_user_id: string | null
          ip_address: string | null
          message_content: string | null
          message_id: string | null
          message_order_in_session: number | null
          message_timestamp: string | null
          message_type: string | null
          owner_id: string | null
          session_end: string | null
          session_id: string | null
          session_id_full: string | null
          session_message_count: number | null
          session_metadata: Json | null
          session_start: string | null
          user_agent: string | null
          user_email: string | null
          user_first_seen: string | null
          user_last_active: string | null
          user_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
        ]
      }
      bot_message_history: {
        Row: {
          bot_id: string | null
          bot_name: string | null
          bot_user_id: string | null
          ip_address: string | null
          message_content: string | null
          message_id: string | null
          message_timestamp: string | null
          message_type: string | null
          metadata: Json | null
          owner_id: string | null
          session_id: string | null
          user_agent: string | null
          user_email: string | null
          user_first_seen: string | null
          user_last_active: string | null
          user_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
        ]
      }
      bot_owner_conversations: {
        Row: {
          bot_id: string | null
          bot_name: string | null
          bot_user_id: string | null
          conversation_start: string | null
          is_active_today: boolean | null
          last_bot_message: string | null
          last_message_at: string | null
          last_user_message: string | null
          message_count: number | null
          owner_id: string | null
          session_id: string | null
          user_email: string | null
          user_first_seen: string | null
          user_last_active: string | null
          user_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_performance_metrics: {
        Row: {
          avg_messages_per_session: number | null
          avg_session_duration_minutes: number | null
          bot_id: string | null
          bot_name: string | null
          bot_responses: number | null
          date: string | null
          owner_id: string | null
          sessions: number | null
          total_messages: number | null
          unique_ips: number | null
          unique_users: number | null
          user_messages: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_stats: {
        Row: {
          active_today: number | null
          bot_id: string | null
          bot_name: string | null
          last_message_at: string | null
          owner_id: string | null
          total_messages: number | null
          total_users: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
        ]
      }
      bot_visitor_analytics: {
        Row: {
          active_sessions: number | null
          avg_interactions_per_session: number | null
          avg_pages_per_session: number | null
          avg_time_spent_seconds: number | null
          bot_id: string | null
          bot_name: string | null
          conversion_rate_percent: number | null
          converted_sessions: number | null
          last_visitor_activity: string | null
          owner_id: string | null
          sessions_24h: number | null
          sessions_30d: number | null
          sessions_7d: number | null
          sessions_direct: number | null
          sessions_from_short_links: number | null
          sessions_from_social: number | null
          total_sessions: number | null
          unique_visitors: number | null
          unique_visitors_24h: number | null
          unique_visitors_7d: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
        ]
      }
      detailed_bot_stats: {
        Row: {
          active_sessions: number | null
          active_users_24h: number | null
          avg_messages_per_session: number | null
          avg_session_duration_minutes: number | null
          bot_id: string | null
          bot_messages: number | null
          bot_name: string | null
          is_active: boolean | null
          last_message_at: string | null
          last_user_activity: string | null
          messages_24h: number | null
          owner_id: string | null
          sessions_24h: number | null
          total_link_clicks: number | null
          total_messages: number | null
          total_sessions: number | null
          total_short_links: number | null
          total_unique_users: number | null
          user_messages: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
        ]
      }
      geography_columns: {
        Row: {
          coord_dimension: number | null
          f_geography_column: unknown
          f_table_catalog: unknown
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        Relationships: []
      }
      geometry_columns: {
        Row: {
          coord_dimension: number | null
          f_geometry_column: unknown
          f_table_catalog: string | null
          f_table_name: unknown
          f_table_schema: unknown
          srid: number | null
          type: string | null
        }
        Insert: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Update: {
          coord_dimension?: number | null
          f_geometry_column?: unknown
          f_table_catalog?: string | null
          f_table_name?: unknown
          f_table_schema?: unknown
          srid?: number | null
          type?: string | null
        }
        Relationships: []
      }
      ia_creator_admin_stats: {
        Row: {
          active_users_24h: number | null
          active_users_30d: number | null
          active_users_7d: number | null
          avg_creations_per_user: number | null
          total_creations: number | null
          total_flyers: number | null
          total_images: number | null
          total_users: number | null
          total_videos: number | null
        }
        Relationships: []
      }
      quiz_admin_attempts: {
        Row: {
          candidate_email: string | null
          candidate_id: string | null
          candidate_name: string | null
          candidate_organization: string | null
          certificate_issued: boolean | null
          created_at: string | null
          duration_seconds: number | null
          id: string | null
          ip_hash: string | null
          mention: string | null
          module_id: string | null
          module_title: string | null
          passed: boolean | null
          ratio: number | null
          score: number | null
          total_questions: number | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_attempts_candidate_id_fkey"
            columns: ["candidate_id"]
            isOneToOne: false
            referencedRelation: "quiz_candidates"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_certificate_public: {
        Row: {
          certificate_code: string | null
          certificate_issued_at: string | null
          holder_name: string | null
          mention: string | null
          module_id: string | null
          module_title: string | null
          ratio: number | null
          score: number | null
          total_questions: number | null
        }
        Insert: {
          certificate_code?: string | null
          certificate_issued_at?: string | null
          holder_name?: string | null
          mention?: string | null
          module_id?: string | null
          module_title?: string | null
          ratio?: number | null
          score?: number | null
          total_questions?: number | null
        }
        Update: {
          certificate_code?: string | null
          certificate_issued_at?: string | null
          holder_name?: string | null
          mention?: string | null
          module_id?: string | null
          module_title?: string | null
          ratio?: number | null
          score?: number | null
          total_questions?: number | null
        }
        Relationships: []
      }
      unified_conversation_history: {
        Row: {
          bot_id: string | null
          bot_name: string | null
          bot_user_id: string | null
          message_content: string | null
          message_id: string | null
          message_timestamp: string | null
          message_type: string | null
          owner_id: string | null
          session_id: string | null
          user_email: string | null
          user_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bots_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "bot_owners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_owner_conversations"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_performance_metrics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_stats"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bot_visitor_analytics"
            referencedColumns: ["bot_id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "bots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_messages_bot_id_fkey"
            columns: ["bot_id"]
            isOneToOne: false
            referencedRelation: "detailed_bot_stats"
            referencedColumns: ["bot_id"]
          },
        ]
      }
      user_permission_details: {
        Row: {
          permission_category: string | null
          permission_description: string | null
          permission_name: string | null
          role_name: string | null
          user_id: string | null
        }
        Relationships: []
      }
      v_apresbac_kpis: {
        Row: {
          anomalies_open: number | null
          anomalies_total: number | null
          docs_published: number | null
          docs_total: number | null
          messages_assistant: number | null
          messages_total: number | null
          messages_user: number | null
          ocr_failed: number | null
          ocr_ok: number | null
          ocr_total: number | null
          programs_total: number | null
          sessions_30d: number | null
          sessions_7d: number | null
          sessions_total: number | null
          unique_users: number | null
        }
        Relationships: []
      }
      v_diffusion_audience: {
        Row: {
          classe: string | null
          display_name: string | null
          freshness_days: number | null
          intent_score: number | null
          is_whatsapp: boolean | null
          last_seen_at: string | null
          opt_out: boolean | null
          phone_e164: string | null
          qualite_score: number | null
          secteur: string | null
          sources: string[] | null
          sous_categorie: string | null
          ville: string | null
        }
        Relationships: []
      }
      v_diffusion_campaign_kpis: {
        Row: {
          campaign_id: string | null
          conversion_rate_pct: number | null
          created_at: string | null
          mode: string | null
          name: string | null
          quota_approved: number | null
          quota_consumed: number | null
          response_rate_pct: number | null
          status: string | null
          total_interested: number | null
          total_relaunched: number | null
          total_responded: number | null
          total_sent: number | null
        }
        Relationships: []
      }
      v_fa_admin_stats: {
        Row: {
          coded_consultations: number | null
          failed_consultations: number | null
          free_consultations: number | null
          last_consultation_at: string | null
          month_consultations: number | null
          output_tokens: number | null
          prompt_tokens: number | null
          today_consultations: number | null
          total_consultations: number | null
          total_tokens: number | null
          unique_devices: number | null
          unique_users: number | null
          week_consultations: number | null
        }
        Relationships: []
      }
      v_fa_code_status: {
        Row: {
          active: boolean | null
          code: string | null
          created_at: string | null
          created_by: string | null
          exhausted_at: string | null
          expires_at: string | null
          first_used_at: string | null
          id: string | null
          last_device_id: string | null
          last_used_at: string | null
          max_uses: number | null
          notes: string | null
          remaining_uses: number | null
          status: string | null
          updated_at: string | null
          usage_percent: number | null
          uses_count: number | null
        }
        Insert: {
          active?: boolean | null
          code?: string | null
          created_at?: string | null
          created_by?: string | null
          exhausted_at?: string | null
          expires_at?: string | null
          first_used_at?: string | null
          id?: string | null
          last_device_id?: string | null
          last_used_at?: string | null
          max_uses?: number | null
          notes?: string | null
          remaining_uses?: never
          status?: never
          updated_at?: string | null
          usage_percent?: never
          uses_count?: number | null
        }
        Update: {
          active?: boolean | null
          code?: string | null
          created_at?: string | null
          created_by?: string | null
          exhausted_at?: string | null
          expires_at?: string | null
          first_used_at?: string | null
          id?: string | null
          last_device_id?: string | null
          last_used_at?: string | null
          max_uses?: number | null
          notes?: string | null
          remaining_uses?: never
          status?: never
          updated_at?: string | null
          usage_percent?: never
          uses_count?: number | null
        }
        Relationships: []
      }
      v_fa_kpis: {
        Row: {
          codes_active: number | null
          codes_exhausted: number | null
          codes_expired: number | null
          codes_total: number | null
          consultations_free: number | null
          consultations_with_code: number | null
          today_consultations: number | null
          total_consultations: number | null
          unique_devices: number | null
          unique_users: number | null
          week_consultations: number | null
        }
        Relationships: []
      }
      waouh_attendance_employees_public: {
        Row: {
          active: boolean | null
          employee_code: string | null
          full_name: string | null
          id: string | null
          msisdn_last4: string | null
          site_id: string | null
        }
        Insert: {
          active?: boolean | null
          employee_code?: string | null
          full_name?: string | null
          id?: string | null
          msisdn_last4?: string | null
          site_id?: string | null
        }
        Update: {
          active?: boolean | null
          employee_code?: string | null
          full_name?: string | null
          id?: string | null
          msisdn_last4?: string | null
          site_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_attendance_employees_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_attendance_sites"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waouh_attendance_employees_site_id_fkey"
            columns: ["site_id"]
            isOneToOne: false
            referencedRelation: "waouh_attendance_sites_public"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_attendance_sites_public: {
        Row: {
          active: boolean | null
          address: string | null
          id: string | null
          lat: number | null
          lng: number | null
          name: string | null
          qr_token: string | null
          radius_m: number | null
        }
        Insert: {
          active?: boolean | null
          address?: string | null
          id?: string | null
          lat?: number | null
          lng?: number | null
          name?: string | null
          qr_token?: string | null
          radius_m?: number | null
        }
        Update: {
          active?: boolean | null
          address?: string | null
          id?: string | null
          lat?: number | null
          lng?: number | null
          name?: string | null
          qr_token?: string | null
          radius_m?: number | null
        }
        Relationships: []
      }
      waouh_messages_without_thread: {
        Row: {
          article_id: string | null
          candidate_thread_count: number | null
          channel: string | null
          created_at: string | null
          direction: string | null
          id: string | null
          user_id: string | null
        }
        Insert: {
          article_id?: never
          candidate_thread_count?: never
          channel?: string | null
          created_at?: string | null
          direction?: string | null
          id?: string | null
          user_id?: string | null
        }
        Update: {
          article_id?: never
          candidate_thread_count?: never
          channel?: string | null
          created_at?: string | null
          direction?: string | null
          id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_messages_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "waouh_users"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_mission_latest_field_proofs: {
        Row: {
          dossier_id: string | null
          expires_at: string | null
          field: string | null
          id: number | null
          method: string | null
          observed_at: string | null
          owner_id: string | null
          quote: string | null
          recorded_at: string | null
          source_ref: string | null
          source_url: string | null
          state: string | null
          subject_ref: string | null
          value: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_mission_field_proofs_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "waouh_mission_dossiers"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_partner_stats_v: {
        Row: {
          ca_24h: number | null
          ca_30j: number | null
          ca_7j: number | null
          code_partenaire: string | null
          commission_en_attente: number | null
          commission_totale: number | null
          derniere_activite: string | null
          nb_businesses: number | null
          nb_products: number | null
          nb_ventes_30j: number | null
          niveau: string | null
          nom: string | null
          partner_id: string | null
          statut: string | null
        }
        Insert: {
          ca_24h?: never
          ca_30j?: never
          ca_7j?: never
          code_partenaire?: string | null
          commission_en_attente?: never
          commission_totale?: never
          derniere_activite?: never
          nb_businesses?: never
          nb_products?: never
          nb_ventes_30j?: never
          niveau?: string | null
          nom?: string | null
          partner_id?: string | null
          statut?: string | null
        }
        Update: {
          ca_24h?: never
          ca_30j?: never
          ca_7j?: never
          code_partenaire?: string | null
          commission_en_attente?: never
          commission_totale?: never
          derniere_activite?: never
          nb_businesses?: never
          nb_products?: never
          nb_ventes_30j?: never
          niveau?: string | null
          nom?: string | null
          partner_id?: string | null
          statut?: string | null
        }
        Relationships: []
      }
      waouh_signal_fabric: {
        Row: {
          actor_type: string | null
          brand: string | null
          canonical_key: string | null
          category: string | null
          city: string | null
          condition: string | null
          contactability_level: string | null
          currency: string | null
          evidence: Json | null
          fabric_id: string | null
          intent: string | null
          model: string | null
          observed_at: string | null
          price_max: number | null
          price_min: number | null
          raw_text: string | null
          source_key: string | null
          source_record_id: string | null
          source_url: string | null
          subject: string | null
          trust_score: number | null
        }
        Relationships: []
      }
      waouh_source_funnel: {
        Row: {
          agreed: number | null
          contacted: number | null
          hours_to_reply: number | null
          replied: number | null
          rooms: number | null
          signals: number | null
          source_key: string | null
          with_contact: number | null
        }
        Relationships: []
      }
      waouh_source_health: {
        Row: {
          hours_since_last: number | null
          last_7d: number | null
          last_seen: string | null
          source_key: string | null
          status: string | null
          total: number | null
          with_contact: number | null
        }
        Relationships: []
      }
      waouh_stock_external_records_active: {
        Row: {
          category: string | null
          cost_price_fcfa: number | null
          datasource_id: string | null
          external_key: string | null
          id: string | null
          import_version: string | null
          location: string | null
          movement_date: string | null
          movement_quantity: number | null
          movement_type: string | null
          name: string | null
          quantity: number | null
          raw_data: Json | null
          record_type: string | null
          sku: string | null
          source_name: string | null
          source_type: string | null
          supplier: string | null
          synced_at: string | null
          target_stock: number | null
          threshold_low: number | null
          unit: string | null
          unit_price_fcfa: number | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waouh_stock_external_records_datasource_id_fkey"
            columns: ["datasource_id"]
            isOneToOne: false
            referencedRelation: "waouh_stock_data_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      waouh_unified_demands: {
        Row: {
          active: boolean | null
          captured_at: string | null
          category: string | null
          city: string | null
          contact_phone: string | null
          id: string | null
          origin: string | null
          price_max: number | null
          source_kind: string | null
          title: string | null
          waouh_user_id: string | null
        }
        Relationships: []
      }
      waouh_unified_offers: {
        Row: {
          captured_at: string | null
          category: string | null
          city: string | null
          condition: string | null
          contact_phone: string | null
          currency: string | null
          description: string | null
          id: string | null
          image_url: string | null
          origin: string | null
          price: number | null
          source_kind: string | null
          source_url: string | null
          status: string | null
          title: string | null
          waouh_user_id: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string }
        Returns: undefined
      }
      _postgis_index_extent: {
        Args: { col: string; tbl: unknown }
        Returns: unknown
      }
      _postgis_pgsql_version: { Args: never; Returns: string }
      _postgis_scripts_pgsql_version: { Args: never; Returns: string }
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown }
        Returns: number
      }
      _postgis_stats: {
        Args: { ""?: string; att_name: string; tbl: unknown }
        Returns: string
      }
      _st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_crosses: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      _st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      _st_intersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      _st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      _st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      _st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_sortablehash: { Args: { geom: unknown }; Returns: number }
      _st_touches: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      _st_voronoi: {
        Args: {
          clip?: unknown
          g1: unknown
          return_polygons?: boolean
          tolerance?: number
        }
        Returns: unknown
      }
      _st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      addauth: { Args: { "": string }; Returns: boolean }
      addgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              new_dim: number
              new_srid_in: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              schema_name: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              new_dim: number
              new_srid: number
              new_type: string
              table_name: string
              use_typmod?: boolean
            }
            Returns: string
          }
      admin_list_waouh_deals: {
        Args: { p_limit?: number }
        Returns: {
          amount: number
          article_id: string
          article_title: string
          buyer_city: string
          buyer_name: string
          buyer_phone: string
          buyer_user_id: string
          courier_name: string
          courier_phone: string
          courier_user_id: string
          created_at: string
          dropoff_address: string
          eta_at: string
          eta_minutes: number
          id: string
          negotiation_id: string
          payment_method: string
          payment_status: string
          pickup_address: string
          seller_city: string
          seller_name: string
          seller_phone: string
          seller_user_id: string
          status: string
          updated_at: string
        }[]
      }
      apresbac_get_student_notes_v1: { Args: never; Returns: Json }
      apresbac_is_reviewer: { Args: never; Returns: boolean }
      apresbac_normalize_search_v2: {
        Args: { p_value: string }
        Returns: string
      }
      apresbac_save_notes_v1: {
        Args: {
          p_bac_series: string
          p_keep_ocr_text?: boolean
          p_notes: Json
          p_raw_ocr_text?: string
          p_source?: string
        }
        Returns: Json
      }
      apresbac_search_programs_v2: {
        Args: {
          p_bac_series?: string
          p_limit?: number
          p_preview?: boolean
          p_search?: string
        }
        Returns: {
          academic_year: string
          admission_mode: string
          bac_series: Json
          confidence_label: string
          confidence_score: number
          id: string
          institution: string
          occupations: Json
          outcomes: string
          private_program_status: string
          program_name: string
          public_private_status: string
          published: boolean
          quota_aid_fpp: number
          quota_scholarship: number
          source_page: number
          source_text: string
          special_rules: Json
          subjects_by_series: Json
          university: string
          validation_status: string
        }[]
      }
      apresbac_subject_suggestions_v1: {
        Args: { p_bac_series?: string; p_preview?: boolean }
        Returns: {
          subject_name: string
        }[]
      }
      apresbac_validate_document_v1: {
        Args: {
          p_comment?: string
          p_document_id: string
          p_new_status: string
        }
        Returns: {
          academic_year: string
          authority: string | null
          created_at: string
          created_by: string | null
          document_rules: Json
          id: string
          page_count: number | null
          published: boolean
          source_file_name: string | null
          source_sha256: string
          title: string
          updated_at: string
          validation_status: string
        }
        SetofOptions: {
          from: "*"
          to: "apresbac_reference_documents"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      apresbac_validate_record_v1: {
        Args: { p_comment?: string; p_new_status: string; p_record_id: string }
        Returns: {
          academic_year: string
          admission_mode: string | null
          bac_series: Json | null
          campus: string | null
          confidence_label: string
          confidence_score: number
          created_at: string
          degree: string | null
          document_id: string
          id: string
          institution: string | null
          institution_type: string | null
          occupations: Json | null
          outcomes: string | null
          private_program_status: string | null
          program_name: string | null
          public_private_status: string | null
          published: boolean
          quota_aid_fpp: number | null
          quota_fep: number | null
          quota_scholarship: number | null
          raw_record: Json
          source_page: number
          source_text: string
          special_rules: Json
          subjects_by_series: Json | null
          subjects_source: string | null
          university: string | null
          updated_at: string
          validated_at: string | null
          validation_comment: string | null
          validation_status: string
          validator_id: string | null
          validator_name: string | null
        }
        SetofOptions: {
          from: "*"
          to: "apresbac_program_records"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      assign_admin_role: { Args: { user_email: string }; Returns: string }
      auto_fix_session_issues: {
        Args: { p_bot_id?: string }
        Returns: {
          action_taken: string
          affected_count: number
          details: string
        }[]
      }
      auto_reconcile_session_token: {
        Args: { p_bot_id: string; p_session_token: string }
        Returns: string
      }
      can_view_user_data: { Args: { target_user_id: string }; Returns: boolean }
      check_bot_public_access: {
        Args: { bot_uuid: string }
        Returns: {
          accessible: boolean
          bot_data: Json
          error_message: string
        }[]
      }
      check_ia_creator_limit: {
        Args: { p_creation_type: string; p_user_id: string }
        Returns: Json
      }
      claim_guest_tickets: { Args: { _email: string }; Returns: number }
      cleanup_and_consolidate_chat_data: {
        Args: { p_bot_id?: string }
        Returns: {
          cleaned_sessions: number
          orphaned_messages: number
          reconciled_users: number
        }[]
      }
      cleanup_orphaned_bot_data: {
        Args: never
        Returns: {
          cleaned_links: number
          cleaned_messages: number
          cleaned_sessions: number
          details: Json
        }[]
      }
      cleanup_orphaned_sessions: { Args: never; Returns: number }
      collect_visitor_data: {
        Args: {
          p_collection_method?: string
          p_confidence_score?: number
          p_data_type: string
          p_data_value: string
          p_session_id: string
        }
        Returns: string
      }
      create_bot_user_if_not_exists: {
        Args: {
          p_bot_id: string
          p_session_id: string
          p_user_email?: string
          p_user_name?: string
        }
        Returns: string
      }
      create_notification: {
        Args: {
          p_action_url?: string
          p_content: string
          p_metadata?: Json
          p_title: string
          p_type: string
          p_user_id: string
        }
        Returns: string
      }
      create_or_get_visitor_fingerprint: {
        Args: {
          p_browser_info?: Json
          p_fingerprint_hash: string
          p_language?: string
          p_platform?: string
          p_screen_info?: Json
          p_timezone?: string
          p_user_agent?: string
        }
        Returns: string
      }
      create_shortened_link: {
        Args: { p_bot_id: string; p_owner_id: string }
        Returns: string
      }
      create_visitor_session_final: {
        Args: {
          p_bot_id: string
          p_entry_point?: string
          p_fingerprint_id: string
          p_ip_address?: unknown
          p_referrer_url?: string
          p_utm_campaign?: string
          p_utm_medium?: string
          p_utm_source?: string
        }
        Returns: string
      }
      debug_bot_creation: {
        Args: { p_user_uuid?: string }
        Returns: {
          bot_owner_id: string
          can_create_bot: boolean
          current_bot_count: number
          has_bot_owner: boolean
          max_bots: number
          user_id: string
        }[]
      }
      detect_bot_domain: {
        Args: { p_bot_id: string }
        Returns: {
          confidence_score: number
          domain_id: string
        }[]
      }
      diagnose_all_session_ambiguities: {
        Args: never
        Returns: {
          fix_needed: string
          function_name: string
          issue_description: string
          severity: string
        }[]
      }
      diagnose_bot_session_issues: {
        Args: { p_bot_id?: string }
        Returns: {
          count: number
          details: Json
          issue_type: string
          suggested_action: string
        }[]
      }
      diagnose_session_issues: {
        Args: never
        Returns: {
          count: number
          issue_type: string
          sample_details: Json
        }[]
      }
      diagnose_session_token_ambiguities: {
        Args: never
        Returns: {
          issue_type: string
          message: string
          status: string
        }[]
      }
      diagnose_session_token_issues: {
        Args: never
        Returns: {
          count: number
          details: Json
          issue_type: string
        }[]
      }
      disablelongtransactions: { Args: never; Returns: string }
      dropgeometrycolumn:
        | {
            Args: {
              catalog_name: string
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | {
            Args: {
              column_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { column_name: string; table_name: string }; Returns: string }
      dropgeometrytable:
        | {
            Args: {
              catalog_name: string
              schema_name: string
              table_name: string
            }
            Returns: string
          }
        | { Args: { schema_name: string; table_name: string }; Returns: string }
        | { Args: { table_name: string }; Returns: string }
      enablelongtransactions: { Args: never; Returns: string }
      equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      fa_consume_quota: {
        Args: { p_code: string; p_device_id: string; p_user_id: string }
        Returns: Json
      }
      fa_generate_codes: {
        Args: {
          p_count?: number
          p_expires_at?: string
          p_max_uses?: number
          p_notes?: string
        }
        Returns: {
          active: boolean
          code: string
          created_at: string
          created_by: string | null
          exhausted_at: string | null
          expires_at: string | null
          first_used_at: string | null
          id: string
          last_device_id: string | null
          last_used_at: string | null
          max_uses: number
          notes: string | null
          updated_at: string
          uses_count: number
        }[]
        SetofOptions: {
          from: "*"
          to: "fa_access_codes"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      fix_all_user_issues: {
        Args: never
        Returns: {
          affected_count: number
          details: string
          fix_type: string
        }[]
      }
      fix_session_inconsistencies: {
        Args: never
        Returns: {
          action: string
          count: number
          details: string
        }[]
      }
      generate_public_chat_url: { Args: { p_bot_id: string }; Returns: string }
      generate_short_code: { Args: never; Returns: string }
      geometry: { Args: { "": string }; Returns: unknown }
      geometry_above: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_below: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_cmp: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_contained_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_contains_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_distance_box: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_distance_centroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      geometry_eq: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_ge: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_gt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_le: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_left: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_lt: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overabove: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overbelow: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overlaps_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overleft: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_overright: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_right: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_same_3d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geometry_within: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      geomfromewkt: { Args: { "": string }; Returns: unknown }
      get_admin_dashboard_stats: {
        Args: never
        Returns: {
          active_bots: number
          active_campaigns: number
          active_users_24h: number
          active_users_7d: number
          new_users_30d: number
          revenue_monthly: number
          total_bots: number
          total_campaigns: number
          total_messages_24h: number
          total_subscriptions: number
          total_users: number
        }[]
      }
      get_bot_complete_history: {
        Args: {
          p_bot_id: string
          p_limit?: number
          p_offset?: number
          p_session_filter?: string
        }
        Returns: {
          bot_id: string
          bot_name: string
          bot_user_id: string
          ip_address: string
          message_content: string
          message_id: string
          message_timestamp: string
          message_type: string
          metadata: Json
          owner_id: string
          session_duration_minutes: number
          session_entry_point: string
          session_is_active: boolean
          session_started_at: string
          session_token: string
          session_total_messages: number
          user_agent: string
          user_email: string
          user_first_seen: string
          user_last_active: string
          user_name: string
        }[]
      }
      get_bot_detailed_history: {
        Args: {
          bot_uuid: string
          limit_count?: number
          offset_count?: number
          owner_uuid: string
        }
        Returns: {
          ip_address: string
          message_content: string
          message_id: string
          message_order_in_session: number
          message_timestamp: string
          message_type: string
          session_id: string
          session_start: string
          user_agent: string
          user_email: string
          user_name: string
        }[]
      }
      get_bot_owner_history: {
        Args: {
          p_bot_id: string
          p_limit?: number
          p_offset?: number
          p_session_token?: string
        }
        Returns: {
          bot_name: string
          ip_address: string
          message_content: string
          message_id: string
          message_timestamp: string
          message_type: string
          metadata: Json
          owner_id: string
          session_id: string
          user_agent: string
          user_email: string
          user_name: string
        }[]
      }
      get_bot_owner_stats: {
        Args: { p_bot_id: string }
        Returns: {
          active_users_24h: number
          avg_messages_per_session: number
          bot_id: string
          bot_name: string
          creation_date: string
          is_active: boolean
          last_activity: string
          messages_24h: number
          total_messages: number
          total_sessions: number
          total_users: number
        }[]
      }
      get_chat_history: {
        Args: {
          p_bot_id: string
          p_bot_user_id?: string
          p_session_token?: string
        }
        Returns: Json[]
      }
      get_chat_history_final: {
        Args: {
          p_bot_id: string
          p_bot_user_id?: string
          p_limit?: number
          p_session_token?: string
        }
        Returns: {
          bot_id: string
          bot_user_id: string
          ip_address: string
          message_content: string
          message_id: string
          message_timestamp: string
          message_type: string
          metadata: Json
          session_id: string
          user_agent: string
          user_email: string
          user_name: string
        }[]
      }
      get_final_bot_policies: {
        Args: never
        Returns: {
          description: string
          is_active: boolean
          policy_name: string
          policy_type: string
        }[]
      }
      get_intelligent_suggestions: {
        Args: { p_bot_id: string; p_limit?: number }
        Returns: {
          action_prompt: string
          category: string
          confidence_score: number
          description: string
          domain_name: string
          icon_name: string
          suggestion_id: string
          title: string
        }[]
      }
      get_or_create_bot_owner: { Args: { user_uuid: string }; Returns: string }
      get_or_create_bot_user_for_session: {
        Args: {
          p_bot_id: string
          p_session_token: string
          p_user_name?: string
        }
        Returns: string
      }
      get_owner_all_conversations: {
        Args: { p_bot_filter?: string; p_limit?: number; p_offset?: number }
        Returns: {
          bot_id: string
          bot_name: string
          bot_user_id: string
          conversation_start: string
          is_active_today: boolean
          last_bot_message: string
          last_message_at: string
          last_user_message: string
          message_count: number
          session_id: string
          user_email: string
          user_first_seen: string
          user_last_active: string
          user_name: string
        }[]
      }
      get_owner_complete_stats: {
        Args: { p_owner_user_id?: string }
        Returns: {
          active_bots: number
          active_sessions_24h: number
          active_users_24h: number
          avg_messages_per_session: number
          avg_session_duration: number
          last_activity: string
          messages_24h: number
          top_bot_id: string
          top_bot_messages: number
          top_bot_name: string
          total_bots: number
          total_messages: number
          total_sessions: number
          total_users: number
        }[]
      }
      get_owner_dashboard_stats: {
        Args: { owner_uuid: string }
        Returns: {
          active_bots: number
          active_users_24h: number
          avg_session_duration: number
          last_activity: string
          messages_24h: number
          top_performing_bot_id: string
          top_performing_bot_name: string
          total_bots: number
          total_messages: number
          total_sessions: number
          total_users: number
        }[]
      }
      get_owner_global_stats: {
        Args: never
        Returns: {
          active_bots: number
          active_users_today: number
          messages_today: number
          most_active_bot_id: string
          most_active_bot_name: string
          total_bots: number
          total_conversations: number
          total_messages: number
          total_users: number
        }[]
      }
      get_personal_agent_by_id: {
        Args: { agent_uuid: string }
        Returns: {
          created_at: string
          description: string
          elevenlabs_agent_id: string
          id: string
          is_active: boolean
          name: string
          widget_config: Json
        }[]
      }
      get_unified_chat_history: {
        Args: {
          p_bot_id: string
          p_bot_user_id?: string
          p_limit?: number
          p_session_token?: string
        }
        Returns: {
          bot_id: string
          bot_user_id: string
          ip_address: string
          message_content: string
          message_id: string
          message_timestamp: string
          message_type: string
          metadata: Json
          session_id: string
          user_agent: string
          user_email: string
          user_name: string
        }[]
      }
      get_user_permissions: {
        Args: { user_uuid: string }
        Returns: {
          category: string
          permission_name: string
          source: string
        }[]
      }
      gettransactionid: { Args: never; Returns: unknown }
      grant_whatsapp_permissions_to_user: {
        Args: { target_user_id: string }
        Returns: undefined
      }
      has_partner_permission: {
        Args: {
          _perm: Database["public"]["Enums"]["waouh_partner_permission"]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: { _role_name: string; _user_id: string }
        Returns: boolean
      }
      hide_demo_account_data: {
        Args: { data_value: string; user_id: string }
        Returns: string
      }
      increment_ia_creator_usage: {
        Args: {
          p_creation_type: string
          p_file_size_mb?: number
          p_user_id: string
        }
        Returns: undefined
      }
      is_admin: { Args: { user_uuid?: string }; Returns: boolean }
      is_support_admin: { Args: { _user_id: string }; Returns: boolean }
      is_support_staff: { Args: { _user_id: string }; Returns: boolean }
      is_waouh_partner_owner: {
        Args: { _partner_id: string }
        Returns: boolean
      }
      log_user_activity: {
        Args: {
          p_activity_type: string
          p_description?: string
          p_metadata?: Json
          p_user_id: string
        }
        Returns: string
      }
      longtransactionsenabled: { Args: never; Returns: boolean }
      mark_all_notifications_read: {
        Args: { p_user_id: string }
        Returns: number
      }
      match_agent_chunks: {
        Args: {
          _agent_id: string
          _match_count?: number
          _query_embedding: string
        }
        Returns: {
          content: string
          id: string
          similarity: number
          source_type: string
        }[]
      }
      merge_radar_contacts_duplicates: {
        Args: never
        Returns: {
          merged_count: number
          merged_phone: string
        }[]
      }
      normalize_benin_phone: { Args: { raw: string }; Returns: string }
      populate_geometry_columns:
        | { Args: { tbl_oid: unknown; use_typmod?: boolean }; Returns: number }
        | { Args: { use_typmod?: boolean }; Returns: string }
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: number
      }
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string }
        Returns: string
      }
      postgis_extensions_upgrade: { Args: never; Returns: string }
      postgis_full_version: { Args: never; Returns: string }
      postgis_geos_version: { Args: never; Returns: string }
      postgis_lib_build_date: { Args: never; Returns: string }
      postgis_lib_revision: { Args: never; Returns: string }
      postgis_lib_version: { Args: never; Returns: string }
      postgis_libjson_version: { Args: never; Returns: string }
      postgis_liblwgeom_version: { Args: never; Returns: string }
      postgis_libprotobuf_version: { Args: never; Returns: string }
      postgis_libxml_version: { Args: never; Returns: string }
      postgis_proj_version: { Args: never; Returns: string }
      postgis_scripts_build_date: { Args: never; Returns: string }
      postgis_scripts_installed: { Args: never; Returns: string }
      postgis_scripts_released: { Args: never; Returns: string }
      postgis_svn_version: { Args: never; Returns: string }
      postgis_type_name: {
        Args: {
          coord_dimension: number
          geomname: string
          use_new_name?: boolean
        }
        Returns: string
      }
      postgis_version: { Args: never; Returns: string }
      postgis_wagyu_version: { Args: never; Returns: string }
      reconcile_bot_user_session_token: {
        Args: { p_bot_id: string; p_session_token: string }
        Returns: string
      }
      reconcile_session_final: {
        Args: { p_bot_id: string; p_session_token: string }
        Returns: string
      }
      repair_all_session_inconsistencies: {
        Args: never
        Returns: {
          action_taken: string
          count: number
          details: string
        }[]
      }
      repair_system_final: {
        Args: never
        Returns: {
          action_taken: string
          affected_count: number
          details: string
        }[]
      }
      save_message_final: {
        Args: {
          p_bot_id: string
          p_ip_address?: string
          p_message_content: string
          p_message_type: string
          p_metadata?: Json
          p_session_token: string
          p_user_agent?: string
        }
        Returns: string
      }
      send_manual_bot_response: {
        Args: {
          p_bot_id: string
          p_message_content: string
          p_session_token: string
        }
        Returns: string
      }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      st_3dclosestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3ddistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_3dlongestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmakebox: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_3dmaxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_3dshortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_addpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_angle:
        | { Args: { line1: unknown; line2: unknown }; Returns: number }
        | {
            Args: { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown }
            Returns: number
          }
      st_area:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_asencodedpolyline: {
        Args: { geom: unknown; nprecision?: number }
        Returns: string
      }
      st_asewkt: { Args: { "": string }; Returns: string }
      st_asgeojson:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | {
            Args: {
              geom_column?: string
              maxdecimaldigits?: number
              pretty_bool?: boolean
              r: Record<string, unknown>
            }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_asgml:
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
            }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
        | {
            Args: {
              geog: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown
              id?: string
              maxdecimaldigits?: number
              nprefix?: string
              options?: number
              version: number
            }
            Returns: string
          }
      st_askml:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; nprefix?: string }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_aslatlontext: {
        Args: { geom: unknown; tmpl?: string }
        Returns: string
      }
      st_asmarc21: { Args: { format?: string; geom: unknown }; Returns: string }
      st_asmvtgeom: {
        Args: {
          bounds: unknown
          buffer?: number
          clip_geom?: boolean
          extent?: number
          geom: unknown
        }
        Returns: unknown
      }
      st_assvg:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; rel?: number }
            Returns: string
          }
        | { Args: { "": string }; Returns: string }
      st_astext: { Args: { "": string }; Returns: string }
      st_astwkb:
        | {
            Args: {
              geom: unknown
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
        | {
            Args: {
              geom: unknown[]
              ids: number[]
              prec?: number
              prec_m?: number
              prec_z?: number
              with_boxes?: boolean
              with_sizes?: boolean
            }
            Returns: string
          }
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number }
        Returns: string
      }
      st_azimuth:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_boundingdiagonal: {
        Args: { fits?: boolean; geom: unknown }
        Returns: unknown
      }
      st_buffer:
        | {
            Args: { geom: unknown; options?: string; radius: number }
            Returns: unknown
          }
        | {
            Args: { geom: unknown; quadsegs: number; radius: number }
            Returns: unknown
          }
      st_centroid: { Args: { "": string }; Returns: unknown }
      st_clipbybox2d: {
        Args: { box: unknown; geom: unknown }
        Returns: unknown
      }
      st_closestpoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_collect: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_concavehull: {
        Args: {
          param_allow_holes?: boolean
          param_geom: unknown
          param_pctconvex: number
        }
        Returns: unknown
      }
      st_contains: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_coorddim: { Args: { geometry: unknown }; Returns: number }
      st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_crosses: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number }
        Returns: unknown
      }
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_disjoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_distance:
        | {
            Args: { geog1: unknown; geog2: unknown; use_spheroid?: boolean }
            Returns: number
          }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
      st_distancesphere:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
        | {
            Args: { geom1: unknown; geom2: unknown; radius: number }
            Returns: number
          }
      st_distancespheroid: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_dwithin: {
        Args: {
          geog1: unknown
          geog2: unknown
          tolerance: number
          use_spheroid?: boolean
        }
        Returns: boolean
      }
      st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_expand:
        | { Args: { box: unknown; dx: number; dy: number }; Returns: unknown }
        | {
            Args: { box: unknown; dx: number; dy: number; dz?: number }
            Returns: unknown
          }
        | {
            Args: {
              dm?: number
              dx: number
              dy: number
              dz?: number
              geom: unknown
            }
            Returns: unknown
          }
      st_force3d: { Args: { geom: unknown; zvalue?: number }; Returns: unknown }
      st_force3dm: {
        Args: { geom: unknown; mvalue?: number }
        Returns: unknown
      }
      st_force3dz: {
        Args: { geom: unknown; zvalue?: number }
        Returns: unknown
      }
      st_force4d: {
        Args: { geom: unknown; mvalue?: number; zvalue?: number }
        Returns: unknown
      }
      st_generatepoints:
        | { Args: { area: unknown; npoints: number }; Returns: unknown }
        | {
            Args: { area: unknown; npoints: number; seed: number }
            Returns: unknown
          }
      st_geogfromtext: { Args: { "": string }; Returns: unknown }
      st_geographyfromtext: { Args: { "": string }; Returns: unknown }
      st_geohash:
        | { Args: { geog: unknown; maxchars?: number }; Returns: string }
        | { Args: { geom: unknown; maxchars?: number }; Returns: string }
      st_geomcollfromtext: { Args: { "": string }; Returns: unknown }
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean
          g: unknown
          max_iter?: number
          tolerance?: number
        }
        Returns: unknown
      }
      st_geometryfromtext: { Args: { "": string }; Returns: unknown }
      st_geomfromewkt: { Args: { "": string }; Returns: unknown }
      st_geomfromgeojson:
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": string }; Returns: unknown }
      st_geomfromgml: { Args: { "": string }; Returns: unknown }
      st_geomfromkml: { Args: { "": string }; Returns: unknown }
      st_geomfrommarc21: { Args: { marc21xml: string }; Returns: unknown }
      st_geomfromtext: { Args: { "": string }; Returns: unknown }
      st_gmltosql: { Args: { "": string }; Returns: unknown }
      st_hasarc: { Args: { geometry: unknown }; Returns: boolean }
      st_hausdorffdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_hexagon: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_hexagongrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_interpolatepoint: {
        Args: { line: unknown; point: unknown }
        Returns: number
      }
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_intersects:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown }
        Returns: Database["public"]["CompositeTypes"]["valid_detail"]
        SetofOptions: {
          from: "*"
          to: "valid_detail"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      st_length:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number }
      st_letters: { Args: { font?: Json; letters: string }; Returns: unknown }
      st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown }
        Returns: number
      }
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string }
        Returns: unknown
      }
      st_linefromtext: { Args: { "": string }; Returns: unknown }
      st_linelocatepoint: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_linetocurve: { Args: { geometry: unknown }; Returns: unknown }
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number }
        Returns: unknown
      }
      st_locatebetween: {
        Args: {
          frommeasure: number
          geometry: unknown
          leftrightoffset?: number
          tomeasure: number
        }
        Returns: unknown
      }
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number }
        Returns: unknown
      }
      st_longestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makebox2d: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makeline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_makevalid: {
        Args: { geom: unknown; params: string }
        Returns: unknown
      }
      st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: number
      }
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number }
        Returns: unknown
      }
      st_mlinefromtext: { Args: { "": string }; Returns: unknown }
      st_mpointfromtext: { Args: { "": string }; Returns: unknown }
      st_mpolyfromtext: { Args: { "": string }; Returns: unknown }
      st_multilinestringfromtext: { Args: { "": string }; Returns: unknown }
      st_multipointfromtext: { Args: { "": string }; Returns: unknown }
      st_multipolygonfromtext: { Args: { "": string }; Returns: unknown }
      st_node: { Args: { g: unknown }; Returns: unknown }
      st_normalize: { Args: { geom: unknown }; Returns: unknown }
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string }
        Returns: unknown
      }
      st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_overlaps: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: boolean
      }
      st_perimeter: {
        Args: { geog: unknown; use_spheroid?: boolean }
        Returns: number
      }
      st_pointfromtext: { Args: { "": string }; Returns: unknown }
      st_pointm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
        }
        Returns: unknown
      }
      st_pointz: {
        Args: {
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_pointzm: {
        Args: {
          mcoordinate: number
          srid?: number
          xcoordinate: number
          ycoordinate: number
          zcoordinate: number
        }
        Returns: unknown
      }
      st_polyfromtext: { Args: { "": string }; Returns: unknown }
      st_polygonfromtext: { Args: { "": string }; Returns: unknown }
      st_project: {
        Args: { azimuth: number; distance: number; geog: unknown }
        Returns: unknown
      }
      st_quantizecoordinates: {
        Args: {
          g: unknown
          prec_m?: number
          prec_x: number
          prec_y?: number
          prec_z?: number
        }
        Returns: unknown
      }
      st_reduceprecision: {
        Args: { geom: unknown; gridsize: number }
        Returns: unknown
      }
      st_relate: { Args: { geom1: unknown; geom2: unknown }; Returns: string }
      st_removerepeatedpoints: {
        Args: { geom: unknown; tolerance?: number }
        Returns: unknown
      }
      st_segmentize: {
        Args: { geog: unknown; max_segment_length: number }
        Returns: unknown
      }
      st_setsrid:
        | { Args: { geog: unknown; srid: number }; Returns: unknown }
        | { Args: { geom: unknown; srid: number }; Returns: unknown }
      st_sharedpaths: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_shortestline: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number }
        Returns: unknown
      }
      st_split: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
      st_square: {
        Args: { cell_i: number; cell_j: number; origin?: unknown; size: number }
        Returns: unknown
      }
      st_squaregrid: {
        Args: { bounds: unknown; size: number }
        Returns: Record<string, unknown>[]
      }
      st_srid:
        | { Args: { geog: unknown }; Returns: number }
        | { Args: { geom: unknown }; Returns: number }
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number }
        Returns: unknown[]
      }
      st_swapordinates: {
        Args: { geom: unknown; ords: unknown }
        Returns: unknown
      }
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number }
        Returns: unknown
      }
      st_symmetricdifference: {
        Args: { geom1: unknown; geom2: unknown }
        Returns: unknown
      }
      st_tileenvelope: {
        Args: {
          bounds?: unknown
          margin?: number
          x: number
          y: number
          zoom: number
        }
        Returns: unknown
      }
      st_touches: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_transform:
        | {
            Args: { from_proj: string; geom: unknown; to_proj: string }
            Returns: unknown
          }
        | {
            Args: { from_proj: string; geom: unknown; to_srid: number }
            Returns: unknown
          }
        | { Args: { geom: unknown; to_proj: string }; Returns: unknown }
      st_triangulatepolygon: { Args: { g1: unknown }; Returns: unknown }
      st_union:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
        | {
            Args: { geom1: unknown; geom2: unknown; gridsize: number }
            Returns: unknown
          }
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number }
        Returns: unknown
      }
      st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean }
      st_wkbtosql: { Args: { wkb: string }; Returns: unknown }
      st_wkttosql: { Args: { "": string }; Returns: unknown }
      st_wrapx: {
        Args: { geom: unknown; move: number; wrap: number }
        Returns: unknown
      }
      system_health_check: {
        Args: never
        Returns: {
          metric_name: string
          metric_value: string
          status: string
        }[]
      }
      test_absolute_session_resolution: {
        Args: never
        Returns: {
          details: string
          test_category: string
          test_result: string
        }[]
      }
      test_bot_creation_fix: {
        Args: never
        Returns: {
          details: string
          status: string
          test_name: string
        }[]
      }
      test_bot_creation_fixed: {
        Args: never
        Returns: {
          details: string
          status: string
          test_name: string
        }[]
      }
      test_complete_bot_creation_flow: {
        Args: { p_user_id?: string }
        Returns: {
          details: string
          step_name: string
          success: boolean
        }[]
      }
      test_final_session_resolution: {
        Args: never
        Returns: {
          details: string
          test_category: string
          test_result: string
        }[]
      }
      test_owner_access_complete: {
        Args: never
        Returns: {
          data_preview: Json
          details: string
          status: string
          test_name: string
        }[]
      }
      test_session_token_resolution: {
        Args: never
        Returns: {
          details: string
          status: string
          test_name: string
        }[]
      }
      test_system_final: {
        Args: never
        Returns: {
          details: string
          status: string
          test_name: string
        }[]
      }
      track_link_click:
        | {
            Args: {
              p_ip_address?: unknown
              p_referrer?: string
              p_short_code: string
              p_user_agent?: string
            }
            Returns: string
          }
        | {
            Args: {
              p_referrer?: string
              p_short_code: string
              p_user_agent?: string
            }
            Returns: string
          }
      track_visitor_event: {
        Args: {
          p_element_class?: string
          p_element_id?: string
          p_event_data?: Json
          p_event_type: string
          p_page_url?: string
          p_session_id: string
        }
        Returns: string
      }
      transfer_local_businesses_to_prospects: {
        Args: { business_ids: string[]; target_database_id: string }
        Returns: Json
      }
      unlockrows: { Args: { "": string }; Returns: number }
      updategeometrysrid: {
        Args: {
          catalogn_name: string
          column_name: string
          new_srid_in: number
          schema_name: string
          table_name: string
        }
        Returns: string
      }
      user_has_any_permission: {
        Args: { permission_names: string[]; user_uuid: string }
        Returns: boolean
      }
      user_has_permission: {
        Args: { permission_name: string; user_uuid: string }
        Returns: boolean
      }
      user_owns_bot: { Args: { p_bot_id: string }; Returns: boolean }
      user_owns_campaign: { Args: { p_campaign_id: string }; Returns: boolean }
      user_owns_prospect: { Args: { p_prospect_id: string }; Returns: boolean }
      user_owns_whatsapp_account: { Args: { acc_id: string }; Returns: boolean }
      validate_owner_complete_access: {
        Args: never
        Returns: {
          result_details: Json
          status: string
          validation_step: string
        }[]
      }
      verify_bot_access_final: { Args: { p_bot_id: string }; Returns: boolean }
      waouh_accept_negotiation_atomic: {
        Args: {
          p_actor_role?: string
          p_actor_user_id?: string
          p_commission_rate?: number
          p_correlation_id?: string
          p_negotiation_id: string
          p_thread_id: string
        }
        Returns: Json
      }
      waouh_accept_negotiation_atomic_impl_20261005: {
        Args: {
          p_actor_role?: string
          p_actor_user_id?: string
          p_commission_rate?: number
          p_correlation_id?: string
          p_negotiation_id: string
          p_thread_id: string
        }
        Returns: Json
      }
      waouh_adjust_partner_stock: {
        Args: {
          p_movement_type?: string
          p_note?: string
          p_product_id: string
          p_quantity: number
          p_stock_minimum?: number
          p_stock_target?: number
        }
        Returns: Json
      }
      waouh_admin_data_backfill: {
        Args: { p_limit?: number; p_table: string }
        Returns: Json
      }
      waouh_admin_data_get: {
        Args: { p_before_revision?: number; p_id: number }
        Returns: Json
      }
      waouh_admin_data_list: {
        Args: {
          p_cursor?: string
          p_cursor_id?: number
          p_limit?: number
          p_provider?: string
          p_query?: string
          p_sort?: string
          p_source?: string
          p_state?: string
        }
        Returns: Json
      }
      waouh_admin_data_overview: { Args: never; Returns: Json }
      waouh_admin_data_revise: {
        Args: {
          p_expected_revision: number
          p_id: number
          p_patch: Json
          p_reason: string
          p_state: string
        }
        Returns: Json
      }
      waouh_admin_frontend_modules_state: {
        Args: never
        Returns: {
          access_enabled: boolean
          automation_enabled: boolean
          enabled: boolean
          label: string
          module_key: string
          role_names: string[]
          section: string
          updated_at: string
        }[]
      }
      waouh_admin_nexus_control: { Args: never; Returns: Json }
      waouh_admin_reconcile_chat: { Args: { p_mode?: string }; Returns: Json }
      waouh_admin_set_module_control: {
        Args: {
          p_automation_enabled?: boolean
          p_enabled?: boolean
          p_maintenance_message?: string
          p_metadata?: Json
          p_module_key: string
        }
        Returns: {
          automation_enabled: boolean
          created_at: string
          description: string | null
          enabled: boolean
          label: string
          maintenance_message: string | null
          metadata: Json
          module_key: string
          updated_at: string
          updated_by: string | null
        }
        SetofOptions: {
          from: "*"
          to: "waouh_admin_module_controls"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      waouh_admin_signal_fabric_search: {
        Args: {
          p_city?: string
          p_contactability?: string
          p_family?: string
          p_intent?: string
          p_limit?: number
          p_offset?: number
          p_operational_state?: string
          p_q?: string
          p_source?: string
        }
        Returns: {
          actor_type: string
          brand: string
          catalog_id: string
          category: string
          city: string
          completeness: number
          condition: string
          contactability_level: string
          currency: string
          evidence: Json
          fabric_id: string
          has_contact: boolean
          has_photo: boolean
          has_price: boolean
          intent: string
          is_catalog_mutable: boolean
          model: string
          nexus_managed: boolean
          observed_at: string
          operational_state: string
          photo_url: string
          price_max: number
          price_min: number
          quality_tier: string
          raw_text: string
          source_family: string
          source_key: string
          source_label: string
          source_record_id: string
          source_url: string
          subject: string
          trust_score: number
          verified: boolean
        }[]
      }
      waouh_admin_signal_fabric_stats: { Args: never; Returns: Json }
      waouh_admin_update_module: {
        Args: {
          p_access?: boolean
          p_automation?: boolean
          p_module_key: string
          p_role_names?: string[]
          p_visible?: boolean
        }
        Returns: undefined
      }
      waouh_admin_waha_directory: {
        Args: { p_limit?: number; p_offset?: number; p_q?: string }
        Returns: {
          display_name: string
          id: string
          jid: string
          last_synced_at: string
          lid: string
          phone_e164: string
          pushname: string
          session: string
          source: string
          total_count: number
        }[]
      }
      waouh_append_conversation_bus_event: {
        Args: {
          p_article_id?: string
          p_channel?: string
          p_deal_id?: string
          p_direction?: string
          p_event_type: string
          p_external_ref?: string
          p_fabric_id?: string
          p_journey_id?: string
          p_mandate_id?: string
          p_negotiation_id?: string
          p_owner_id: string
          p_payload?: Json
          p_thread_id?: string
        }
        Returns: string
      }
      waouh_append_dossier_event: {
        Args: {
          p_data?: Json
          p_dossier_id: string
          p_entity_id?: string
          p_entity_type: string
          p_event_key: string
          p_event_type: string
          p_owner_id: string
        }
        Returns: number
      }
      waouh_append_opportunity_journey_event: {
        Args: {
          p_contactability_level?: string
          p_event?: Json
          p_journey_id: string
          p_last_action?: string
          p_last_message?: string
          p_next_action?: string
          p_progress?: number
          p_stage: string
        }
        Returns: {
          actionability_score: number
          actor_name: string | null
          article_id: string | null
          avatar_message: string | null
          city: string | null
          completed_at: string | null
          contact_channel: string | null
          contact_id: string | null
          contact_last4: string | null
          contact_pack: Json
          contactability_level: string
          created_at: string
          deal_id: string | null
          dossier_id: string | null
          entity_id: string | null
          fabric_id: string
          id: string
          last_action: string | null
          last_activity_at: string | null
          last_contact_at: string | null
          last_message: string | null
          last_response_at: string | null
          mandate_id: string | null
          masked_contact: Json | null
          metadata: Json
          mode: string
          negotiation_id: string | null
          next_action: string | null
          next_best_action: string
          owner_id: string
          progress: number | null
          proposed_amount: number | null
          readiness_level: string
          readiness_score: number
          source_key: string | null
          source_url: string | null
          stage: string | null
          started_at: string | null
          state: string
          subject: string | null
          target_waouh_user_id: string | null
          thread_id: string | null
          timeline: Json | null
          title: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "waouh_opportunity_journeys"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      waouh_article_distance_km: {
        Args: { p_article: string; p_lat: number; p_lng: number }
        Returns: number
      }
      waouh_avatar_accept_approved_offer: {
        Args: {
          p_actor_role?: string
          p_actor_user_id?: string
          p_approval_id: string
          p_commission_rate?: number
          p_correlation_id?: string
          p_negotiation_id: string
          p_thread_id: string
        }
        Returns: Json
      }
      waouh_avatar_bridge_missions: {
        Args: { p_limit?: number }
        Returns: number
      }
      waouh_avatar_claim_contact: {
        Args: { p_endpoint: string; p_journey_id: string; p_owner_id: string }
        Returns: boolean
      }
      waouh_avatar_claim_worker: { Args: { p_token: string }; Returns: boolean }
      waouh_avatar_mission_metrics: {
        Args: { p_owner_id: string }
        Returns: {
          agreed: number
          completed: number
          delivered: number
          discovered: number
          mandate_id: string
          queued: number
          replied: number
          sent: number
        }[]
      }
      waouh_avatar_release_worker: {
        Args: { p_token: string }
        Returns: undefined
      }
      waouh_backfill_message_threads: {
        Args: { p_before?: string; p_limit?: number }
        Returns: Json
      }
      waouh_bi_store_source: {
        Args: {
          p_columns?: Json
          p_metadata?: Json
          p_name: string
          p_rows?: Json
          p_source_type: string
          p_source_url?: string
        }
        Returns: string
      }
      waouh_business_bundle: {
        Args: { p_actor: string; p_mid: string }
        Returns: Json
      }
      waouh_business_command: {
        Args: { p: Json; p_action: string; p_actor: string }
        Returns: Json
      }
      waouh_business_open: { Args: { p: Json; p_actor: string }; Returns: Json }
      waouh_catalog_admin_entry: { Args: { p_id: string }; Returns: Json }
      waouh_collection_admin: {
        Args: { p_action: string; p_data?: Json }
        Returns: Json
      }
      waouh_collection_admin_ops: {
        Args: { p_action: string; p_data?: Json }
        Returns: Json
      }
      waouh_collection_admin_v1: {
        Args: { p_action: string; p_data?: Json }
        Returns: Json
      }
      waouh_collection_api_preview: {
        Args: { p_entry: number; p_provider: string }
        Returns: Json
      }
      waouh_collection_cancel_dossier: {
        Args: { p_dossier: string; p_owner: string }
        Returns: number
      }
      waouh_collection_claim: { Args: { p_id?: string }; Returns: Json }
      waouh_collection_claim_feed: { Args: never; Returns: Json }
      waouh_collection_claim_targeted: {
        Args: { p_handlers: string[] }
        Returns: Json
      }
      waouh_collection_claim_v1: { Args: { p_id?: string }; Returns: Json }
      waouh_collection_commit_document: {
        Args: {
          p_document: string
          p_etag: string
          p_facts: Json
          p_hash: string
          p_last_modified: string
        }
        Returns: boolean
      }
      waouh_collection_connect_entry: {
        Args: { p_entry: number; p_hash: string }
        Returns: string
      }
      waouh_collection_connection_audit: { Args: never; Returns: Json }
      waouh_collection_current_envelope: {
        Args: { p_envelope: Json }
        Returns: Json
      }
      waouh_collection_defer: { Args: { p_job: string }; Returns: undefined }
      waouh_collection_engine_token: { Args: never; Returns: string }
      waouh_collection_enqueue: {
        Args: {
          p_dossier?: string
          p_handler: string
          p_inline?: boolean
          p_key: string
          p_lane: string
          p_owner?: string
          p_payload?: Json
          p_provider: string
          p_target?: string
        }
        Returns: Json
      }
      waouh_collection_enqueue_before_catalog: {
        Args: {
          p_dossier?: string
          p_handler: string
          p_inline?: boolean
          p_key: string
          p_lane: string
          p_owner?: string
          p_payload?: Json
          p_provider: string
          p_target?: string
        }
        Returns: Json
      }
      waouh_collection_enqueue_v1: {
        Args: {
          p_dossier?: string
          p_handler: string
          p_inline?: boolean
          p_key: string
          p_lane: string
          p_owner?: string
          p_payload?: Json
          p_provider: string
          p_target?: string
        }
        Returns: Json
      }
      waouh_collection_expire_stale: { Args: never; Returns: number }
      waouh_collection_field: {
        Args: {
          p_hours: number
          p_observed: string
          p_supported?: boolean
          p_value: Json
        }
        Returns: Json
      }
      waouh_collection_finish: {
        Args: { p_job: string; p_report: Json; p_token: string }
        Returns: boolean
      }
      waouh_collection_finish_with_source: {
        Args: { p_job: string; p_report: Json; p_token: string }
        Returns: boolean
      }
      waouh_collection_heartbeat: { Args: { p_data: Json }; Returns: undefined }
      waouh_collection_ingest_commerce: {
        Args: { p_job: string; p_row: Json; p_token: string }
        Returns: Json
      }
      waouh_collection_material_payload: { Args: { p: Json }; Returns: Json }
      waouh_collection_observe: {
        Args: {
          p_data: Json
          p_hash: string
          p_identity: string
          p_job: string
          p_kind: string
          p_token: string
        }
        Returns: Json
      }
      waouh_collection_observe_commerce: {
        Args: {
          p_hash: string
          p_item: Json
          p_job: string
          p_token: string
          p_url: string
        }
        Returns: Json
      }
      waouh_collection_observe_v1: {
        Args: {
          p_data: Json
          p_hash: string
          p_identity: string
          p_job: string
          p_kind: string
          p_token: string
        }
        Returns: Json
      }
      waouh_collection_pause_entry: {
        Args: { p_entry: number }
        Returns: boolean
      }
      waouh_collection_publish_catalog: {
        Args: { p_hash: string; p_job: string; p_row: Json; p_token: string }
        Returns: string
      }
      waouh_collection_publish_listing: {
        Args: {
          p_contacts?: Json
          p_hash: string
          p_job: string
          p_row: Json
          p_token: string
        }
        Returns: string
      }
      waouh_collection_publish_official: {
        Args: { p_hash: string; p_job: string; p_row: Json; p_token: string }
        Returns: string
      }
      waouh_collection_reserve: {
        Args: {
          p_config: string
          p_delta?: number
          p_job: string
          p_token: string
        }
        Returns: boolean
      }
      waouh_collection_reserve_api_site: {
        Args: {
          p_config: string
          p_job: string
          p_pages: number
          p_token: string
        }
        Returns: boolean
      }
      waouh_collection_reserve_page: {
        Args: { p_host: string; p_limit: number }
        Returns: boolean
      }
      waouh_collection_reserve_v1: {
        Args: {
          p_config: string
          p_delta?: number
          p_job: string
          p_token: string
        }
        Returns: boolean
      }
      waouh_collection_safe_time: { Args: { value: string }; Returns: string }
      waouh_collection_schedule: {
        Args: { p_handler?: string }
        Returns: number
      }
      waouh_collection_source_envelope: {
        Args: { p: Database["public"]["Tables"]["waouh_data_records"]["Row"] }
        Returns: Json
      }
      waouh_collection_stop_unproductive: { Args: never; Returns: number }
      waouh_collection_touch_document: {
        Args: { p_document: string }
        Returns: boolean
      }
      waouh_contact_stats: { Args: never; Returns: Json }
      waouh_convergence_bundle: {
        Args: { p_actor: string; p_id: string }
        Returns: Json
      }
      waouh_convergence_command: {
        Args: { p?: Json; p_action: string; p_actor: string }
        Returns: Json
      }
      waouh_create_partner_stock_product: {
        Args: {
          p_business_id: string
          p_category?: string
          p_description?: string
          p_name: string
          p_partner_id: string
          p_price?: number
          p_stock?: number
          p_stock_minimum?: number
          p_stock_target?: number
          p_unit?: string
        }
        Returns: Json
      }
      waouh_data_admin_allowed: { Args: never; Returns: boolean }
      waouh_data_capture: {
        Args: {
          p_deleted?: boolean
          p_initial?: boolean
          p_row: Json
          p_table: string
        }
        Returns: number
      }
      waouh_data_patch_conflicts: {
        Args: { p: Database["public"]["Tables"]["waouh_data_records"]["Row"] }
        Returns: boolean
      }
      waouh_data_require_admin: { Args: never; Returns: undefined }
      waouh_data_sanitize: { Args: { p: Json }; Returns: Json }
      waouh_data_timestamp: { Args: { p: string }; Returns: string }
      waouh_discovery_facts: { Args: { value: Json }; Returns: Json }
      waouh_enqueue_outbound: {
        Args: {
          p_payload: Json
          p_template: string
          p_to_phone: string
          p_to_user_id: string
        }
        Returns: string
      }
      waouh_enqueue_outbound_v2: {
        Args: {
          p_channel?: string
          p_dedupe_key?: string
          p_event_type?: string
          p_image_url?: string
          p_message_id?: string
          p_payload: Json
          p_template: string
          p_to_phone: string
          p_to_user_id: string
          p_transaction_id?: string
          p_web_session_id?: string
        }
        Returns: string
      }
      waouh_enrichment_request: {
        Args: {
          p_dossier?: string
          p_field: string
          p_owner?: string
          p_query?: string
          p_record: number
          p_url?: string
        }
        Returns: Json
      }
      waouh_enrichment_resolve: {
        Args: {
          p_evidence: Json
          p_job: string
          p_title: string
          p_token: string
          p_url: string
        }
        Returns: boolean
      }
      waouh_evidence_ttl_seconds: { Args: { p_field: string }; Returns: number }
      waouh_external_ack: {
        Args: { p_provider_message_id: string; p_status: string }
        Returns: boolean
      }
      waouh_external_exchange_mutate: {
        Args: {
          p_agreement_id?: string
          p_invite_id?: string
          p_journey_id: string
          p_operation: string
          p_request_id: string
          p_role: string
          p_terms?: Json
          p_text?: string
        }
        Returns: Json
      }
      waouh_guardian_activate: { Args: never; Returns: boolean }
      waouh_guardian_begin_tick: { Args: never; Returns: boolean }
      waouh_guardian_claim_restart: {
        Args: { p_request_id: string }
        Returns: Json
      }
      waouh_guardian_client_event: {
        Args: {
          p_code: string
          p_platform: string
          p_surface: string
          p_user_id: string
        }
        Returns: boolean
      }
      waouh_guardian_collectors_enabled: { Args: never; Returns: Json }
      waouh_guardian_configure: {
        Args: {
          p_actor_id: string
          p_auto_repair: boolean
          p_maintenance_minutes: number
        }
        Returns: Json
      }
      waouh_guardian_finish_restart: {
        Args: { p_action_id: string; p_reason: string; p_status: string }
        Returns: Json
      }
      waouh_guardian_housekeeping: { Args: never; Returns: undefined }
      waouh_guardian_metrics: { Args: never; Returns: Json }
      waouh_guardian_observe: {
        Args: {
          p_cause: string
          p_component: string
          p_details?: Json
          p_latency_ms?: number
          p_observed_at: string
          p_observer: string
          p_report_id: string
          p_status: string
        }
        Returns: Json
      }
      waouh_guardian_probe_actor: { Args: { p_token: string }; Returns: string }
      waouh_install_background_ticks: {
        Args: { p_base_url?: string; p_public_key?: string }
        Returns: Json
      }
      waouh_link_session: {
        Args: { p_session_id: string; p_user_id: string }
        Returns: undefined
      }
      waouh_mark_conversation_read: {
        Args: { p_conv_id: string }
        Returns: undefined
      }
      waouh_match_signal: { Args: { p_signal_id: string }; Returns: Json }
      waouh_merge_duplicate_entities: {
        Args: { p_limit?: number }
        Returns: number
      }
      waouh_mission_measurements: {
        Args: { p_dossier_id: string; p_owner_id: string }
        Returns: Json
      }
      waouh_module_access_allowed: { Args: { p_key: string }; Returns: boolean }
      waouh_module_control_state: {
        Args: { p_module_key: string }
        Returns: Json
      }
      waouh_module_policy: {
        Args: { p_user_id?: string }
        Returns: {
          access_enabled: boolean
          automation_enabled: boolean
          module_key: string
          visible: boolean
        }[]
      }
      waouh_normalize_bj_phone: { Args: { input: string }; Returns: string }
      waouh_notify_expiring_mandates: { Args: never; Returns: number }
      waouh_open_mission_dossier: {
        Args: {
          p_dossier_id?: string
          p_goal: string
          p_mode: string
          p_owner_id: string
          p_request_key: string
        }
        Returns: {
          created_at: string
          goal: string
          id: string
          mode: string
          owner_id: string
          request_key: string
        }
        SetofOptions: {
          from: "*"
          to: "waouh_mission_dossiers"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      waouh_phone_identity_key: { Args: { p_phone: string }; Returns: string }
      waouh_pick_notification_identity: {
        Args: { p_auth_user_id: string }
        Returns: {
          user_id: string
          web_session_id: string
        }[]
      }
      waouh_pipeline_cron_health: { Args: never; Returns: Json }
      waouh_point_distance_km: {
        Args: { p_lat: number; p_lng: number; p_user: string }
        Returns: number
      }
      waouh_presence_can_access_site: {
        Args: { p_site_id: string }
        Returns: boolean
      }
      waouh_presence_can_manage_site: {
        Args: { p_site_id: string }
        Returns: boolean
      }
      waouh_presence_claim_memberships: { Args: never; Returns: number }
      waouh_presence_claim_memberships_v5: { Args: never; Returns: number }
      waouh_presence_create_site_v5: {
        Args: {
          p_active: boolean
          p_address: string
          p_latitude: number
          p_longitude: number
          p_max_accuracy_meters: number
          p_name: string
          p_radius_meters: number
          p_require_employee_code: boolean
          p_require_geolocation: boolean
          p_require_pin: boolean
          p_responsible_whatsapp: string
        }
        Returns: {
          active: boolean
          address: string | null
          created_at: string
          id: string
          latitude: number
          longitude: number
          max_accuracy_meters: number
          name: string
          radius_meters: number
          require_employee_code: boolean
          require_geolocation: boolean
          require_pin: boolean
          responsible_whatsapp: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "waouh_presence_sites"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      waouh_presence_dashboard_v5: {
        Args: { p_site_id?: string }
        Returns: Json
      }
      waouh_presence_distance_meters: {
        Args: { lat1: number; lat2: number; lon1: number; lon2: number }
        Returns: number
      }
      waouh_presence_is_manager: {
        Args: { p_site_id: string }
        Returns: boolean
      }
      waouh_presence_phone_digits: { Args: { value: string }; Returns: string }
      waouh_presence_preview_qr_v5: { Args: { p_token: string }; Returns: Json }
      waouh_presence_public_preview_v6: {
        Args: { p_token: string }
        Returns: Json
      }
      waouh_presence_record_qr_action: {
        Args: {
          p_accuracy_meters?: number
          p_action: string
          p_latitude?: number
          p_longitude?: number
          p_token: string
        }
        Returns: Json
      }
      waouh_presence_record_qr_action_public_v6: {
        Args: {
          p_accuracy_meters: number
          p_action: string
          p_employee_code: string
          p_latitude: number
          p_longitude: number
          p_pin: string
          p_request_id?: string
          p_token: string
        }
        Returns: Json
      }
      waouh_presence_record_qr_action_v5: {
        Args: {
          p_accuracy_meters: number
          p_action: string
          p_employee_code: string
          p_latitude: number
          p_longitude: number
          p_pin: string
          p_request_id?: string
          p_token: string
        }
        Returns: Json
      }
      waouh_presence_set_member_status_v5: {
        Args: { p_member_id: string; p_status: string }
        Returns: undefined
      }
      waouh_presence_update_site_v5: {
        Args: {
          p_active: boolean
          p_address: string
          p_latitude: number
          p_longitude: number
          p_max_accuracy_meters: number
          p_name: string
          p_radius_meters: number
          p_require_employee_code: boolean
          p_require_geolocation: boolean
          p_require_pin: boolean
          p_responsible_whatsapp: string
          p_site_id: string
        }
        Returns: {
          active: boolean
          address: string | null
          created_at: string
          id: string
          latitude: number
          longitude: number
          max_accuracy_meters: number
          name: string
          radius_meters: number
          require_employee_code: boolean
          require_geolocation: boolean
          require_pin: boolean
          responsible_whatsapp: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "waouh_presence_sites"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      waouh_presence_upsert_member: {
        Args: {
          p_display_name: string
          p_email?: string
          p_phone?: string
          p_role?: string
          p_site_id: string
        }
        Returns: {
          created_at: string
          display_name: string
          employee_code: string
          id: string
          member_email: string | null
          member_phone: string | null
          member_user_id: string | null
          pin_hash: string | null
          role: string
          site_id: string
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "waouh_presence_members"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      waouh_presence_upsert_member_v5: {
        Args: {
          p_display_name: string
          p_email: string
          p_employee_code: string
          p_member_id: string
          p_phone: string
          p_pin: string
          p_role: string
          p_site_id: string
        }
        Returns: {
          created_at: string
          display_name: string
          employee_code: string
          id: string
          member_email: string | null
          member_phone: string | null
          member_user_id: string | null
          pin_hash: string | null
          role: string
          site_id: string
          status: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "waouh_presence_members"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      waouh_product_owner: { Args: { p_product_id: string }; Returns: string }
      waouh_promote_signal: { Args: { p_signal_id: string }; Returns: Json }
      waouh_radar_forget: { Args: { p_phone: string }; Returns: undefined }
      waouh_reconcile_chat_integrity: {
        Args: { p_commission_rate?: number; p_mode?: string }
        Returns: Json
      }
      waouh_record_chat_message: {
        Args: {
          p_actions?: Json
          p_attachments?: Json
          p_channel?: string
          p_conversation_id?: string
          p_correlation_id?: string
          p_dedupe_key?: string
          p_direction?: string
          p_enqueue_whatsapp?: boolean
          p_image_url?: string
          p_intent?: string
          p_mirror_to_other_party?: boolean
          p_payload_extra?: Json
          p_phone_number?: string
          p_recipient_user_id?: string
          p_sender_user_id?: string
          p_template?: string
          p_text?: string
          p_thread_id: string
        }
        Returns: Json
      }
      waouh_record_commerce_event: {
        Args: {
          p_actor_role?: string
          p_actor_user_id?: string
          p_article_id?: string
          p_correlation_id?: string
          p_deal_id?: string
          p_entity_id?: string
          p_entity_type: string
          p_event_type: string
          p_negotiation_id?: string
          p_next_state?: string
          p_payload?: Json
          p_previous_state?: string
          p_thread_id?: string
          p_transaction_id?: string
        }
        Returns: string
      }
      waouh_record_mission_proofs: {
        Args: {
          p_dossier_id: string
          p_fingerprint: string
          p_owner_id: string
          p_proofs: Json
          p_subject_ref: string
        }
        Returns: undefined
      }
      waouh_record_partner_stock_movement: {
        Args: {
          p_movement_type: string
          p_note?: string
          p_product_id: string
          p_quantity: number
          p_reason: string
        }
        Returns: Json
      }
      waouh_require_module_access: {
        Args: { p_key: string }
        Returns: undefined
      }
      waouh_reserve_mission_provider_call: {
        Args: {
          p_config_id: string
          p_delta?: number
          p_dossier_id: string
          p_operation: string
          p_owner_id: string
          p_provider: string
        }
        Returns: boolean
      }
      waouh_reserve_radar_usage: {
        Args: { p_config_id: string; p_delta?: number }
        Returns: boolean
      }
      waouh_resolve_phone: { Args: { input: string }; Returns: string }
      waouh_room_apply_reply: {
        Args: {
          p_amount?: number
          p_kind: string
          p_message: string
          p_revision: number
          p_room: string
        }
        Returns: boolean
      }
      waouh_room_assign_courier: {
        Args: {
          p_courier: string
          p_room: string
          p_text: string
          p_token_hash: string
        }
        Returns: boolean
      }
      waouh_room_attach_guest: { Args: { p_room: string }; Returns: boolean }
      waouh_room_attach_pending_guest: {
        Args: { p_room: string }
        Returns: boolean
      }
      waouh_room_cascade_transfer: {
        Args: {
          p_candidate: string
          p_open: Json
          p_revision: number
          p_room: string
        }
        Returns: Json
      }
      waouh_room_command: {
        Args: { p: Json; p_action: string; p_actor: string }
        Returns: Json
      }
      waouh_room_contact_candidates: {
        Args: { p_limit?: number }
        Returns: {
          room_id: string
        }[]
      }
      waouh_room_delivery_complete: {
        Args: { p_room: string }
        Returns: boolean
      }
      waouh_room_delivery_view: {
        Args: { p_actor: string; p_room: string }
        Returns: Json
      }
      waouh_room_guest_actor: { Args: never; Returns: string }
      waouh_room_guest_stop: { Args: { p_room: string }; Returns: undefined }
      waouh_room_guidance: { Args: { p: Json; p_now?: string }; Returns: Json }
      waouh_room_record_outreach_ack: {
        Args: { p_provider_message_id: string; p_status: string }
        Returns: undefined
      }
      waouh_room_reject_delivery_code: {
        Args: { p_room: string }
        Returns: undefined
      }
      waouh_room_snapshot: {
        Args: {
          p_actor: string
          p_before?: number
          p_before_message?: string
          p_room: string
        }
        Returns: Json
      }
      waouh_room_tick: {
        Args: { p_limit?: number; p_room_id?: string }
        Returns: number
      }
      waouh_same_person: {
        Args: { p_a: string; p_b: string }
        Returns: boolean
      }
      waouh_same_user_identity: {
        Args: { p_a: string; p_b: string }
        Returns: boolean
      }
      waouh_schedule_avatar_briefing: { Args: never; Returns: boolean }
      waouh_schedule_nexus_followup: { Args: never; Returns: boolean }
      waouh_schedule_opportunity_worker: {
        Args: { p_base_url?: string }
        Returns: boolean
      }
      waouh_schedule_push_tick: {
        Args: { p_base_url?: string }
        Returns: boolean
      }
      waouh_search_canonical: {
        Args: { p_id: string; p_sources?: string[] }
        Returns: string
      }
      waouh_search_current: { Args: { evidence: Json }; Returns: boolean }
      waouh_search_domain: { Args: { value: Json }; Returns: string }
      waouh_search_group: {
        Args: {
          p_alias: string
          p_keep: string
          p_reason: string
          p_same_offer: boolean
        }
        Returns: boolean
      }
      waouh_search_normalize: { Args: { value: string }; Returns: string }
      waouh_search_references: {
        Args: { p_sources: string[]; value: Json }
        Returns: Json
      }
      waouh_search_refresh_id: { Args: { p_id: string }; Returns: undefined }
      waouh_search_unified:
        | {
            Args: {
              p_budget?: number
              p_city?: string
              p_country?: string
              p_domain?: string
              p_internal_only?: boolean
              p_limit?: number
              p_mode?: string
              p_offset?: number
              p_query: string
              p_sources?: string[]
            }
            Returns: Json
          }
        | {
            Args: {
              in_categorie?: string
              in_lat?: number
              in_lng?: number
              in_source?: string
              in_type?: string
              in_ville?: string
              include_inactive?: boolean
              max_results?: number
              only_verified?: boolean
              q?: string
              radius_km?: number
            }
            Returns: {
              business_id: string
              categorie: string
              date_publication: string
              description: string
              devise: string
              distance_km: number
              expires_at: string
              id: string
              is_active: boolean
              last_seen_at: string
              lat: number
              lng: number
              partner_id: string
              photos: string[]
              priority_rank: number
              prix_max: number
              prix_min: number
              qualite_score: number
              quartier: string
              source: Database["public"]["Enums"]["waouh_catalog_source"]
              source_ref_id: string
              sous_categorie: string
              titre: string
              type: Database["public"]["Enums"]["waouh_catalog_type"]
              vendeur_mobile_money: string
              vendeur_nom: string
              vendeur_phone: string
              vendeur_phone_norm: string
              vendeur_whatsapp: string
              vendeur_whatsapp_norm: string
              verified: boolean
              ville: string
            }[]
          }
      waouh_session_scope_allowed_for_actor: {
        Args: { p_auth_user_id: string; p_session_id: string }
        Returns: boolean
      }
      waouh_set_partner_stock: {
        Args: {
          p_new_stock: number
          p_note?: string
          p_product_id: string
          p_stock_minimum: number
          p_stock_target?: number
        }
        Returns: Json
      }
      waouh_smart_contextualize_payload: {
        Args: { p_intent: string; p_payload: Json }
        Returns: Json
      }
      waouh_smart_enrich_payload: {
        Args: {
          p_article_id: string
          p_event_id: string
          p_intent: string
          p_payload: Json
          p_text: string
          p_thread_id: string
        }
        Returns: Json
      }
      waouh_stock_list_sources: {
        Args: never
        Returns: {
          can_sync: boolean
          created_at: string
          id: string
          last_error: string
          last_synced_at: string
          name: string
          row_count: number
          source_type: string
          status: string
        }[]
      }
      waouh_tel_claim_inbox: {
        Args: { p_limit?: number; p_worker_token?: string }
        Returns: {
          attempts: number
          error_code: string | null
          event_kind: string
          id: string
          locked_at: string | null
          locked_by: string | null
          max_attempts: number
          message_id: string | null
          payload_encrypted: string | null
          payload_hash: string
          processed_at: string | null
          provider: string
          provider_event_id: string
          received_at: string
          scheduled_at: string
          sender_hash: string
          status: string
        }[]
        SetofOptions: {
          from: "*"
          to: "waouh_tel_processed_events"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      waouh_tel_claim_outbox: {
        Args: { p_limit?: number; p_worker_token?: string }
        Returns: {
          attempts: number
          bypass_consent: boolean
          channel_preference: string
          created_at: string
          dedupe_key: string | null
          id: string
          last_error: string | null
          locked_at: string | null
          locked_by: string | null
          max_attempts: number
          message_kind: string
          payload: Json
          provider_message_id: string | null
          scheduled_at: string
          sent_at: string | null
          source_message_id: string | null
          status: string
          target_thread_id: string | null
          target_user_id: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "waouh_tel_outbox"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      waouh_tel_enqueue_events: { Args: { p_events: Json }; Returns: number }
      waouh_tel_erase_user: {
        Args: { p_tel_user_id: string }
        Returns: boolean
      }
      waouh_tel_install_dispatch_cron: { Args: never; Returns: boolean }
      waouh_tel_retry_worker_ready: {
        Args: { p_internal_secret_sha256: string }
        Returns: boolean
      }
      waouh_tel_runtime_readiness: { Args: never; Returns: Json }
      waouh_tel_runtime_secret: { Args: { p_name: string }; Returns: string }
      waouh_tel_set_consent_state: {
        Args: {
          p_action: string
          p_channel: string
          p_tel_user_id: string
          p_terms_version: string
        }
        Returns: boolean
      }
      waouh_tel_set_runtime_secret: {
        Args: { p_name: string; p_value: string }
        Returns: boolean
      }
      waouh_uninstall_background_ticks: { Args: never; Returns: number }
      waouh_unschedule_opportunity_worker: { Args: never; Returns: boolean }
      waouh_user_pair_distance_km: {
        Args: { p_user_a: string; p_user_b: string }
        Returns: number
      }
      waouh_verify_runtime_internal_token: {
        Args: { p_token: string }
        Returns: boolean
      }
      waouh_verify_tick_secret: { Args: { p_secret: string }; Returns: boolean }
      waouh_visible_modules_for_user: {
        Args: { p_user_id?: string }
        Returns: string[]
      }
      waouh_wa_governor_record: {
        Args: { p_error?: string; p_id: string; p_outcome: string }
        Returns: undefined
      }
      waouh_wa_governor_status: { Args: never; Returns: Json }
      waouh_wa_governor_take: {
        Args: { p_kind: string; p_phone?: string }
        Returns: Json
      }
      waouh_waha_report: {
        Args: { p_audit_id: number; p_status: number }
        Returns: undefined
      }
      waouh_waha_take: { Args: { p_scope: string }; Returns: Json }
    }
    Enums: {
      waouh_catalog_source: "partner" | "chat" | "radar"
      waouh_catalog_type: "offer" | "demand"
      waouh_partner_activity_type:
        | "business_created"
        | "business_updated"
        | "business_deleted"
        | "product_created"
        | "product_updated"
        | "product_deleted"
        | "sale_recorded"
        | "sale_confirmed"
        | "sale_paid"
        | "sale_cancelled"
        | "payout_requested"
        | "payout_paid"
        | "status_changed"
        | "permission_granted"
        | "permission_revoked"
        | "kyc_verified"
      waouh_partner_permission:
        | "can_add_business"
        | "can_edit_business"
        | "can_delete_business"
        | "can_add_product"
        | "can_edit_product"
        | "can_delete_product"
        | "can_record_sale"
        | "can_request_payout"
        | "can_invite_subagent"
    }
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null
        geom: unknown
      }
      valid_detail: {
        valid: boolean | null
        reason: string | null
        location: unknown
      }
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
      waouh_catalog_source: ["partner", "chat", "radar"],
      waouh_catalog_type: ["offer", "demand"],
      waouh_partner_activity_type: [
        "business_created",
        "business_updated",
        "business_deleted",
        "product_created",
        "product_updated",
        "product_deleted",
        "sale_recorded",
        "sale_confirmed",
        "sale_paid",
        "sale_cancelled",
        "payout_requested",
        "payout_paid",
        "status_changed",
        "permission_granted",
        "permission_revoked",
        "kyc_verified",
      ],
      waouh_partner_permission: [
        "can_add_business",
        "can_edit_business",
        "can_delete_business",
        "can_add_product",
        "can_edit_product",
        "can_delete_product",
        "can_record_sale",
        "can_request_payout",
        "can_invite_subagent",
      ],
    },
  },
} as const

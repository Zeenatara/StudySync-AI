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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      messages: {
        Row: {
          author_name: string
          body: string
          created_at: string
          id: string
          room_id: string
          user_id: string
        }
        Insert: {
          author_name?: string
          body: string
          created_at?: string
          id?: string
          room_id: string
          user_id: string
        }
        Update: {
          author_name?: string
          body?: string
          created_at?: string
          id?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          education_level: string | null
          full_name: string
          goals: string[]
          handle: string | null
          id: string
          initials: string
          interests: string[]
          major: string | null
          streak: number
          study_times: string[]
          university: string | null
          updated_at: string
          year: string | null
        }
        Insert: {
          created_at?: string
          education_level?: string | null
          full_name?: string
          goals?: string[]
          handle?: string | null
          id: string
          initials?: string
          interests?: string[]
          major?: string | null
          streak?: number
          study_times?: string[]
          university?: string | null
          updated_at?: string
          year?: string | null
        }
        Update: {
          created_at?: string
          education_level?: string | null
          full_name?: string
          goals?: string[]
          handle?: string | null
          id?: string
          initials?: string
          interests?: string[]
          major?: string | null
          streak?: number
          study_times?: string[]
          university?: string | null
          updated_at?: string
          year?: string | null
        }
        Relationships: []
      }
      room_members: {
        Row: {
          camera: boolean
          display_name: string
          hand_raised: boolean
          id: string
          initials: string
          joined_at: string
          left_at: string | null
          muted: boolean
          role: string
          room_id: string
          user_id: string
        }
        Insert: {
          camera?: boolean
          display_name?: string
          hand_raised?: boolean
          id?: string
          initials?: string
          joined_at?: string
          left_at?: string | null
          muted?: boolean
          role?: string
          room_id: string
          user_id: string
        }
        Update: {
          camera?: boolean
          display_name?: string
          hand_raised?: boolean
          id?: string
          initials?: string
          joined_at?: string
          left_at?: string | null
          muted?: boolean
          role?: string
          room_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_members_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      room_state: {
        Row: {
          code: string
          goal: string
          goal_progress: number
          language: string
          room_id: string
          updated_at: string
          updated_by: string | null
          whiteboard_note: string
        }
        Insert: {
          code?: string
          goal?: string
          goal_progress?: number
          language?: string
          room_id: string
          updated_at?: string
          updated_by?: string | null
          whiteboard_note?: string
        }
        Update: {
          code?: string
          goal?: string
          goal_progress?: number
          language?: string
          room_id?: string
          updated_at?: string
          updated_by?: string | null
          whiteboard_note?: string
        }
        Relationships: [
          {
            foreignKeyName: "room_state_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: true
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      rooms: {
        Row: {
          capacity: number
          created_at: string
          focus_score: number
          host_id: string | null
          host_name: string
          id: string
          name: string
          slug: string
          starts_at: string | null
          status: string
          subject: string
          tags: string[]
          topic: string
          updated_at: string
        }
        Insert: {
          capacity?: number
          created_at?: string
          focus_score?: number
          host_id?: string | null
          host_name?: string
          id?: string
          name: string
          slug: string
          starts_at?: string | null
          status?: string
          subject?: string
          tags?: string[]
          topic?: string
          updated_at?: string
        }
        Update: {
          capacity?: number
          created_at?: string
          focus_score?: number
          host_id?: string | null
          host_name?: string
          id?: string
          name?: string
          slug?: string
          starts_at?: string | null
          status?: string
          subject?: string
          tags?: string[]
          topic?: string
          updated_at?: string
        }
        Relationships: []
      }
      study_sessions: {
        Row: {
          ended_at: string | null
          focus_score: number
          id: string
          minutes: number
          room_id: string | null
          started_at: string
          subject: string
          topic: string
          user_id: string
        }
        Insert: {
          ended_at?: string | null
          focus_score?: number
          id?: string
          minutes?: number
          room_id?: string | null
          started_at?: string
          subject?: string
          topic?: string
          user_id: string
        }
        Update: {
          ended_at?: string | null
          focus_score?: number
          id?: string
          minutes?: number
          room_id?: string | null
          started_at?: string
          subject?: string
          topic?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "study_sessions_room_id_fkey"
            columns: ["room_id"]
            isOneToOne: false
            referencedRelation: "rooms"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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

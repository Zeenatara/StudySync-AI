CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT 'Student',
  initials text NOT NULL DEFAULT 'ST',
  handle text,
  university text,
  major text,
  year text,
  education_level text,
  interests text[] NOT NULL DEFAULT '{}',
  study_times text[] NOT NULL DEFAULT '{}',
  goals text[] NOT NULL DEFAULT '{}',
  streak integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "profiles_select" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE TABLE public.rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  subject text NOT NULL DEFAULT 'Open study',
  topic text NOT NULL DEFAULT '',
  host_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  host_name text NOT NULL DEFAULT 'StudySync',
  capacity integer NOT NULL DEFAULT 8,
  status text NOT NULL DEFAULT 'idle',
  focus_score integer NOT NULL DEFAULT 0,
  tags text[] NOT NULL DEFAULT '{}',
  starts_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rooms TO authenticated;
GRANT ALL ON public.rooms TO service_role;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "rooms_select" ON public.rooms FOR SELECT TO authenticated USING (true);
CREATE POLICY "rooms_insert_own" ON public.rooms FOR INSERT TO authenticated WITH CHECK (auth.uid() = host_id);
CREATE POLICY "rooms_update_host" ON public.rooms FOR UPDATE TO authenticated USING (auth.uid() = host_id) WITH CHECK (auth.uid() = host_id);
CREATE POLICY "rooms_delete_host" ON public.rooms FOR DELETE TO authenticated USING (auth.uid() = host_id);

CREATE TABLE public.room_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Student',
  initials text NOT NULL DEFAULT 'ST',
  role text NOT NULL DEFAULT 'Member',
  muted boolean NOT NULL DEFAULT false,
  camera boolean NOT NULL DEFAULT true,
  hand_raised boolean NOT NULL DEFAULT false,
  joined_at timestamptz NOT NULL DEFAULT now(),
  left_at timestamptz,
  UNIQUE (room_id, user_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_members TO authenticated;
GRANT ALL ON public.room_members TO service_role;
ALTER TABLE public.room_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "room_members_select" ON public.room_members FOR SELECT TO authenticated USING (true);
CREATE POLICY "room_members_insert_own" ON public.room_members FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "room_members_update_own" ON public.room_members FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "room_members_delete_own" ON public.room_members FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text NOT NULL DEFAULT 'Student',
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.messages TO authenticated;
GRANT ALL ON public.messages TO service_role;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "messages_select" ON public.messages FOR SELECT TO authenticated USING (true);
CREATE POLICY "messages_insert_own" ON public.messages FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "messages_delete_own" ON public.messages FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.room_state (
  room_id uuid PRIMARY KEY REFERENCES public.rooms(id) ON DELETE CASCADE,
  code text NOT NULL DEFAULT '',
  language text NOT NULL DEFAULT 'Python 3',
  whiteboard_note text NOT NULL DEFAULT '',
  goal text NOT NULL DEFAULT '',
  goal_progress integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.room_state TO authenticated;
GRANT ALL ON public.room_state TO service_role;
ALTER TABLE public.room_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "room_state_select" ON public.room_state FOR SELECT TO authenticated USING (true);
CREATE POLICY "room_state_insert" ON public.room_state FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "room_state_update" ON public.room_state FOR UPDATE TO authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.study_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  room_id uuid REFERENCES public.rooms(id) ON DELETE SET NULL,
  subject text NOT NULL DEFAULT 'Open study',
  topic text NOT NULL DEFAULT '',
  minutes integer NOT NULL DEFAULT 0,
  focus_score integer NOT NULL DEFAULT 0,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_sessions TO authenticated;
GRANT ALL ON public.study_sessions TO service_role;
ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "study_sessions_own" ON public.study_sessions FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER rooms_updated_at BEFORE UPDATE ON public.rooms FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  name text;
BEGIN
  name := coalesce(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1), 'Student');
  INSERT INTO public.profiles (id, full_name, initials, handle, education_level, interests)
  VALUES (
    NEW.id,
    name,
    upper(left(split_part(name, ' ', 1), 1) || coalesce(left(nullif(split_part(name, ' ', 2), ''), 1), '')),
    '@' || lower(regexp_replace(split_part(coalesce(NEW.email, name), '@', 1), '[^a-zA-Z0-9]', '', 'g')),
    NEW.raw_user_meta_data ->> 'education_level',
    coalesce((NEW.raw_user_meta_data ->> 'interests')::text[], '{}')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE public.messages REPLICA IDENTITY FULL;
ALTER TABLE public.room_members REPLICA IDENTITY FULL;
ALTER TABLE public.room_state REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.room_state;

INSERT INTO public.rooms (slug, name, subject, topic, host_name, capacity, status, focus_score, tags, starts_at) VALUES
  ('dsa-grind', 'DSA Grind Night', 'Computer Science', 'Graphs & shortest paths', 'Arnav M.', 8, 'live', 87, ARRAY['Coding','Interview prep'], NULL),
  ('signals-lab', 'Signals & Systems Lab', 'Electronics', 'Fourier transforms worksheet', 'Priya K.', 6, 'live', 92, ARRAY['Problem sets','Whiteboard'], NULL),
  ('organic-chem', 'Organic Chemistry Review', 'Chemistry', 'Reaction mechanisms', 'Devansh R.', 10, 'scheduled', 78, ARRAY['Exam prep'], now() + interval '45 minutes'),
  ('thesis-cowork', 'Thesis Co-working', 'Open study', 'Silent pomodoro, cameras on', 'Meera S.', 12, 'live', 95, ARRAY['Pomodoro','Quiet'], NULL),
  ('linear-algebra', 'Linear Algebra Doubts', 'Mathematics', 'Eigenvalues & diagonalisation', 'Rahul T.', 8, 'idle', 71, ARRAY['Doubt clearing'], NULL),
  ('ml-paper-club', 'ML Paper Club', 'Computer Science', 'Attention is all you need', 'Ananya B.', 15, 'scheduled', 83, ARRAY['Reading group'], now() + interval '1 day');

INSERT INTO public.room_state (room_id, code, goal, goal_progress)
SELECT id, '', 'Finish the session goal', 0 FROM public.rooms;
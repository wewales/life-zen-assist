CREATE TABLE public.timed_premium_sessions (
 user_id uuid NOT NULL,
 feature_path text NOT NULL,
 completed_waits integer NOT NULL DEFAULT 0 CHECK (completed_waits BETWEEN 0 AND 2),
 wait_started_at timestamptz,
 expires_at timestamptz,
 PRIMARY KEY (user_id, feature_path)
);
GRANT SELECT ON public.timed_premium_sessions TO authenticated;
GRANT ALL ON public.timed_premium_sessions TO service_role;
ALTER TABLE public.timed_premium_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own timed access" ON public.timed_premium_sessions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE FUNCTION public.timed_premium_access(feature_input text, action_input text DEFAULT 'status') RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
 uid uuid := auth.uid();
 s public.timed_premium_sessions%ROWTYPE;
 t timestamptz := clock_timestamp();
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Sign in to unlock a feature'; END IF;
 IF feature_input NOT IN ('/social-fixer','/expense-finder','/conflict-resolver','/time-scheduler','/commute-optimizer','/digital-wellness') OR action_input NOT IN ('status','start','complete') THEN RAISE EXCEPTION 'Invalid timer request'; END IF;
 INSERT INTO public.timed_premium_sessions(user_id,feature_path) VALUES(uid,feature_input) ON CONFLICT DO NOTHING;
 SELECT * INTO s FROM public.timed_premium_sessions WHERE user_id=uid AND feature_path=feature_input FOR UPDATE;
 IF s.expires_at IS NOT NULL AND s.expires_at <= t THEN
   s.completed_waits := 0; s.wait_started_at := NULL; s.expires_at := NULL;
 END IF;
 IF s.expires_at IS NULL THEN
   IF action_input='start' AND s.wait_started_at IS NULL AND s.completed_waits < 2 THEN s.wait_started_at := t;
   ELSIF action_input='complete' AND s.wait_started_at IS NOT NULL AND t >= s.wait_started_at + interval '10 seconds' THEN
     s.completed_waits := s.completed_waits + 1; s.wait_started_at := NULL;
     IF s.completed_waits=2 THEN s.expires_at := t + interval '2 minutes'; END IF;
   END IF;
 END IF;
 UPDATE public.timed_premium_sessions SET completed_waits=s.completed_waits,wait_started_at=s.wait_started_at,expires_at=s.expires_at WHERE user_id=uid AND feature_path=feature_input;
 RETURN jsonb_build_object('completed',s.completed_waits,'waitEndsAt',CASE WHEN s.wait_started_at IS NOT NULL THEN s.wait_started_at + interval '10 seconds' ELSE NULL END,'expiresAt',s.expires_at,'serverNow',t);
END; $$;
REVOKE ALL ON FUNCTION public.timed_premium_access(text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.timed_premium_access(text,text) TO authenticated;

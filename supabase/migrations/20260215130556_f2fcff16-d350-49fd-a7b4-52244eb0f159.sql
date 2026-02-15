
-- Create email OTP codes table
CREATE TABLE public.email_otp_codes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  is_used BOOLEAN NOT NULL DEFAULT false,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  used_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS (no policies - access only via SECURITY DEFINER functions)
ALTER TABLE public.email_otp_codes ENABLE ROW LEVEL SECURITY;

-- Index for fast lookups
CREATE INDEX idx_email_otp_codes_email_code ON public.email_otp_codes (email, code);

-- RPC function to verify OTP
CREATE OR REPLACE FUNCTION public.verify_email_otp(email_input TEXT, code_input TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  otp_record RECORD;
BEGIN
  email_input := LOWER(TRIM(email_input));
  code_input := TRIM(code_input);

  SELECT * INTO otp_record
  FROM public.email_otp_codes
  WHERE email = email_input AND code = code_input
  ORDER BY created_at DESC
  LIMIT 1
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'invalid_code');
  END IF;

  IF otp_record.is_used THEN
    RETURN json_build_object('success', false, 'error', 'already_used');
  END IF;

  IF otp_record.expires_at < NOW() THEN
    RETURN json_build_object('success', false, 'error', 'expired');
  END IF;

  UPDATE public.email_otp_codes
  SET is_used = true, used_at = NOW()
  WHERE id = otp_record.id;

  RETURN json_build_object('success', true);
END;
$$;

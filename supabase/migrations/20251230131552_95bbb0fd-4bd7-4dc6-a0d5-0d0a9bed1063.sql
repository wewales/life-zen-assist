-- Create table for premium verification codes
CREATE TABLE public.premium_codes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  is_used BOOLEAN NOT NULL DEFAULT false,
  used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.premium_codes ENABLE ROW LEVEL SECURITY;

-- Allow anyone to check if a code exists and is valid (for verification)
CREATE POLICY "Anyone can verify codes"
ON public.premium_codes
FOR SELECT
USING (true);

-- Only allow updating codes that haven't been used
CREATE POLICY "Anyone can mark code as used"
ON public.premium_codes
FOR UPDATE
USING (is_used = false);

-- Insert some initial verification codes (you can add more later)
INSERT INTO public.premium_codes (code) VALUES 
  ('PREMIUM-001'),
  ('PREMIUM-002'),
  ('PREMIUM-003');
-- Drop existing permissive policies
DROP POLICY IF EXISTS "Anyone can verify codes" ON public.premium_codes;
DROP POLICY IF EXISTS "Anyone can mark code as used" ON public.premium_codes;

-- Create a secure function to verify and redeem premium codes
-- This function uses SECURITY DEFINER to bypass RLS and perform atomic operations
CREATE OR REPLACE FUNCTION public.verify_and_redeem_code(code_input TEXT)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  code_record RECORD;
  result JSON;
BEGIN
  -- Normalize the input code
  code_input := UPPER(TRIM(code_input));
  
  -- Check if the code exists
  SELECT * INTO code_record
  FROM public.premium_codes
  WHERE code = code_input
  FOR UPDATE; -- Lock the row to prevent race conditions
  
  IF NOT FOUND THEN
    RETURN json_build_object('success', false, 'error', 'invalid_code');
  END IF;
  
  -- Check if already used
  IF code_record.is_used THEN
    RETURN json_build_object('success', false, 'error', 'already_used');
  END IF;
  
  -- Mark as used
  UPDATE public.premium_codes
  SET is_used = true, used_at = NOW()
  WHERE id = code_record.id;
  
  RETURN json_build_object('success', true);
END;
$$;

-- No RLS policies needed on the table since we're using a secure function
-- The table is now completely locked down from direct access
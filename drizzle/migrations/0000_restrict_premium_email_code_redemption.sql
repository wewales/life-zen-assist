REVOKE EXECUTE ON FUNCTION public.verify_email_otp(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_email_otp(text, text) TO service_role;
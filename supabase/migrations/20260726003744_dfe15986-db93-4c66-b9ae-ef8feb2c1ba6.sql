UPDATE auth.users
SET encrypted_password = extensions.crypt('20y40n2011g', extensions.gen_salt('bf', 10)),
    email_confirmed_at = COALESCE(email_confirmed_at, now()),
    updated_at = now()
WHERE email = 'chero.admin@gmail.com';
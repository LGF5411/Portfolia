/* Lobby site switches (the same values as on lobby-voice.online on 6 Dec 2026).
     reportApi — the bug report form sends to the "report" Edge Function instead of opening a mail app;
     status    — the support page shows whether the call server is answering;
     accounts  — "Log in" leads to the login page (sign in, sign up, nickname, password, delete account);
     webApp    — address of the browser version: "Open in browser" leads there. Empty — those buttons hide.
   supabaseUrl and supabaseKey are the public project address and the publishable key, the same ones
   the Lobby app ships with. Never put a service_role / secret key here. */
window.LOBBY_CONFIG = {
  reportApi: true,
  status: true,
  accounts: true,
  webApp: 'https://app.lobby-voice.online',
  supabaseUrl: 'https://bqjizqxewnfemvxkkijz.supabase.co',
  supabaseKey: 'sb_publishable_9hzTq4rwwRe_ebHT6N_ABg_NPoRVYad'
};

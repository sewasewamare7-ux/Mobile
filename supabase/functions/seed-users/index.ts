import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !supabaseServiceKey) {
      return new Response(JSON.stringify({ error: "Missing env vars" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const roles = [
      { role_name: "CEO", role_level: 1, email: "ceo@lakeview.equb", password: "LakeviewCEO2024!", full_name: "Abebe Kebede", phone: "+251911000001" },
      { role_name: "BOARD", role_level: 2, email: "board@lakeview.equb", password: "LakeviewBOARD2024!", full_name: "Tigist Haile", phone: "+251911000002" },
      { role_name: "SYSADMIN", role_level: 3, email: "sysadmin@lakeview.equb", password: "LakeviewSYS2024!", full_name: "Dawit Mekonnen", phone: "+251911000003" },
      { role_name: "CFO", role_level: 4, email: "cfo@lakeview.equb", password: "LakeviewCFO2024!", full_name: "Hirut Tadesse", phone: "+251911000004" },
      { role_name: "OPS_MANAGER", role_level: 5, email: "ops@lakeview.equb", password: "LakeviewOPS2024!", full_name: "Solomon Bekele", phone: "+251911000005" },
      { role_name: "FINANCE_OFFICER", role_level: 6, email: "finance@lakeview.equb", password: "LakeviewFIN2024!", full_name: "Meron Alemu", phone: "+251911000006" },
      { role_name: "GROUP_ADMIN", role_level: 7, email: "groupadmin@lakeview.equb", password: "LakeviewGRP2024!", full_name: "Bereket Tsegaye", phone: "+251911000007" },
      { role_name: "AUDITOR", role_level: 8, email: "auditor@lakeview.equb", password: "LakeviewAUD2024!", full_name: "Yonas Girma", phone: "+251911000008" },
      { role_name: "SUPPORT", role_level: 9, email: "support@lakeview.equb", password: "LakeviewSUP2024!", full_name: "Selamawit Fikre", phone: "+251911000009" },
      { role_name: "MEMBER", role_level: 10, email: "member@lakeview.equb", password: "LakeviewMEM2024!", full_name: "Mulugeta Assefa", phone: "+251911000010" },
    ];

    const createdUsers = [];

    for (const role of roles) {
      const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
        email: role.email,
        password: role.password,
        email_confirm: true,
        user_metadata: { full_name: role.full_name, phone_number: role.phone },
      });

      if (authError) {
        console.error(`Error creating ${role.role_name}:`, authError);
        continue;
      }

      const userId = authUser.user?.id;
      if (!userId) continue;

      const { error: profileError } = await supabase.from("users").upsert({
        user_id: userId,
        full_name: role.full_name,
        phone_number: role.phone,
        email: role.email,
        password_hash: "",
        kyc_level: role.role_name === "MEMBER" ? 1 : 3,
        kyc_status: role.role_name === "MEMBER" ? "UNVERIFIED" : "APPROVED",
        preferred_lang: "am",
        is_active: true,
        is_suspended: false,
      }, { onConflict: "user_id" });

      if (profileError) {
        console.error(`Error inserting profile for ${role.role_name}:`, profileError);
      }

      const { data: roleData } = await supabase.from("roles").select("role_id").eq("role_name", role.role_name).single();
      if (roleData) {
        await supabase.from("user_roles").upsert({
          user_id: userId,
          role_id: roleData.role_id,
          assigned_at: new Date().toISOString(),
        }, { onConflict: "user_id, role_id, scope_type, scope_id" });
      }

      createdUsers.push({ role: role.role_name, email: role.email, user_id: userId });
    }

    return new Response(JSON.stringify({ success: true, users: createdUsers }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});

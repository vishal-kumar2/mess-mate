import prisma from "../config/db.js";
import supabaseAdmin from "../config/supabase.js";

/**
 * Verifies the Supabase access token sent by the frontend, then attaches
 * req.user with the INTERNAL Prisma user (same shape every other
 * controller already expects: { id, role, email, supabase_id }).
 *
 * On a user's very first authenticated request after signing up via
 * Supabase, this auto-creates their row in our own "User" table
 * (linked by email, then by supabase_id going forward).
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const token = authHeader.split(" ")[1];

    // Asking Supabase's Auth server to validate the token is more robust
    // than manually verifying the JWT ourselves — it also catches banned
    // or deleted users and works regardless of Supabase's signing key setup.
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({ success: false, message: "Invalid or expired token" });
    }

    const supaUser = data.user;

    // Supabase won't set this until the user clicks the verification link
    // in their email (assuming "Confirm email" is enabled in your Supabase
    // Auth settings — it is by default).
    if (!supaUser.email_confirmed_at) {
      return res.status(403).json({ success: false, message: "Please verify your email before continuing" });
    }

    let user = await prisma.user.findUnique({ where: { supabase_id: supaUser.id } });

    if (!user) {
      // First request after signup — link or create the local profile row.
      const name =
        supaUser.user_metadata?.name ||
        supaUser.user_metadata?.full_name ||
        supaUser.email.split("@")[0];

      // hostel_id, if the frontend passed it as signup metadata
      // (supabase.auth.signUp({ options: { data: { hostel_id } } }))
      const metaHostelId = supaUser.user_metadata?.hostel_id
        ? Number(supaUser.user_metadata.hostel_id)
        : null;

      let hostel_id = null;
      if (metaHostelId) {
        const hostel = await prisma.hostel.findUnique({ where: { id: metaHostelId } });
        if (hostel) hostel_id = metaHostelId;
        // if invalid, we silently leave it null rather than blocking login —
        // the student can still fix it later via PUT /api/auth/complete-profile
      }

      user = await prisma.user.upsert({
        where: { email: supaUser.email },
        update: { supabase_id: supaUser.id },
        create: {
          supabase_id: supaUser.id,
          email: supaUser.email,
          name,
          role: "STUDENT",
          hostel_id,
        },
      });
    }

    req.user = { id: user.id, role: user.role, email: user.email, supabase_id: user.supabase_id };
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error);
    return res.status(401).json({ success: false, message: "Invalid Token" });
  }
};

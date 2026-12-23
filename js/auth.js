// ==========================================
// GST Billing - Supabase Authentication
// ==========================================

const GST_AUTH_URL =
  "https://bxcsrfuxrjepjtctefoq.supabase.co";

const GST_AUTH_KEY =
  "sb_publishable_tx1XYOXrUNVtuDrhRbLVRA_nXQscflf";

// Initialize Supabase authentication
const authClient = window.supabase.createClient(
  GST_AUTH_URL,
  GST_AUTH_KEY,
  {
    auth: {
      storageKey: "gst-auth-session",
      persistSession: true,
      autoRefreshToken: true
    }
  }
);

// Authentication state
let gstAuthSession = null;
let otpBusy = false;

// Check authentication client
function requireOTPClient() {
  if (!authClient) {
    throw new Error("Supabase authentication is not initialized.");
  }

  return authClient;
}

// Validate email or mobile number
function normalizeOTPContact(raw) {
  const value = String(raw || "").trim();

  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return {
      target: value.toLowerCase(),
      isEmail: true
    };
  }

  const phone = value.replace(/[\s()-]/g, "");

  if (!/^(?:\+91)?[6-9]\d{9}$/.test(phone)) {
    throw new Error("Enter a valid email or mobile number.");
  }

  return {
    target: phone.startsWith("+91")
      ? phone
      : "+91" + phone,

    isEmail: false
  };
}

// Send real OTP
async function requestGSTOTP(contact) {
  const client = requireOTPClient();

  const { target, isEmail } =
    normalizeOTPContact(contact);

  const { data, error } =
    await client.auth.signInWithOtp({
      ...(isEmail
        ? { email: target }
        : { phone: target }),

      options: {
        shouldCreateUser: true
      }
    });

  if (error) {
    console.error("OTP Send Error:", error.message);
    throw error;
  }

  console.log("OTP request successful");

  return {
    target,
    isEmail
  };
}

// Verify real OTP
async function verifyGSTOTP(contact, code) {
  const client = requireOTPClient();

  const { target, isEmail } =
    normalizeOTPContact(contact);

  const { data, error } =
    await client.auth.verifyOtp({
      ...(isEmail
        ? { email: target }
        : { phone: target }),

      token: String(code).trim(),

      type: isEmail ? "email" : "sms"
    });

  if (error) {
    console.error("OTP Verification Error:", error.message);
    throw error;
  }

  if (!data.session || !data.user) {
    throw new Error("OTP verification failed.");
  }

  gstAuthSession = data.session;

  return data;
}

console.log("GST Billing Authentication Initialized");
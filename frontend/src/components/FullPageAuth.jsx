import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  Lock,
  Mail,
  User,
  RefreshCw,
  Check,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import SmoothInput from "./SmoothInput";
import authBg from "../assets/auth-bg.png";

export default function FullPageAuth({ onLoginSuccess }) {
  // 'signup' | 'login'
  const [mode, setMode] = useState("signup");

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  // Email verification state
  const [verifyModal, setVerifyModal] = useState({
    isOpen: false,
    status: "prompt", // 'prompt' | 'verifying' | 'success' | 'expired' | 'invalid' | 'already_verified'
    email: "",
    message: "",
  });
  const [verificationCode, setVerificationCode] = useState("");
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [resendEmailInput, setResendEmailInput] = useState("");
  const [isResending, setIsResending] = useState(false);

  // References for smooth cursor & focus movement across inputs
  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);
  const confirmPasswordInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const triggerToast = (type, message) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const [googleClientId, setGoogleClientId] = useState(
    import.meta.env?.VITE_GOOGLE_CLIENT_ID ||
      "77260359286-cqqnu3keolm01e0tvtuuc14vtl3m8csj.apps.googleusercontent.com",
  );
  const isProd =
    typeof window !== "undefined" &&
    !window.location.hostname.includes("localhost") &&
    !window.location.hostname.includes("127.0.0.1");

  const defaultApiUrl = isProd
    ? "https://adosbackend.onrender.com/api/v1"
    : "http://localhost:5000/api/v1";

  const rawApiUrl = (import.meta.env?.VITE_API_URL || defaultApiUrl)
    .trim()
    .replace(/\/+$/, "");

  const resolvedApiUrl =
    isProd && rawApiUrl.includes("localhost")
      ? "https://adosbackend.onrender.com/api/v1"
      : rawApiUrl;

  const API_BASE = resolvedApiUrl.endsWith("/api/v1")
    ? resolvedApiUrl
    : `${resolvedApiUrl}/api/v1`;
  const API_BASE_URL = `${API_BASE}/auth`;

  // Dynamically sync active Google Client ID from backend config
  useEffect(() => {
    fetch(`${API_BASE_URL}/config`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.data?.googleClientId) {
          setGoogleClientId(data.data.googleClientId);
        }
      })
      .catch(() => {});
  }, [API_BASE_URL]);

  const [isGoogleLoaded, setIsGoogleLoaded] = useState(false);
  const googleBtnRef = useRef(null);
  const processedAuthCodeRef = useRef(null);

  // Initialize Google Identity Services (GSI) Credential (ID Token) Popup Flow
  useEffect(() => {
    const renderGoogleButton = () => {
      try {
        if (!window.google?.accounts?.id || !googleClientId) return;
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: handleGoogleResponse,
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        if (googleBtnRef.current) {
          googleBtnRef.current.innerHTML = "";
          const btnWidth = Math.min(320, Math.max(220, window.innerWidth - 60));
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            theme: "outline",
            size: "large",
            type: "standard",
            shape: "pill",
            width: btnWidth,
            text: mode === "signup" ? "signup_with" : "signin_with",
            logo_alignment: "left",
          });
          setIsGoogleLoaded(true);
        }

        // Display One Tap prompt if eligible
        window.google.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
            // One Tap dismissed/skipped, rendered button remains active
          }
        });
      } catch (err) {
        console.warn("[Google Auth] Identity initialization error:", err?.message || err);
      }
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
    } else {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = renderGoogleButton;
      document.body.appendChild(script);
    }
  }, [mode, googleClientId]);

  const handleGoogleResponse = async (response) => {
    const credential = response?.credential;
    if (!credential) {
      console.error("[Google Auth] Response missing credential ID token");
      triggerToast("error", "Google authentication returned no credential.");
      return;
    }

    setIsLoading(true);
    try {
      console.log("[Google Auth] Sending ID token credential to backend API:", `${API_BASE_URL}/google`);
      const res = await fetch(`${API_BASE_URL}/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ credential }),
      });

      const data = await res.json();
      if (!res.ok) {
        console.error("[Google Auth] Backend authentication failed with HTTP:", res.status);
        throw new Error(data.message || "Google authentication failed.");
      }

      if (data.data?.accessToken) {
        localStorage.setItem("ados_token", data.data.accessToken);
        if (data.data.user) {
          localStorage.setItem("ados_user", JSON.stringify(data.data.user));
        }
      }

      // If running in a popup window, pass user to opener and close self immediately
      if (window.opener && window.opener !== window) {
        try {
          window.opener.postMessage(
            { type: "GOOGLE_AUTH_SUCCESS", user: data.data?.user },
            window.location.origin,
          );
        } catch (e) {}
        window.close();
        return;
      }

      triggerToast(
        "success",
        `Signed in with Google as ${data.data?.user?.name || "Advertiser"}!`,
      );
      setTimeout(() => {
        if (onLoginSuccess) {
          onLoginSuccess(data.data?.user || { name: "Advertiser" });
        }
      }, 200);
    } catch (err) {
      console.error("[Google Auth] Sign-in error:", err?.message || err);
      triggerToast(
        "error",
        err.message || "Failed to authenticate with Google.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getGoogleOAuthUrl = (preferredRedirectUri = null) => {
    const isProduction =
      typeof window !== "undefined" &&
      !window.location.hostname.includes("localhost") &&
      !window.location.hostname.includes("127.0.0.1");

    const backendRedirectUri = "https://adosbackend.onrender.com/auth";
    const frontendRedirectUri =
      typeof window !== "undefined"
        ? `${window.location.origin}/auth`
        : "https://ados.online/auth";

    const redirectUri =
      typeof preferredRedirectUri === "string" && preferredRedirectUri
        ? preferredRedirectUri
        : isProduction
          ? backendRedirectUri
          : frontendRedirectUri;

    let state = "";
    try {
      const statePayload = {
        origin:
          typeof window !== "undefined"
            ? window.location.origin
            : "https://ados.online",
        redirectUri,
        t: Date.now(),
      };
      state = btoa(JSON.stringify(statePayload));
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.setItem("ados_google_auth_state", state);
        sessionStorage.setItem("ados_google_redirect_uri", redirectUri);
      }
    } catch {
      state = "eyJvcmlnaW4iOiJodHRwczovL2Fkb3NodWIub25saW5lIn0=";
    }

    return `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
      googleClientId
    )}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&response_type=code&scope=openid%20email%20profile&state=${encodeURIComponent(
      state
    )}&access_type=offline&prompt=select_account`;
  };

  const performGoogleRedirectAuth = (preferredRedirectUri = null) => {
    try {
      triggerToast("info", "Redirecting to Google secure authentication...");
      const url = getGoogleOAuthUrl(preferredRedirectUri);
      window.location.href = url;
    } catch (err) {
      console.error("Google redirect failed:", err);
      triggerToast("error", "Failed to start Google sign-in. Please try again.");
    }
  };

  const handleGoogleButtonClick = (e) => {
    if (e && typeof e.preventDefault === "function") {
      e.preventDefault();
    }
    performGoogleRedirectAuth();
  };

  // Listen for messages from popup window
  useEffect(() => {
    const handleAuthMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      if (
        event.data?.type === "GOOGLE_AUTH_CREDENTIAL" &&
        event.data?.credential
      ) {
        handleGoogleResponse({ credential: event.data.credential });
      } else if (
        event.data?.type === "GOOGLE_AUTH_SUCCESS" &&
        event.data?.user
      ) {
        triggerToast(
          "success",
          `Signed in with Google as ${event.data.user.name || "Advertiser"}!`,
        );
        if (onLoginSuccess) {
          onLoginSuccess(event.data.user);
        }
      }
    };

    window.addEventListener("message", handleAuthMessage);
    return () => window.removeEventListener("message", handleAuthMessage);
  }, [onLoginSuccess]);

  // Check for Google OAuth callback, email verification token, or OAuth popup response in URL
  useEffect(() => {
    // 1. Check for Google OAuth return in URL hash (Implicit / OpenID Connect fragment)
    if (window.location.hash) {
      const hashParams = new URLSearchParams(window.location.hash.substring(1));
      const idToken = hashParams.get("id_token");
      const returnedState = hashParams.get("state");
      const error = hashParams.get("error");
      const errorDesc = hashParams.get("error_description");

      // Scrub hash immediately to prevent token exposure in address bar or history
      window.history.replaceState({}, document.title, window.location.pathname);

      if (error) {
        triggerToast(
          "error",
          errorDesc || `Google authentication failed: ${error}`,
        );
        return;
      }

      if (idToken) {
        // Validate anti-CSRF state token
        const expectedState = sessionStorage.getItem("ados_google_auth_state");
        sessionStorage.removeItem("ados_google_auth_state");

        if (!returnedState || returnedState !== expectedState) {
          triggerToast(
            "error",
            "Security validation failed: Invalid or expired OAuth state token.",
          );
          return;
        }

        // If this window is a popup opened by the main window:
        if (window.opener && window.opener !== window) {
          try {
            window.opener.postMessage(
              { type: "GOOGLE_AUTH_CREDENTIAL", credential: idToken },
              window.location.origin,
            );
          } catch (e) {}
          // Close popup immediately so dashboard opens in the main window
          window.close();
          return;
        }

        handleGoogleResponse({ credential: idToken });
        return;
      }
    }

    // 2. Check for backend OAuth redirect exchange ticket (?code=... with ?auth_callback=success)
    const params = new URLSearchParams(window.location.search);
    const authCode = params.get("code");
    const isAuthCallback = params.get("auth_callback") === "success";

    if (authCode && isAuthCallback) {
      if (processedAuthCodeRef.current === authCode) return;
      processedAuthCodeRef.current = authCode;
      window.history.replaceState({}, document.title, window.location.pathname);
      setIsLoading(true);
      fetch(`${API_BASE_URL}/exchange-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code: authCode }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data?.data?.accessToken && data?.data?.user) {
            localStorage.setItem("ados_token", data.data.accessToken);
            localStorage.setItem("ados_user", JSON.stringify(data.data.user));
            triggerToast("success", `Signed in with Google as ${data.data.user.name || "Advertiser"}!`);
            onLoginSuccess?.(data.data.user);
          } else {
            throw new Error(data?.message || "Exchange failed");
          }
        })
        .catch((err) => {
          triggerToast("error", err.message || "Failed to complete Google authentication.");
        })
        .finally(() => {
          setIsLoading(false);
        });
      return;
    }

    if (isAuthCallback && !authCode) {
      window.history.replaceState({}, document.title, window.location.pathname);
      setIsLoading(true);
      fetch(`${API_BASE_URL}/me`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      })
        .then((res) => res.json())
        .then((data) => {
          if (data?.data?.user) {
            localStorage.setItem("ados_user", JSON.stringify(data.data.user));
            triggerToast("success", `Signed in as ${data.data.user.name || "Advertiser"}!`);
            onLoginSuccess?.(data.data.user);
          }
        })
        .catch(() => {})
        .finally(() => {
          setIsLoading(false);
        });
      return;
    }

    // 3. Check for authorization code returned directly to frontend (?code=...)
    if (authCode) {
      if (processedAuthCodeRef.current === authCode) return;
      processedAuthCodeRef.current = authCode;
      window.history.replaceState({}, document.title, window.location.pathname);
      setIsLoading(true);
      const savedRedirectUri = typeof sessionStorage !== "undefined"
        ? sessionStorage.getItem("ados_google_redirect_uri")
        : null;
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.removeItem("ados_google_redirect_uri");
      }
      const redirectUriToUse = savedRedirectUri || `${window.location.origin}/auth`;

      fetch(`${API_BASE_URL}/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          code: authCode,
          redirectUri: redirectUriToUse,
        }),
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            throw new Error(data?.message || "Google authentication failed.");
          }
          return data;
        })
        .then((data) => {
          if (data.data?.accessToken) {
            localStorage.setItem("ados_token", data.data.accessToken);
            if (data.data.user) {
              localStorage.setItem("ados_user", JSON.stringify(data.data.user));
            }
            triggerToast(
              "success",
              `Signed in with Google as ${data.data.user?.name || "Advertiser"}!`
            );
            setTimeout(() => {
              if (onLoginSuccess) onLoginSuccess(data.data.user);
            }, 200);
          } else {
            throw new Error(data.message || "Failed to complete Google authentication.");
          }
        })
        .catch((err) => {
          triggerToast("error", err.message || "Google code authentication failed.");
        })
        .finally(() => setIsLoading(false));
      return;
    }

    // 4. Check for Google OAuth query parameters (e.g. error redirects)
    const searchError = params.get("error");
    const searchErrorDesc = params.get("error_description");
    if (searchError) {
      window.history.replaceState({}, document.title, window.location.pathname);
      triggerToast(
        "error",
        searchErrorDesc || `Google sign-in error: ${searchError}`,
      );
      return;
    }

    // 5. Check for email verification token in search query
    const token = params.get("verifyToken") || params.get("token");
    if (token) {
      window.history.replaceState({}, document.title, window.location.pathname);
      handleTokenVerification(token);
    }
  }, []);

  const handleTokenVerification = async (token) => {
    setVerifyModal({
      isOpen: true,
      status: "verifying",
      email: "",
      message: "Verifying your security token...",
    });

    try {
      const res = await fetch(`${API_BASE_URL}/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });

      const data = await res.json();

      if (!res.ok) {
        const errorMsg = data.message || "Verification failed.";
        const isExpired = errorMsg.toLowerCase().includes("expired");
        setVerifyModal({
          isOpen: true,
          status: isExpired ? "expired" : "invalid",
          email: "",
          message: errorMsg,
        });
        return;
      }

      if (data.data?.alreadyVerified) {
        setVerifyModal({
          isOpen: true,
          status: "already_verified",
          email: "",
          message: data.message || "Your email address is already verified.",
        });
      } else {
        if (data.data?.accessToken) {
          localStorage.setItem("ados_token", data.data.accessToken);
          if (data.data.user) {
            localStorage.setItem("ados_user", JSON.stringify(data.data.user));
          }
        }
        setVerifyModal({
          isOpen: true,
          status: "success",
          email: data.data?.user?.email || "",
          message: data.message || "Email verified successfully!",
        });
        triggerToast("success", "Email verified! Redirecting to dashboard...");
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess(
              data.data?.user || { email: data.data?.user?.email },
            );
          }
        }, 300);
      }
    } catch (err) {
      setVerifyModal({
        isOpen: true,
        status: "invalid",
        email: "",
        message:
          err.message ||
          "Network error while connecting to verification service.",
      });
    }
  };

  const handleCodeVerification = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!verificationCode || verificationCode.trim().length !== 6) {
      triggerToast("error", "Please enter your 6-digit verification code.");
      return;
    }

    const emailToVerify = (verifyModal.email || formData.email || "").trim();
    if (!emailToVerify) {
      triggerToast("error", "Please enter or confirm your email address.");
      return;
    }

    setIsVerifyingCode(true);
    try {
      const res = await fetch(`${API_BASE_URL}/verify-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: verificationCode.trim(),
          email: emailToVerify,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        const errorMsg =
          data.message || "Invalid or expired verification code.";
        const isExpired = errorMsg.toLowerCase().includes("expired");
        setVerifyModal((prev) => ({
          ...prev,
          status: isExpired ? "expired" : "invalid",
          message: errorMsg,
        }));
        return;
      }

      if (data.data?.accessToken) {
        localStorage.setItem("ados_token", data.data.accessToken);
        if (data.data.user) {
          localStorage.setItem("ados_user", JSON.stringify(data.data.user));
        }
      }

      if (data.data?.alreadyVerified) {
        setVerifyModal((prev) => ({
          ...prev,
          status: "already_verified",
          message: data.message || "Your email address is already verified.",
        }));
      } else {
        setVerifyModal((prev) => ({
          ...prev,
          status: "success",
          message: data.message || "Email verified! You are now logged in.",
        }));
        triggerToast(
          "success",
          "Email verified successfully! Welcome to ADOS.",
        );
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess(
              data.data?.user || { name: emailToVerify.split("@")[0] },
            );
          }
        }, 700);
      }
    } catch (err) {
      triggerToast("error", err.message || "Verification request failed.");
    } finally {
      setIsVerifyingCode(false);
    }
  };

  const handleResendVerification = async (targetEmail) => {
    const emailToUse = (
      targetEmail ||
      verifyModal.email ||
      resendEmailInput ||
      formData.email ||
      ""
    ).trim();
    if (!emailToUse) {
      triggerToast("error", "Please provide a valid email address.");
      return;
    }

    setIsResending(true);
    try {
      const res = await fetch(`${API_BASE_URL}/resend-verification`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailToUse }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to resend verification email.");
      }

      triggerToast("success", data.message || "Verification email dispatched!");
      setVerifyModal({
        isOpen: true,
        status: "prompt",
        email: emailToUse,
        message: data.message,
      });
    } catch (err) {
      triggerToast("error", err.message || "Resend request failed.");
    } finally {
      setIsResending(false);
    }
  };

  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();

    if (!formData.email || !formData.password) {
      triggerToast("error", "Please enter your email and password.");
      return;
    }

    if (mode === "signup") {
      if (!formData.name.trim()) {
        triggerToast("error", "Please enter your full name.");
        return;
      }
      if (formData.password.length < 8) {
        triggerToast("error", "Password must be at least 8 characters long.");
        return;
      }
      if (!formData.confirmPassword) {
        triggerToast("error", "Please confirm your password.");
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        triggerToast("error", "Passwords do not match. Please verify.");
        return;
      }
    }

    setIsLoading(true);

    try {
      const endpoint =
        mode === "signup"
          ? `${API_BASE_URL}/register`
          : `${API_BASE_URL}/login`;
      const payload =
        mode === "signup"
          ? {
              name: formData.name.trim(),
              email: formData.email.trim(),
              password: formData.password,
              confirmPassword: formData.confirmPassword,
            }
          : {
              email: formData.email.trim(),
              password: formData.password,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message ||
            (data.errors && data.errors[0]?.message) ||
            "Authentication failed",
        );
      }

      if (mode === "signup") {
        setVerifyModal({
          isOpen: true,
          status: "prompt",
          email: formData.email.trim(),
          message:
            data.message || "Verification link sent! Please check your inbox.",
        });
        triggerToast(
          "success",
          `Account created! Please check your inbox at ${formData.email.trim()}`,
        );
      } else {
        // If login detects unverified email, immediately show 6-digit code entry modal
        if (data.data?.requiresEmailVerification) {
          setVerifyModal({
            isOpen: true,
            status: "prompt",
            email: formData.email.trim(),
            message:
              data.message ||
              `Verification required. Check your inbox at ${formData.email.trim()}`,
          });
          triggerToast(
            "error",
            `Account unverified. 6-digit verification code sent to ${formData.email.trim()}`,
          );
          return;
        }

        if (data.data?.accessToken) {
          localStorage.setItem("ados_token", data.data.accessToken);
          if (data.data.user) {
            localStorage.setItem("ados_user", JSON.stringify(data.data.user));
          }
        }

        triggerToast(
          "success",
          `Welcome back, ${data.data?.user?.name || formData.email.split("@")[0]}!`,
        );
        setTimeout(() => {
          if (onLoginSuccess) {
            onLoginSuccess(
              data.data?.user || { name: formData.email.split("@")[0] },
            );
          }
        }, 200);
      }
    } catch (err) {
      triggerToast(
        "error",
        err.message || "Failed to connect to authentication server.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!forgotEmail) return;

    setForgotSubmitted(true);
    try {
      const res = await fetch(`${API_BASE_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to process password recovery");
      }
      triggerToast(
        "success",
        data.message || `Password recovery link sent to ${forgotEmail}`,
      );
      setTimeout(() => {
        setIsForgotModalOpen(false);
        setForgotSubmitted(false);
        setForgotEmail("");
      }, 1200);
    } catch (err) {
      triggerToast("error", err.message || "Password recovery request failed");
      setForgotSubmitted(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden flex flex-col justify-between selection:bg-[#ff5e1e] selection:text-white font-['Nunito_Sans',sans-serif]">
      {/* Ultra HD Crisp Background Canvas */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none">
        <img
          src={authBg}
          alt=""
          fetchPriority="high"
          decoding="sync"
          className="w-full h-full object-cover object-center"
          style={{
            imageRendering: "-webkit-optimize-contrast",
            filter: "contrast(1.05) saturate(1.06) brightness(1.01)",
            transform: "translateZ(0)",
            backfaceVisibility: "hidden",
            willChange: "transform",
          }}
        />
      </div>

      {/* Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -25, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className={`fixed top-4 sm:top-6 right-4 sm:right-6 z-50 flex items-center gap-3.5 px-4 sm:px-5 py-3 sm:py-3.5 rounded-2xl shadow-2xl backdrop-blur-xl border max-w-[calc(100vw-32px)] ${
              toast.type === "success"
                ? "bg-slate-900/90 text-white border-[#ff5e1e]/40 shadow-orange-500/10"
                : "bg-rose-950/90 text-white border-rose-500/40"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 text-[#ff5e1e] shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <span className="text-xs sm:text-sm font-medium tracking-wide">
              {toast.message}
            </span>
            <button
              onClick={() => setToast(null)}
              className="ml-2 text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Header Bar */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-5 pb-3 flex items-center justify-between">
        <a
          href="/"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/40 hover:bg-white/60 backdrop-blur-xl border border-white/60 shadow-xs text-slate-800 text-xs font-bold transition-all duration-300 hover:scale-[1.02] cursor-pointer"
          title="Return to Home"
        >
          <img
            src="/ados-icon.png"
            alt="ADOS"
            className="w-4 h-4 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <span>← Back to Home</span>
        </a>
      </header>

      {/* Main Container: Floating Liquid Glass Auth Card */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-4 sm:py-6 flex-1 flex items-center justify-center lg:justify-end">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 25 }}
          className="w-full max-w-[430px] rounded-[32px] sm:rounded-[36px] bg-white/40 backdrop-blur-2xl backdrop-saturate-150 border border-white/70 shadow-[0_25px_60px_-15px_rgba(234,88,12,0.22),0_15px_30px_-10px_rgba(0,0,0,0.1),inset_0_1px_2px_rgba(255,255,255,0.85)] p-6 sm:p-8 relative overflow-hidden"
        >
          {/* Subtle Liquid Glass Specular Shines */}
          <div className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-gradient-to-br from-white/60 via-white/20 to-transparent blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-20 w-56 h-56 rounded-full bg-orange-400/20 blur-3xl" />

          {/* Centered Dark ADOS Logo */}
          <div className="flex justify-center mb-4 relative z-10">
            <motion.div
              whileHover={{ scale: 1.04 }}
              transition={{ duration: 0.2 }}
            >
              <img
                src="/ados-logo-dark.png"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/ados-logo.png";
                  e.currentTarget.classList.add("brightness-0");
                }}
                alt="ADOS"
                className="h-9 sm:h-10 w-auto object-contain select-none cursor-pointer"
              />
            </motion.div>
          </div>

          {/* Smooth Liquid Glass Tab Switcher with Gliding Active Pill */}
          <div className="flex p-1 rounded-2xl bg-black/5 backdrop-blur-md border border-white/50 mb-5 relative z-10">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`relative flex-1 py-2 rounded-xl text-xs sm:text-[13px] font-bold transition-colors z-10 cursor-pointer ${
                mode === "login" ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {mode === "login" && (
                <motion.div
                  layoutId="activeAuthTab"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="absolute inset-0 bg-white/90 rounded-xl shadow-xs border border-white/90"
                />
              )}
              <span className="relative z-10">Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`relative flex-1 py-2 rounded-xl text-xs sm:text-[13px] font-bold transition-colors z-10 cursor-pointer ${
                mode === "signup" ? "text-slate-900" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {mode === "signup" && (
                <motion.div
                  layoutId="activeAuthTab"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  className="absolute inset-0 bg-white/90 rounded-xl shadow-xs border border-white/90"
                />
              )}
              <span className="relative z-10">Create Account</span>
            </button>
          </div>

          {/* Title & Subtitle with Smooth Motion Transition */}
          <div className="text-center mb-5 relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">
                  {mode === "signup" ? "Create Account" : "Welcome Back"}
                </h2>
                <p className="text-xs text-slate-600/90 mt-1">
                  {mode === "signup"
                    ? "Start scaling your ad campaigns today"
                    : "Enter your credentials to access your dashboard"}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3 relative z-10">
            {/* Full Name Field in Sign Up (Smooth Accordion Entrance) */}
            <AnimatePresence>
              {mode === "signup" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <SmoothInput
                    inputRef={nameInputRef}
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Full name"
                    autoComplete="name"
                    leftIcon={<User className="w-4 h-4" />}
                    onEnterNext={() => emailInputRef.current?.focus()}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Address */}
            <SmoothInput
              inputRef={emailInputRef}
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              placeholder="Email address"
              autoComplete="email"
              leftIcon={<Mail className="w-4 h-4" />}
              onEnterNext={() => passwordInputRef.current?.focus()}
            />

            {/* Password */}
            <SmoothInput
              inputRef={passwordInputRef}
              type={showPassword ? "text" : "password"}
              name="password"
              required
              value={formData.password}
              onChange={handleInputChange}
              placeholder="Password"
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              leftIcon={<Lock className="w-4 h-4" />}
              onEnterNext={() => {
                if (mode === "signup") {
                  confirmPasswordInputRef.current?.focus();
                } else {
                  handleSubmit();
                }
              }}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer p-1"
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-slate-500" />
                  ) : (
                    <Eye className="w-4 h-4 text-slate-400" />
                  )}
                </button>
              }
            />

            {/* Confirm Password Field (Sign Up Mode) */}
            <AnimatePresence>
              {mode === "signup" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden space-y-1"
                >
                  <SmoothInput
                    inputRef={confirmPasswordInputRef}
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    required
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm password"
                    autoComplete="new-password"
                    leftIcon={<Lock className="w-4 h-4" />}
                    onEnterNext={handleSubmit}
                    rightElement={
                      <div className="flex items-center gap-1.5">
                        {formData.confirmPassword &&
                          (formData.password === formData.confirmPassword ? (
                            <span title="Passwords match">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            </span>
                          ) : (
                            <span title="Passwords do not match yet">
                              <AlertCircle className="w-4 h-4 text-amber-500" />
                            </span>
                          ))}
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer p-1"
                          title={showConfirmPassword ? "Hide password" : "Show password"}
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="w-4 h-4 text-slate-500" />
                          ) : (
                            <Eye className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                      </div>
                    }
                  />
                  {formData.confirmPassword && (
                    <p
                      className={`text-[11px] px-3 font-medium transition-colors ${
                        formData.password === formData.confirmPassword
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                    >
                      {formData.password === formData.confirmPassword
                        ? "✓ Passwords match"
                        : "Passwords must match"}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Forgot Password Link in Login Mode */}
            {mode === "login" && (
              <div className="flex justify-end pr-1 pt-0.5">
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(true)}
                  className="text-xs text-slate-600 hover:text-[#ff5e1e] transition-colors cursor-pointer font-medium"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {/* Glowing Liquid Orange Button */}
            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#ff5b19] via-[#ff6a2b] to-[#ff853c] hover:brightness-105 active:brightness-95 text-white font-bold text-[14px] shadow-[0_12px_28px_-6px_rgba(255,94,30,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer mt-3"
            >
              {isLoading ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  />
                  <span>Connecting...</span>
                </>
              ) : (
                <>
                  <span>{mode === "signup" ? "Create Account" : "Sign In"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>

          {/* Social Divider */}
          <div className="relative my-4 text-center z-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300/60" />
            </div>
            <span className="relative bg-white/60 backdrop-blur-md px-3 py-0.5 rounded-full text-[10px] font-bold text-slate-500 uppercase tracking-wider border border-white/60">
              OR CONTINUE WITH
            </span>
          </div>

          {/* Google Identity Services / One-Tap & Direct Button */}
          <div className="space-y-2 relative z-10">
            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              onClick={handleGoogleButtonClick}
              className="w-full py-3 px-4 rounded-2xl border border-white/80 bg-white/60 hover:bg-white/85 backdrop-blur-md text-slate-700 font-semibold text-xs transition-all shadow-xs flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{mode === "signup" ? "Sign up with Google" : "Sign in with Google"}</span>
            </motion.button>
            <div ref={googleBtnRef} id="google-signin-btn-container" className="hidden" />
          </div>

          {/* Legal Notice */}
          <p className="text-[11px] text-center text-slate-500/90 leading-relaxed mt-4 relative z-10">
            By creating an account you agree to ADOS's{" "}
            <a
              href="#terms"
              onClick={(e) => {
                e.preventDefault();
                triggerToast("info", "Terms of Services opened");
              }}
              className="text-[#ff5e1e] font-semibold hover:underline"
            >
              Terms of Services
            </a>{" "}
            and{" "}
            <a
              href="#privacy"
              onClick={(e) => {
                e.preventDefault();
                triggerToast("info", "Privacy Policy opened");
              }}
              className="text-[#ff5e1e] font-semibold hover:underline"
            >
              Privacy Policy
            </a>
            .
          </p>

          {/* Bottom Switcher */}
          <div className="text-center pt-3 mt-2 border-t border-slate-200/50 relative z-10">
            <span className="text-xs text-slate-600">
              {mode === "signup"
                ? "Already have an account? "
                : "Don't have an account? "}
            </span>
            <button
              type="button"
              onClick={() => setMode(mode === "signup" ? "login" : "signup")}
              className="text-xs font-bold text-[#ff5e1e] hover:text-[#e84f10] hover:underline cursor-pointer transition-colors"
            >
              {mode === "signup" ? "Log in" : "Sign up"}
            </button>
          </div>
        </motion.div>
      </main>

      {/* Footer copyright */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-3 flex items-center justify-between text-[11px] text-slate-600 font-medium">
        <span>&copy; {new Date().getFullYear()} ADOS. All rights reserved.</span>
        <span className="hidden sm:inline text-slate-500">Autonomous ADOS</span>
      </footer>

      {/* ================= FORGOT PASSWORD MODAL (LIQUID GLASS) ================= */}
      <AnimatePresence>
        {isForgotModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsForgotModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 15 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="relative bg-white/80 backdrop-blur-2xl rounded-3xl max-w-md w-full p-7 shadow-2xl border border-white/80 space-y-4 z-10"
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#ff5e1e]" />
                  Reset your Password
                </h3>
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Enter your email address to receive an official ADOS password
                recovery link.
              </p>

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <SmoothInput
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@ados.io"
                  autoComplete="email"
                  leftIcon={<Mail className="w-4 h-4" />}
                  onEnterNext={handleForgotSubmit}
                />

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsForgotModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotSubmitted}
                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#ff5b19] to-[#ff853c] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-orange-500/25 cursor-pointer transition-all"
                  >
                    {forgotSubmitted ? "Sending..." : "Send reset link"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= EMAIL VERIFICATION MODAL (LIQUID GLASS) ================= */}
      <AnimatePresence>
        {verifyModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (verifyModal.status !== "verifying") {
                  setVerifyModal((prev) => ({ ...prev, isOpen: false }));
                }
              }}
              className="absolute inset-0 bg-slate-900/50 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 15 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="relative bg-white/85 backdrop-blur-2xl rounded-3xl max-w-md w-full p-7 sm:p-8 shadow-2xl border border-white/80 z-10 text-center space-y-5"
            >
              {/* Close Button */}
              {verifyModal.status !== "verifying" && (
                <button
                  type="button"
                  onClick={() =>
                    setVerifyModal((prev) => ({ ...prev, isOpen: false }))
                  }
                  className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 transition-colors p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              )}

              {/* Status: PROMPT */}
              {verifyModal.status === "prompt" && (
                <div className="space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#ffedd5] flex items-center justify-center text-[#ff5e1e]">
                    <Mail className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Check your inbox
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                    We sent a 6-digit verification code to{" "}
                    <strong className="text-slate-900">
                      {verifyModal.email || formData.email}
                    </strong>
                    . Enter the code below to activate your account.
                  </p>

                  <form
                    onSubmit={handleCodeVerification}
                    className="space-y-3 pt-1"
                  >
                    <div className="flex flex-col items-center gap-1.5">
                      <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Enter 6-Digit Code
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={6}
                        value={verificationCode}
                        onChange={(e) => {
                          const val = e.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6);
                          setVerificationCode(val);
                        }}
                        placeholder="• • • • • •"
                        className="w-full max-w-[240px] text-center font-mono text-2xl font-black tracking-[0.35em] py-2.5 px-3 rounded-2xl bg-white/70 border-2 border-slate-200 focus:border-[#ff5e1e] focus:bg-white focus:outline-none transition-all text-slate-900 shadow-inner"
                        autoFocus
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={
                        isVerifyingCode || verificationCode.length !== 6
                      }
                      className="w-full py-3 rounded-full bg-gradient-to-r from-[#ff5b19] to-[#ff853c] hover:brightness-105 text-white font-bold text-xs shadow-md shadow-orange-500/25 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isVerifyingCode ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Verifying code...</span>
                        </>
                      ) : (
                        <span>Verify Code</span>
                      )}
                    </button>
                  </form>

                  <div className="flex items-center gap-2 my-2 text-[11px] text-slate-400">
                    <span className="flex-1 h-px bg-slate-200" />
                    <span>or click the email link</span>
                    <span className="flex-1 h-px bg-slate-200" />
                  </div>

                  <p className="text-[11px] text-slate-500">
                    The code and link will expire in 30 minutes. Be sure to
                    check your spam/junk folder.
                  </p>
                  <div className="pt-1 flex flex-col sm:flex-row gap-2.5 justify-center">
                    <button
                      type="button"
                      disabled={isResending}
                      onClick={() =>
                        handleResendVerification(verifyModal.email)
                      }
                      className="px-5 py-2.5 rounded-full border border-slate-200/80 hover:bg-white/60 text-xs font-semibold text-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      {isResending ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Resending...</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span>Resend code</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyModal((prev) => ({ ...prev, isOpen: false }));
                        setMode("login");
                      }}
                      className="px-6 py-2.5 rounded-full bg-slate-100/90 hover:bg-slate-200 text-slate-700 font-bold text-xs shadow-xs transition-colors cursor-pointer"
                    >
                      Go to Sign in
                    </button>
                  </div>
                </div>
              )}

              {/* Status: VERIFYING */}
              {verifyModal.status === "verifying" && (
                <div className="space-y-4 py-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#ffedd5] flex items-center justify-center">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        repeat: Infinity,
                        duration: 1,
                        ease: "linear",
                      }}
                      className="w-6 h-6 border-3 border-[#ff5e1e] border-t-transparent rounded-full"
                    />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Verifying your email...
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Validating your cryptographic token with the ADOS security
                    service.
                  </p>
                </div>
              )}

              {/* Status: SUCCESS */}
              {verifyModal.status === "success" && (
                <div className="space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Email verified!
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                    Your email address has been successfully verified. Your ADOS
                    workspace account is now fully active.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyModal((prev) => ({ ...prev, isOpen: false }));
                        setMode("login");
                      }}
                      className="w-full py-3 rounded-full bg-gradient-to-r from-[#ff5b19] to-[#ff853c] text-white font-bold text-xs shadow-md shadow-orange-500/25 transition-colors cursor-pointer"
                    >
                      Sign In Now
                    </button>
                  </div>
                </div>
              )}

              {/* Status: ALREADY VERIFIED */}
              {verifyModal.status === "already_verified" && (
                <div className="space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-[#ffedd5] text-[#ff5e1e] flex items-center justify-center">
                    <Check className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Already verified
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                    Your email address was already verified previously. You can
                    sign in to your workspace.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyModal((prev) => ({ ...prev, isOpen: false }));
                        setMode("login");
                      }}
                      className="w-full py-3 rounded-full bg-gradient-to-r from-[#ff5b19] to-[#ff853c] text-white font-bold text-xs shadow-md shadow-orange-500/25 transition-colors cursor-pointer"
                    >
                      Go to Sign In
                    </button>
                  </div>
                </div>
              )}

              {/* Status: EXPIRED */}
              {verifyModal.status === "expired" && (
                <div className="space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                    <AlertCircle className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Link expired
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                    This verification link has expired. Verification links are
                    valid for 30 minutes for security.
                  </p>
                  <div className="pt-2 space-y-2">
                    <SmoothInput
                      type="email"
                      value={resendEmailInput}
                      onChange={(e) => setResendEmailInput(e.target.value)}
                      placeholder="Enter your email to resend"
                      autoComplete="email"
                      leftIcon={<Mail className="w-4 h-4" />}
                      onEnterNext={() =>
                        handleResendVerification(resendEmailInput)
                      }
                    />
                    <button
                      type="button"
                      disabled={isResending}
                      onClick={() => handleResendVerification(resendEmailInput)}
                      className="w-full py-2.5 rounded-full bg-gradient-to-r from-[#ff5b19] to-[#ff853c] text-white font-bold text-xs shadow-md shadow-orange-500/25 transition-colors cursor-pointer disabled:opacity-60 flex items-center justify-center gap-1.5"
                    >
                      {isResending ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Sending new link...</span>
                        </>
                      ) : (
                        <span>Request new verification link</span>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Status: INVALID */}
              {verifyModal.status === "invalid" && (
                <div className="space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                    <AlertCircle className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Invalid link
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-sm mx-auto">
                    This verification link is invalid, malformed, or has already
                    been used.
                  </p>
                  <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyModal((prev) => ({
                          ...prev,
                          status: "expired",
                        }));
                      }}
                      className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Resend link
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifyModal((prev) => ({ ...prev, isOpen: false }));
                        setMode("login");
                      }}
                      className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#ff5b19] to-[#ff853c] text-white font-bold text-xs shadow-md shadow-orange-500/25 transition-colors cursor-pointer"
                    >
                      Back to Sign In
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
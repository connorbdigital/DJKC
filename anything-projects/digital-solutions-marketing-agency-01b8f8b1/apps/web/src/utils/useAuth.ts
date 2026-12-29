// @ts-nocheck
"use client";

import { authClient } from "@/lib/auth-client";
import { useCallback } from "react";

type AuthOptions = {
  callbackUrl?: string;
  email?: string;
  name?: string;
  password?: string;
  redirect?: boolean;
};

type SignOutOptions = {
  callbackUrl?: string;
  redirect?: boolean;
};

type BetterAuthError = { code?: string; message?: string; status?: number };

// V1 pages call these the way Auth.js's signIn() works. With redirect (the
// default) the page navigates to callbackUrl after signing in, and a failure
// throws an Error whose message is an Auth.js code such as
// "CredentialsSignin" that generated pages map to a message. With
// redirect: false nothing navigates and the call resolves to
// { error, status, ok, url } with that code in error. Better Auth resolves
// to { data, error } instead, so this translates.

// Only a URL on this app is followed, as Auth.js's redirect callback did in
// V1: anything else (a javascript: URL, another site, //host) goes to "/", so
// a crafted ?callbackUrl link can't run script here or send the user away.
function toSameOriginUrl(callbackUrl: string) {
  try {
    const url = new URL(callbackUrl, window.location.origin);
    return url.origin === window.location.origin
      ? url.pathname + url.search + url.hash
      : "/";
  } catch (_error) {
    return "/";
  }
}

function getCallbackUrl(options: AuthOptions) {
  if (typeof window === "undefined") return undefined;
  // V1 let a callbackUrl query parameter win over the option.
  const callbackUrl =
    new URLSearchParams(window.location.search).get("callbackUrl") ??
    options.callbackUrl;
  return callbackUrl ? toSameOriginUrl(callbackUrl) : undefined;
}

function toAuthJsErrorCode(error: BetterAuthError, fallback: string) {
  const code = error.code ?? "";
  if (code.startsWith("USER_ALREADY_EXISTS")) return "EmailCreateAccount";
  if (
    code === "INVALID_EMAIL_OR_PASSWORD" ||
    code === "INVALID_EMAIL" ||
    code === "INVALID_PASSWORD" ||
    code === "USER_NOT_FOUND" ||
    code === "CREDENTIAL_ACCOUNT_NOT_FOUND"
  ) {
    return "CredentialsSignin";
  }
  return fallback;
}

function failSignIn({
  error,
  options,
  callbackUrl,
  fallback,
}: {
  error: BetterAuthError;
  options: AuthOptions;
  callbackUrl: string | undefined;
  fallback: string;
}) {
  const code = toAuthJsErrorCode(error, fallback);
  if (options.redirect === false) {
    return { error: code, status: error.status ?? 401, ok: false, url: null };
  }
  // Generated pages wrap redirecting calls in try/catch and look the code
  // up in err.message, so throw it. The ?error parameter V1 navigated to is
  // also set, without reloading, for pages that read it with
  // useSearchParams.
  const params = new URLSearchParams(window.location.search);
  params.set("error", code);
  if (callbackUrl) params.set("callbackUrl", callbackUrl);
  window.history?.replaceState(
    window.history.state,
    "",
    window.location.pathname + "?" + params.toString()
  );
  throw new Error(code);
}

async function finishCredentials({
  request,
  options,
}: {
  request: Promise<{ error?: BetterAuthError | null }>;
  options: AuthOptions;
}) {
  const callbackUrl = getCallbackUrl(options);
  const result = await request;
  if (result?.error) {
    return failSignIn({
      error: result.error,
      options,
      callbackUrl,
      fallback: "CredentialsSignin",
    });
  }
  const url = callbackUrl ?? window.location.href;
  if (options.redirect === false) {
    return { error: undefined, status: 200, ok: true, url };
  }
  window.location.href = url;
  return undefined;
}

function useAuth() {
  // No callbackURL is passed to Better Auth for email sign-in and sign-up, so
  // it never navigates on its own: finishCredentials navigates only once the
  // call has succeeded, or reports the error.
  const signInWithCredentials = useCallback(
    (options: AuthOptions = {}) =>
      finishCredentials({
        request: authClient.signIn.email({
          email: options.email ?? "",
          password: options.password ?? "",
        }),
        options,
      }),
    []
  );

  const signUpWithCredentials = useCallback(
    (options: AuthOptions = {}) =>
      finishCredentials({
        request: authClient.signUp.email({
          email: options.email ?? "",
          password: options.password ?? "",
          name: options.name ?? options.email?.split("@")[0] ?? "User",
        }),
        options,
      }),
    []
  );

  const signInWithProvider = useCallback(
    async (provider: string, options: AuthOptions = {}) => {
      const callbackUrl =
        getCallbackUrl(options) ??
        (typeof window === "undefined" ? undefined : window.location.href);
      // On success Better Auth navigates to the provider itself.
      const result = await authClient.signIn.social({
        provider,
        callbackURL: callbackUrl,
      });
      if (result?.error) {
        return failSignIn({
          error: result.error,
          options,
          callbackUrl,
          fallback: "OAuthSignin",
        });
      }
      if (options.redirect === false) {
        return {
          error: undefined,
          status: 200,
          ok: true,
          url: result?.data?.url ?? null,
        };
      }
      return undefined;
    },
    []
  );

  const signInWithGoogle = useCallback(
    (options: AuthOptions = {}) => signInWithProvider("google", options),
    [signInWithProvider]
  );

  const signInWithApple = useCallback(
    (options: AuthOptions = {}) => signInWithProvider("apple", options),
    [signInWithProvider]
  );

  // Better Auth here has no Facebook or X provider, so signIn.social would
  // answer "provider not found" and the button would silently do nothing.
  const signInWithFacebook = useCallback(async () => {
    throw new Error("Facebook sign-in isn't set up; see MIGRATION.md → Sign-in");
  }, []);

  const signInWithTwitter = useCallback(async () => {
    throw new Error("X (Twitter) sign-in isn't set up; see MIGRATION.md → Sign-in");
  }, []);

  // Better Auth ignores V1's signOut({ callbackUrl, redirect }), so navigate
  // the way the V1 runtime did. A failed sign-out may leave the user signed
  // in, so stay and return the error, as the exported V1 sign-in shim's
  // signOut does.
  const signOut = useCallback(async (options: SignOutOptions = {}) => {
    const result = await authClient.signOut();
    if (
      !result?.error &&
      options.redirect !== false &&
      typeof window !== "undefined"
    ) {
      window.location.href = options.callbackUrl
        ? toSameOriginUrl(options.callbackUrl)
        : "/";
    }
    return result;
  }, []);

  return {
    signInWithCredentials,
    signUpWithCredentials,
    signInWithGoogle,
    signInWithApple,
    signInWithFacebook,
    signInWithTwitter,
    signOut,
  };
}

export default useAuth;

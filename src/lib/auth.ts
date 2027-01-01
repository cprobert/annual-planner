/** Google sign-in in the browser. Read-only, and only for calendar events. */
const SCOPE = 'https://www.googleapis.com/auth/calendar.events.readonly';
const STORAGE_KEY = 'planner-google-access';

interface TokenResponse { access_token?: string; expires_in?: number | string; error?: string }
interface TokenClient { requestAccessToken(options?: { prompt?: string }): void }
declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient(config: {
            client_id: string;
            scope: string;
            callback: (response: TokenResponse) => void;
            error_callback: (error: { type: string }) => void;
          }): TokenClient;
        };
      };
    };
  }
}

export type SignInProblem = 'closed' | 'blocked' | 'refused';
export class SignInError extends Error {
  constructor(readonly problem: SignInProblem) {
    super(problem);
  }
}

/** Load ahead of time: browsers block Google's window unless it opens straight from a click. */
export function loadGoogle(): Promise<void> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google sign-in did not load'));
    document.head.append(script);
  });
}

/** Kept in this browser until Google's hour runs out, so reopening the planner doesn't mean signing in again. */
export function savedToken(): string | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (saved?.expires > Date.now()) return saved.token;
  } catch {
    // Unreadable: treat as signed out.
  }
  return undefined;
}

export function forgetToken(): void {
  localStorage.removeItem(STORAGE_KEY);
}

/** Must be called from a click. */
export function requestToken(clientId: string, chooseAccount = false): Promise<string> {
  return new Promise((resolve, reject) => {
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: ({ access_token, expires_in, error }) => {
        if (error || !access_token) return reject(new SignInError('refused'));
        // Stop using it a minute early, so it can't run out mid-request.
        const expires = Date.now() + (Number(expires_in) - 60) * 1000;
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: access_token, expires }));
        resolve(access_token);
      },
      error_callback: ({ type }) =>
        reject(new SignInError(type === 'popup_failed_to_open' ? 'blocked' : 'closed')),
    });
    client.requestAccessToken({ prompt: chooseAccount ? 'select_account' : '' });
  });
}

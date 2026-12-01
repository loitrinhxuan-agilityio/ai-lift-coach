/*
 * The demonstration's sign-in is one flag in the browser. No email, password or
 * other form content is ever kept. With storage blocked, the flag is simply not remembered.
 */
const KEY = 'ai-lift-coach.signed-in'

export function isSignedIn(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function signIn() {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    // Blocked storage: the visitor still reaches the app.
  }
}

export function signOut() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing could have been stored.
  }
}

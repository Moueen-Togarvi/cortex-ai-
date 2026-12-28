/**
 * One-click demo sign-in. Setting NEXT_PUBLIC_DEMO_PASSWORD shows the role
 * buttons on the login page and opens these accounts. Without it the buttons
 * disappear and the accounts are refused. The password is public by design.
 */
export const DEMO_PASSWORD = process.env.NEXT_PUBLIC_DEMO_PASSWORD ?? "";

export const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@demo.local", name: "Ahmed Khan", role: "admin" },
  { label: "Editor", email: "editor@demo.local", name: "Sara Malik", role: "editor" },
  { label: "Viewer", email: "viewer@demo.local", name: "Bilal Ahmed", role: "viewer" },
] as const;

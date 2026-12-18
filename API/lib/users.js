// The user fields the API may send to the browser. Never the password hash.
export const publicUserFields = {
  id: true,
  username: true,
  email: true,
  avatar: true,
  createdAt: true,
};

// Picks the public fields from a full user row.
export function toPublicUser(user) {
  return Object.fromEntries(
    Object.keys(publicUserFields).map((field) => [field, user[field]])
  );
}

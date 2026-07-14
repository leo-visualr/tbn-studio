// Profile photos for the people in the prototype's dummy data, keyed by the
// exact display name used across `lib/data.ts`. Components render these via
// `AvatarImage` and keep the initials `AvatarFallback` for unknown names.
const AVATAR_SRC: Record<string, string> = {
  "Tom Sawyer": "/avatars/tom-sawyer.png",
  "Max (CTO)": "/avatars/max-cto.png",
  "Vanessa P.": "/avatars/vanessa-p.png",
  "Daniel R.": "/avatars/daniel-r.png",
  "Dana Keller": "/avatars/dana-keller.png",
  "Sam Brooks": "/avatars/sam-brooks.png",
  "Raj T.": "/avatars/raj-t.png",
  "Mia Cole": "/avatars/mia-cole.png",
  "Elliot Shaw": "/avatars/elliot-shaw.png",
};

export function getAvatarSrc(name: string): string | undefined {
  return AVATAR_SRC[name];
}

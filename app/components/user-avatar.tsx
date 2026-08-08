import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";

interface UserAvatarProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  user: {
    name: string;
    image?: string | null;
  };
}

/**
 * UserAvatar component displays user profile image with fallback to initials
 * @param user - User object containing name and optional image
 * @param size - Avatar size (sm, md, lg)
 * @param className - Additional CSS classes
 */
export function UserAvatar({ user, size = "md", className }: UserAvatarProps) {
  const sizeClasses = {
    lg: "size-10",
    md: "size-8",
    sm: "size-6",
  };

  // Extract first letters of user's name for fallback display
  const initials = user.name
    .split(" ")
    .map((name) => name.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Avatar className={`${sizeClasses[size]} ${className || ""}`}>
      {user.image ? (
        <AvatarImage alt={`${user.name}'s avatar`} src={user.image} />
      ) : null}
      <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 font-medium text-white text-xs">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}

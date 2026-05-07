import { usePage } from "@inertiajs/react";
import { User } from "./types";

interface AuthProps {
  user: User | null;
}

export const useAuth = () => {
  const { props } = usePage();
  const auth = props.auth as AuthProps;

  return {
    user: auth?.user,
    isAuthenticated: !!auth?.user,
    isAdmin: auth?.user?.role === "admin",
  };
};

import { useEffect } from "react";
import { handleLogoutRedirect } from "../auth/AuthService";

export default function SignoutCallback() {
  useEffect(() => {
    handleLogoutRedirect();
  }, []);

  return <p>Signing out...</p>;
}

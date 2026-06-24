import { useEffect } from "react";
import { useAuth } from "./lib/auth";
import { setAuthTokenGetter } from "@workspace/api-client-react";

export function ApiSetup() {
  const { token } = useAuth();
  
  useEffect(() => {
    setAuthTokenGetter(() => token);
  }, [token]);

  return null;
}

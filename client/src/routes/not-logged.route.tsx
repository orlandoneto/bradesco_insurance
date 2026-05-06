import React from "react";
import {Navigate} from "react-router-dom";
import {useAuth} from "@/hooks/auth/useAuth.tsx";

export const NotLoggedRoute = ({element}: { element: React.ReactNode }) => {
  const {currentToken} = useAuth();

  if (currentToken()) {
    return <Navigate to="/app/quotations"/>;
  }

  return <>{element}</>;
}
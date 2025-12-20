// src/auth/AuthService.js
import { UserManager, WebStorageStateStore } from "oidc-client-ts";

const userManager = new UserManager({
  authority: "https://localhost:5001",
  client_id: "client-react",
  redirect_uri: "http://localhost:3000/callback",
  response_type: "code",
  scope: "openid profile email offline_access",
  post_logout_redirect_uri: "http://localhost:3000/signout-callback",
  automaticSilentRenew: false,
  loadUserInfo: false,
  userStore: new WebStorageStateStore({ store: window.localStorage }),
  metadata: {
    issuer: "https://localhost:5001/",
    authorization_endpoint: "https://localhost:5001/connect/authorize",
    token_endpoint: "https://localhost:5001/connect/token",
    end_session_endpoint: "https://localhost:5001/connect/endsession",
  }
});

// Add event listeners for debugging
userManager.events.addAccessTokenExpiring(() => {
  console.log("Access token expiring...");
});

userManager.events.addAccessTokenExpired(() => {
  console.log("Access token expired");
});

userManager.events.addUserLoaded((user) => {
  console.log("User loaded:", user);
});

userManager.events.addUserUnloaded(() => {
  console.log("User unloaded");
});

userManager.events.addSilentRenewError((error) => {
  console.error("Silent renew error:", error);
});

export const login = async () => {
  try {
    await userManager.signinRedirect();
  } catch (error) {
    console.error("Login redirect error:", error);
    throw error;
  }
};

export const handleRedirect = async () => {
  try {
    const user = await userManager.signinRedirectCallback();
    console.log("Callback successful, user:", user);
    return user;
  } catch (error) {
    console.error("Redirect callback error:", error);
    throw error;
  }
};

export const logout = async () => {
  try {
    await userManager.signoutRedirect();
  } catch (error) {
    console.error("Logout error:", error);
    throw error;
  }
};

export const handleLogoutRedirect = async () => {
  try {
    await userManager.signoutRedirectCallback();
    console.log("Logout callback completed");
  } catch (error) {
    console.error("Logout callback error:", error);
  }
};

export const getUser = async () => {
  try {
    return await userManager.getUser();
  } catch (error) {
    console.error("Get user error:", error);
    return null;
  }
};

export const removeUser = async () => {
  try {
    await userManager.removeUser();
  } catch (error) {
    console.error("Remove user error:", error);
  }
};

export default userManager;
const BASE_URL = "http://localhost:5000";

export const requestCall = async (endpoint: string, options: RequestInit = {}) => {
  // Ensured we don't duplicate the base URL if we accidentally pass a full one
  const url = endpoint.startsWith("http") ? endpoint : `${BASE_URL}${endpoint}`;

  const config: RequestInit = {
    ...options,
    credentials: "include", 
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  };

  try {
    let res = await fetch(url, config);

    // Handling 401 token refresh logic
    if (res.status === 401 && endpoint !== "/auth/login") {
      const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
        method: "POST",
        credentials: "include", 
      });

      if (refreshRes.ok) {
        // Retry original request once
        res = await fetch(url, config);
      }
    }

    //Standardized Error Handling
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({})); // catching  JSON parse errors if backend sends plain text
      throw new Error(errorData.error || "Something went wrong");
    }

    return res;
  } catch (error) {
    console.log("error in request", error);
    throw error;
  }
};
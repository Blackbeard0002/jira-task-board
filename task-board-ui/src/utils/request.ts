// thin fetch wrapper: always sends cookies + retries once after /auth/refresh on 401
export const requestCall = async (url: string, options: RequestInit = {}) => {
    const config: RequestInit = {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    };
  
    try {
      const res = await fetch(url, config);
      let response = res; 
  
      // try refresh cookie then repeat original call (pattern from lecture notes kinda)
      if (response.status === 401) {
        const refreshRes = await fetch("/auth/refresh", {
          method: "POST",
          credentials: "include", 
        });
  
        if (refreshRes.ok) {
          response = await fetch(url, config);
        }
      }
  
      return response;
    } catch (error) {
      // casual error logging
      console.log("error in request", error);
      throw error;
    }
  };
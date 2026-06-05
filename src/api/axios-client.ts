import axios from "axios";

// Create axios instance with base URL
const axiosClient = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "https://dd-api.doubledigit-solutions.com",
  headers: {
    "Content-Type": "application/json",
  },
});

// Add response interceptor for error handling
axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle common errors (401, 403, etc.)
    if (error.response) {
      // Handle specific status codes
      switch (error.response.status) {
        case 401:
          // Handle unauthorized - clear invalid key and trigger re-auth
          console.error("Unauthorized access - key expired");
          localStorage.removeItem("key");
          // Trigger re-authentication by reloading the app
          if (window.location.pathname !== "/") {
            window.location.href = "/";
          }
          break;
        case 403:
          console.error("Forbidden access");
          break;
        case 500:
          console.error("Server error");
          break;
        default:
          break;
      }
    }
    return Promise.reject(error);
  },
);

export const request = async (config) => {
  try {
    const key = localStorage.getItem("key") || "";
    const phone = localStorage.getItem("phone");

    // const deviceId = await AsyncStorage.getItem('@deviceId');

    if (!config.headers) {
      config.headers = {};
    }
    if (!config.headers["Content-Type"]) {
      config.headers["Content-Type"] = "application/json";
    }

    config.headers["Authorization"] = `${key}`;

    const response = await axiosClient.request({ ...config });

    return {
      remote: "success",
      data: response.data,
    };
  } catch (error) {
    if (error) {
      if (error.response) {
        const axiosError = error;

        if (axiosError.response && axiosError.response.data) {
          let errorMessage = axiosError.response.data.errors;
          // check for 500 to handle message defined by the app
          if (axiosError.response.status === 500) {
            errorMessage = "Internal Server Error";
          } else {
            errorMessage = error.response.data.errors;
          }
          return {
            remote: "failure",
            error: {
              status: axiosError.response.status,
              errors: errorMessage,
            },
          };
        }
      } else {
        const axiosError = error;
        let errorMessage = axiosError.message;

        // Provide more descriptive error messages for common network issues
        if (
          errorMessage === "Network Error" ||
          axiosError.code === "ERR_NETWORK"
        ) {
          if (
            axiosError.message?.includes("certificate") ||
            axiosError.code === "ERR_CERT_DATE_INVALID"
          ) {
            errorMessage =
              "SSL certificate error. Please contact support.";
          } else {
            errorMessage =
              "Unable to connect to the server. Please check your internet connection and try again.";
          }
        }

        return {
          remote: "failure",
          error: {
            errors: errorMessage,
          },
        };
      }
    }
    throw error;
  }
};

export const parseResponse = (response) => {
  const data = JSON.parse(response);
  if (data && (data.errors || data.error)) {
    return {
      remote: "failure",
      error: {
        errors: data.errors ?? data.error,
      },
    };
  }
  return {
    remote: "success",
    data,
  };
};

export default { axiosClient, request, parseResponse };

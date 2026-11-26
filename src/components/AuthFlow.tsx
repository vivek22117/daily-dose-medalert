import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Smartphone,
} from "lucide-react";
import {
  login,
  verifyOtp,
  welcomeMessage,
  getCity,
  updateUserDetail,
  getUserDetail,
} from "@/api/service";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ModeToggle } from "./theme/mode-toggle";

interface AuthFlowProps {
  isNewUser?: boolean;
  onComplete?: (userData: any) => void;
  testMode?: boolean;
}

const AuthFlow = ({
  isNewUser = true,
  onComplete = () => {},
  testMode = false,
}: AuthFlowProps) => {
  const [step, setStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [welcomeMsg, setWelcomeMsg] = useState("");
  const [cities, setCities] = useState<Array<{ id: string; name: string }>>([]);
  const [userExists, setUserExists] = useState(false);
  const [originalCity, setOriginalCity] = useState("");
  const [filteredCities, setFilteredCities] = useState<
    Array<{ id: string; name: string }>
  >([]);
  const [cityInputValue, setCityInputValue] = useState("");
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [resendLoading, setResendLoading] = useState(false);

  // Fetch welcome message and cities when component mounts
  useEffect(() => {
    const fetchWelcomeMessage = async () => {
      try {
        const response = await welcomeMessage();
        if (response.remote === "success" && response.data) {
          setWelcomeMsg(
            response.data.message || "Welcome to the Medication Reminder App!",
          );
        }
      } catch (err) {
        console.error("Error fetching welcome message:", err);
        setWelcomeMsg("Welcome to the Medication Reminder App!");
      }
    };

    const fetchCities = async () => {
      try {
        const response = await getCity();
        if (response.remote === "success" && response.data) {
          setCities(response.data.cities || []);
        }
      } catch (err) {
        console.error("Error fetching cities:", err);
        // Set some default cities as fallback
        setCities([
          { id: "new-york", name: "New York" },
          { id: "los-angeles", name: "Los Angeles" },
          { id: "chicago", name: "Chicago" },
          { id: "houston", name: "Houston" },
          { id: "phoenix", name: "Phoenix" },
        ]);
      }
    };

    // For returning users (re-authentication), pre-fill phone number
    if (!isNewUser) {
      const storedPhone = localStorage.getItem("phone");
      if (storedPhone) {
        // Remove country code if present for display
        const displayPhone = storedPhone.startsWith("91")
          ? storedPhone.substring(2)
          : storedPhone;
        setPhoneNumber(displayPhone);
      }
    }

    fetchWelcomeMessage();
    fetchCities();
  }, [isNewUser]);

  // Start 60-second countdown when OTP step is reached
  useEffect(() => {
    if (step === 2) {
      setResendTimer(60);
    }
  }, [step]);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const interval = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [resendTimer]);

  const handleResendOtp = async () => {
    if (resendLoading) return;
    setError("");
    setResendLoading(true);
    try {
      const formattedPhone = phoneNumber.startsWith("91")
        ? phoneNumber
        : `91${phoneNumber}`;
      const response = await login(formattedPhone);
      if (response.remote === "success") {
        setResendTimer(60);
        setOtp("");
      } else {
        setError(response.error?.errors || "Failed to resend OTP. Please try again.");
      }
    } catch (err) {
      console.error("Resend OTP error:", err);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  const totalSteps = isNewUser ? 3 : 2;
  const progress = (step / totalSteps) * 100;

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      // Complete the auth flow
      onComplete({
        phoneNumber,
        city,
      });
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmitPhone = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (testMode) {
      // In test mode, pre-fill the OTP field with a test value
      setOtp("123456");
      handleNext();
      return;
    }

    try {
      setLoading(true);
      // Format phone number if needed (e.g., add country code)
      const formattedPhone = phoneNumber.startsWith("91")
        ? phoneNumber
        : `91${phoneNumber}`;

      const response = await login(formattedPhone);

      if (response.remote === "success") {
        handleNext();
      } else {
        setError(
          response.error?.errors || "Failed to send OTP. Please try again.",
        );
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (testMode) {
      // In test mode, we always consider the OTP valid
      handleNext();
      return;
    }

    try {
      setLoading(true);
      // Format phone number if needed
      const formattedPhone = phoneNumber.startsWith("91")
        ? phoneNumber
        : `91${phoneNumber}`;

      const response = await verifyOtp({
        phone: formattedPhone,
        otp: otp,
      });

      if (response.remote === "success") {
        // Store auth token in localStorage
        if (response.data && response.data.key) {
          localStorage.setItem("key", response.data.key);
          localStorage.setItem("phone", formattedPhone);
        }

        // Check if user exists by calling getUserDetail API
        try {
          const userResponse = await getUserDetail();
          if (
            userResponse.remote === "success" &&
            userResponse.data &&
            userResponse.data.city
          ) {
            // User exists, populate city and set flags
            setUserExists(true);
            setCity(userResponse.data.city);
            setCityInputValue(userResponse.data.city);
            setOriginalCity(userResponse.data.city);
            localStorage.setItem("city", userResponse.data.city);

            if (isNewUser) {
              // Fetch cities for dropdown
              try {
                const citiesResponse = await getCity();
                if (
                  citiesResponse.remote === "success" &&
                  citiesResponse.data
                ) {
                  setCities(citiesResponse.data.cities || []);
                }
              } catch (cityErr) {
                console.error("Error fetching cities:", cityErr);
                // Set default cities as fallback
                setCities([
                  { id: "Mumbai", name: "Mumbai" },
                  { id: "Pune", name: "Pune" },
                  { id: "Hyderabad", name: "Hyderabad" },
                  { id: "Delhi", name: "Delhi" },
                  { id: "New Delhi", name: "New Delhi" },
                  { id: "Bangalore", name: "Bangalore" },
                  { id: "Chennai", name: "Chennai" },
                ]);
              }
              handleNext(); // Continue to city confirmation for existing users
            } else {
              // For re-authentication, complete the flow
              onComplete({
                phoneNumber: formattedPhone,
                ...userResponse.data,
              });
            }
          } else {
            // User doesn't exist, treat as new user
            setUserExists(false);
            if (isNewUser) {
              // Fetch cities for new user registration
              try {
                const citiesResponse = await getCity();
                if (
                  citiesResponse.remote === "success" &&
                  citiesResponse.data
                ) {
                  setCities(citiesResponse.data.cities || []);
                }
              } catch (cityErr) {
                console.error("Error fetching cities:", cityErr);
                // Set default cities as fallback
                setCities([
                  { id: "Mumbai", name: "Mumbai" },
                  { id: "Pune", name: "Pune" },
                  { id: "Hyderabad", name: "Hyderabad" },
                  { id: "Delhi", name: "Delhi" },
                  { id: "New Delhi", name: "New Delhi" },
                  { id: "Bangalore", name: "Bangalore" },
                  { id: "Chennai", name: "Chennai" },
                ]);
              }
              handleNext(); // Continue to city selection for new users
            } else {
              // Fallback to city selection
              handleNext();
            }
          }
        } catch (userErr) {
          console.error("Error checking user existence:", userErr);
          // Fallback to city selection
          setUserExists(false);
          if (isNewUser) {
            handleNext();
          }
        }
      } else {
        setError(response.error?.errors || "Invalid OTP. Please try again.");
      }
    } catch (err) {
      console.error("OTP verification error:", err);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCitySelection = (value: string) => {
    setCity(value);
    setCityInputValue(value);
    setShowCityDropdown(false);
    // Store selected city in localStorage
    localStorage.setItem("city", value);
  };

  const handleCityInputChange = (value: string) => {
    setCityInputValue(value);
    setCity(value);

    if (value.trim() === "") {
      setFilteredCities([]);
      setShowCityDropdown(false);
      return;
    }

    // Filter cities based on input
    const filtered = cities.filter((cityItem) =>
      (cityItem.name || cityItem).toLowerCase().includes(value.toLowerCase()),
    );
    setFilteredCities(filtered);
    setShowCityDropdown(filtered.length > 0);
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // For now, just complete the flow
    // In a future implementation, we'll add API call to update user profile
    onComplete({
      phoneNumber,
      name,
      email,
      city,
    });
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <form onSubmit={handleSubmitPhone}>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-center text-green-700 dark:text-green-400">
                {isNewUser ? "Create Account" : "Welcome Back"}
              </CardTitle>
              <CardDescription className="text-center text-green-600 dark:text-green-400">
                {isNewUser
                  ? welcomeMsg || "Enter your phone number to get started"
                  : "Your session has expired. Please verify your identity to continue."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-center mb-6">
                  <div className="bg-green-100 dark:bg-green-900/40 p-4 rounded-full">
                    <Smartphone className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    value={phoneNumber || (testMode ? "1234567890" : "")}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                  {testMode && (
                    <div className="mt-1 text-xs text-green-600 dark:text-green-400">
                      Test mode: Any phone number will work
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button
                type="submit"
                className="bg-green-600 text-white hover:bg-green-700 transition-colors duration-300 shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    Send OTP <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        );

      case 2:
        return (
          <form onSubmit={handleVerifyOtp}>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-center">
                Verify OTP
              </CardTitle>
              <CardDescription className="text-center">
                We've sent a verification code to {phoneNumber}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="flex flex-col space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="otp">Enter OTP</Label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="Enter the 6-digit code"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    required
                  />
                </div>
                <div className="flex items-center justify-center text-sm">
                  {resendTimer > 0 ? (
                    <span className="text-muted-foreground">
                      Resend OTP in{" "}
                      <span className="font-semibold text-green-600 dark:text-green-400">
                        {resendTimer}s
                      </span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={resendLoading}
                      className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 font-semibold underline disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                    >
                      {resendLoading ? (
                        <>
                          <Loader2 className="h-3 w-3 animate-spin" />
                          Resending...
                        </>
                      ) : (
                        "Resend OTP"
                      )}
                    </button>
                  )}
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button type="button" variant="outline" onClick={handleBack}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
              <Button
                type="submit"
                className="bg-green-600 text-white hover:bg-green-700 transition-colors duration-300 shadow-md"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify <Check className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </CardFooter>
          </form>
        );

      case 3:
        return (
          <div>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-center">
                {userExists ? "Confirm Your City" : "Select Your City"}
              </CardTitle>
              <CardDescription className="text-center">
                {userExists
                  ? "We found your city. You can change it if needed."
                  : "This helps us provide localized services"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {error && (
                <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <div className="flex flex-col space-y-4">
                <div className="space-y-2 relative">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    type="text"
                    placeholder="Type your city name"
                    value={cityInputValue}
                    onChange={(e) => handleCityInputChange(e.target.value)}
                    onFocus={() => {
                      if (cities.length > 0) {
                        setFilteredCities(cities);
                        setShowCityDropdown(true);
                      }
                    }}
                    className="border-green-200 dark:border-green-800 focus:border-green-500"
                  />

                  {/* City Dropdown */}
                  {showCityDropdown && filteredCities.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-card border border-border rounded-md shadow-lg max-h-48 overflow-y-auto">
                      {filteredCities.map((cityItem) => (
                        <div
                          key={cityItem.id || cityItem}
                          className="px-3 py-2 hover:bg-green-50 dark:hover:bg-green-950/40 cursor-pointer text-sm"
                          onClick={() =>
                            handleCitySelection(cityItem.name || cityItem)
                          }
                        >
                          {cityItem.name || cityItem}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Fallback cities if API fails */}
                  {showCityDropdown &&
                    cities.length === 0 &&
                    cityInputValue.length > 0 && (
                      <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-card border border-border rounded-md shadow-lg max-h-48 overflow-y-auto">
                        {[
                          "Mumbai",
                          "Pune",
                          "Hyderabad",
                          "Delhi",
                          "New Delhi",
                          "Bangalore",
                          "Chennai",
                        ]
                          .filter((fallbackCity) =>
                            fallbackCity
                              .toLowerCase()
                              .includes(cityInputValue.toLowerCase()),
                          )
                          .map((fallbackCity) => (
                            <div
                              key={fallbackCity}
                              className="px-3 py-2 hover:bg-green-50 dark:hover:bg-green-950/40 cursor-pointer text-sm"
                              onClick={() => handleCitySelection(fallbackCity)}
                            >
                              {fallbackCity}
                            </div>
                          ))}
                      </div>
                    )}

                  <p className="text-xs text-muted-foreground mt-1">
                    Start typing to search for your city
                  </p>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button type="button" variant="outline" onClick={handleBack}>
                <ArrowLeft className="mr-2 h-4 w-4" /> Back
              </Button>
              <Button
                type="button"
                className="bg-green-600 text-white hover:bg-green-700 transition-colors duration-300 shadow-md"
                onClick={async () => {
                  if (!city || loading) return;

                  setLoading(true);
                  setError("");

                  try {
                    // Format phone number if needed
                    const formattedPhone = phoneNumber.startsWith("91")
                      ? phoneNumber
                      : `91${phoneNumber}`;

                    // Only call updateUserDetail API if city has changed or user is new
                    const cityChanged = userExists && city !== originalCity;
                    const isNewUser = !userExists;

                    if (cityChanged || isNewUser) {
                      // Call updateUserDetail API with city and phone
                      const response = await updateUserDetail({
                        city: city,
                        phone: formattedPhone,
                      });

                      if (response.remote === "success") {
                        // Complete the auth flow and redirect to landing page
                        window.location.href = "/landing";
                      } else {
                        setError(
                          response.error?.errors ||
                            "Failed to update user details. Please try again.",
                        );
                      }
                    } else {
                      // City hasn't changed for existing user, just complete the flow
                      window.location.href = "/landing";
                    }
                  } catch (err) {
                    console.error("Error updating user details:", err);
                    setError("An unexpected error occurred. Please try again.");
                  } finally {
                    setLoading(false);
                  }
                }}
                disabled={!city.trim() || loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Completing...
                  </>
                ) : (
                  <>
                    Complete <Check className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </CardFooter>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-green-50 dark:bg-green-950/40">
      {/* Top bar theme toggle */}
      <ModeToggle floating />
      <div className="w-full max-w-md p-4">
        <Card className="w-full bg-card shadow-lg border border-green-100 dark:border-green-900">
          <div className="px-6 pt-6">
            <Progress value={progress} className="h-2 bg-green-100 dark:bg-green-900/40" />
            <div className="mt-2 text-xs text-muted-foreground text-right">
              Step {step} of {totalSteps}
              {testMode && (
                <span className="ml-2 text-green-600 dark:text-green-400 font-bold">
                  (Test Mode)
                </span>
              )}
            </div>
          </div>
          {renderStepContent()}
          {testMode && (
            <div className="px-6 pb-4">
              <div className="flex justify-between gap-2 mt-4">
                {step > 1 && (
                  <Button
                    variant="outline"
                    onClick={() => setStep(Math.max(1, step - 1))}
                  >
                    Previous Step
                  </Button>
                )}
                {step < totalSteps && (
                  <Button
                    className="ml-auto bg-green-600 text-white hover:bg-green-700 transition-colors duration-300 shadow-md"
                    onClick={() => setStep(Math.min(totalSteps, step + 1))}
                  >
                    Skip to Next Step
                  </Button>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AuthFlow;

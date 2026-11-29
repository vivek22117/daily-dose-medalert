import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Edit2, Save, X, User, Phone, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { getUserDetail, updateUserDetail, getCity } from "@/api/service";
import { ModeToggle } from "./theme/mode-toggle";

interface UserData {
  name?: string;
  phone?: string;
  city?: string;
}

const ProfileView = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState<UserData>({
    name: "",
    phone: "",
    city: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<UserData>({
    name: "",
    phone: "",
    city: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const [cities, setCities] = useState<string[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);

  // Load user data on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setIsLoading(true);
        const response = await getUserDetail();

        if (response.remote === "success" && response.data) {
          const data = {
            name: response.data.usr_name || "",
            phone: response.data.phone || localStorage.getItem("phone") || "",
            city: response.data.city || localStorage.getItem("city") || "",
          };
          setUserData(data);
          setEditData(data);
        } else {
          // Fallback to localStorage data
          const fallbackData = {
            name: "",
            phone: localStorage.getItem("phone") || "",
            city: localStorage.getItem("city") || "",
          };
          setUserData(fallbackData);
          setEditData(fallbackData);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
        setError("Failed to load user data");
        // Fallback to localStorage data
        const fallbackData = {
          name: "",
          phone: localStorage.getItem("phone") || "",
          city: localStorage.getItem("city") || "",
        };
        setUserData(fallbackData);
        setEditData(fallbackData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleEdit = async () => {
    setIsEditing(true);
    setError("");
    setSuccess("");

    // Fetch cities when entering edit mode
    if (cities.length === 0) {
      try {
        setCitiesLoading(true);
        const response = await getCity();
        if (response.remote === "success" && response.data) {
          // Extract cities array from the response data
          const cityList = response.data.cities || [];
          setCities(Array.isArray(cityList) ? cityList : []);
        }
      } catch (error) {
        console.error("Error fetching cities:", error);
        setCities([]); // Set empty array on error
      } finally {
        setCitiesLoading(false);
      }
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData(userData);
    setError("");
    setSuccess("");
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      setError("");
      setSuccess("");

      // Prepare payload
      const payload: Record<string, string> = {
        phone: userData.phone, // Current phone number is required
      };

      // Add name if it's being updated or added
      if (editData.name && editData.name !== userData.name) {
        payload.name = editData.name;
      }

      // Add city if it's being updated
      if (editData.city && editData.city !== userData.city) {
        payload.city = editData.city;
      }

      // Add new_number if phone is being updated
      if (editData.phone && editData.phone !== userData.phone) {
        payload.new_number = editData.phone;
      }

      // Only make API call if there are changes
      if (Object.keys(payload).length > 1) {
        // More than just the phone field
        const response = await updateUserDetail(payload);

        if (response.remote === "success") {
          // Update local state
          setUserData(editData);

          // Update localStorage if city or phone changed
          if (editData.city !== userData.city) {
            localStorage.setItem("city", editData.city);
          }
          if (editData.phone !== userData.phone) {
            localStorage.setItem("phone", editData.phone);
          }

          setSuccess("Profile updated successfully!");
          setIsEditing(false);
        } else {
          setError(response.error?.errors || "Failed to update profile");
        }
      } else {
        // No changes made
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setError("Failed to update profile. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (field: keyof UserData, value: string) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/40 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border shadow-sm">
        <div className="container flex items-center justify-between h-16 px-4 mx-auto">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/home")}
              className="text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-xl font-semibold text-emerald-700 dark:text-emerald-400">Profile</h1>
          </div>
          <ModeToggle />
        </div>
      </header>

      {/* Main Content */}
      <main className="container px-4 py-6 mx-auto max-w-2xl">
        {/* Success/Error Messages */}
        {success && (
          <div className="mb-4 p-4 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 rounded-lg text-green-700 dark:text-green-400">
            {success}
          </div>
        )}
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400">
            {error}
          </div>
        )}

        <Card className="border-emerald-100 dark:border-emerald-900">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <CardTitle className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400">
              <User className="w-5 h-5" />
              <span>Personal Information</span>
            </CardTitle>
            {!isEditing && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleEdit}
                className="text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
              >
                <Edit2 className="w-4 h-4 mr-2" />
                Edit
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Name Field */}
            <div className="space-y-2">
              <Label htmlFor="name" className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Name</span>
              </Label>
              {isEditing ? (
                <Input
                  id="name"
                  type="text"
                  value={editData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter your name"
                  className="border-emerald-200 dark:border-emerald-800 focus:border-emerald-500"
                />
              ) : (
                <div className="p-3 bg-muted/40 rounded-md border">
                  {userData.name || (
                    <span className="text-muted-foreground italic">
                      Name not provided
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Phone Field */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="flex items-center space-x-2">
                <Phone className="w-4 h-4" />
                <span>Phone Number</span>
              </Label>
              {isEditing ? (
                <Input
                  id="phone"
                  type="tel"
                  value={editData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  placeholder="Enter your phone number"
                  className="border-emerald-200 dark:border-emerald-800 focus:border-emerald-500"
                />
              ) : (
                <div className="p-3 bg-muted/40 rounded-md border">
                  {userData.phone || (
                    <span className="text-muted-foreground italic">
                      Phone not provided
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* City Field */}
            <div className="space-y-2">
              <Label htmlFor="city" className="flex items-center space-x-2">
                <MapPin className="w-4 h-4" />
                <span>City</span>
              </Label>
              {isEditing ? (
                <Select
                  value={editData.city}
                  onValueChange={(value) => handleInputChange("city", value)}
                  disabled={citiesLoading}
                >
                  <SelectTrigger className="border-emerald-200 dark:border-emerald-800 focus:border-emerald-500">
                    <SelectValue
                      placeholder={
                        citiesLoading ? "Loading cities..." : "Select your city"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(cities) &&
                      cities.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              ) : (
                <div className="p-3 bg-muted/40 rounded-md border">
                  {userData.city || (
                    <span className="text-muted-foreground italic">
                      City not provided
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex space-x-3 pt-4">
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  {isSaving ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                      <span>Saving...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <Save className="w-4 h-4" />
                      <span>Save Changes</span>
                    </div>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isSaving}
                  className="flex-1 border-input hover:bg-muted/50"
                >
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Additional Info */}
        {!userData.name && !isEditing && (
          <Card className="mt-6 border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40">
            <CardContent className="p-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-amber-500 rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-amber-800 dark:text-amber-300 font-medium">
                    Complete Your Profile
                  </p>
                  <p className="text-amber-700 dark:text-amber-400 text-sm mt-1">
                    Add your name to personalize your medication reminders and
                    improve your experience.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default ProfileView;

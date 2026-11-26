import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell,
  Calendar,
  Plus,
  User,
  ChevronLeft,
  ChevronRight,
  Settings,
  LogOut,
  Menu,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import MedicationTimeWindow from "./MedicationTimeWindow";
import AddMedicationForm from "./AddMedicationForm";
import NotificationDashboard from "./NotificationDashboard";
import { getUserDetail } from "@/api/service";
import { ModeToggle } from "./theme/mode-toggle";

interface TimeWindow {
  id: string;
  name: string;
  planet?: string;
  timeRange: string;
  medications: Medication[];
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  taken: boolean;
  schedule?: string;
  notify?: boolean;
}

const Home = () => {
  const navigate = useNavigate();
  // State for selected date
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());

  // Helper function to format date for API (DD-MM-YYYY)
  const formatDateForAPI = (date: Date): string => {
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  // State for time windows and city
  const [timeWindows, setTimeWindows] = useState<TimeWindow[]>([]);
  const [city, setCity] = useState<string>(
    () => localStorage.getItem("city") || "",
  );

  // Loading state
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Time window status state
  const [timeWindowStatus, setTimeWindowStatus] = useState({
    activeWindowId: null,
    nextActiveWindowId: null,
    remainingTime: "",
  });

  // State for dialogs
  const [addMedicationOpen, setAddMedicationOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Function to handle medication taken status change
  const handleMedicationTaken = (
    timeWindowId: string,
    medicationId: string,
    taken: boolean,
  ) => {
    setTimeWindows((prevWindows) =>
      prevWindows.map((window) => {
        if (window.id === timeWindowId) {
          return {
            ...window,
            medications: window.medications.map((med) => {
              if (med.id === medicationId) {
                return { ...med, taken };
              }
              return med;
            }),
          };
        }
        return window;
      }),
    );
  };

  // Function to handle medication status update from API response
  const handleMedicationStatusUpdate = (updatedWindows: any[]) => {
    try {
      // Convert API time windows to our format
      const formattedWindows = updatedWindows.map(
        (window: any, index: number) => {
          // Parse start and end times
          const [startHours] = window.start.split(":").map(Number);
          const [endHours] = window.end.split(":").map(Number);

          // Check if end time is in the next day
          const isNextDay =
            endHours < startHours ||
            (endHours >= 0 && endHours < 6 && startHours > 18);

          // Calculate dates for display
          const currentDate = new Date(selectedDate);
          const nextDate = new Date(selectedDate);
          nextDate.setDate(nextDate.getDate() + 1);

          // Convert 24-hour format to 12-hour AM/PM format for display
          const startTime = formatTime(window.start);
          const endTime = formatTime(window.end, isNextDay, nextDate);
          const timeRange = `${startTime} - ${endTime}`;

          // Convert meds from API format to our format - only include medications where show is true
          const medications = window.meds
            ? window.meds
                .filter((med: any) => med.show === true) // Only show medications where show field is true
                .map((med: any, medIndex: number) => ({
                  id: `med-${index}-${medIndex}`,
                  name: med.name,
                  dosage: med.dosage || "1 tablet", // Use dosage field from backend or default
                  taken: med.isTaken || false,
                  schedule: med.schedule,
                  notify: med.notify,
                }))
            : [];

          return {
            id: `window-${index + 1}`,
            name: window.name,
            planet: window.planet || "", // Add planet field from API
            timeRange,
            medications,
            windowStartTime: window.start, // Add this for API calls
          };
        },
      );

      // Update time window statuses
      const updatedWindowsWithStatus = updateTimeWindowStatuses(
        formattedWindows,
        null, // We don't have active/next info in the update response
        null,
      );

      setTimeWindows(updatedWindowsWithStatus);
    } catch (error) {
      console.error("Error processing updated windows:", error);
    }
  };

  // Format the selected date
  const formattedDate = selectedDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  // Navigate to previous day
  const goToPreviousDay = () => {
    const prevDay = new Date(selectedDate);
    prevDay.setDate(prevDay.getDate() - 1);
    setSelectedDate(prevDay);
  };

  // Navigate to next day - only allow if not going to future
  const goToNextDay = () => {
    const today = new Date();
    const nextDay = new Date(selectedDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Only allow navigation if next day is not in the future
    if (nextDay <= today) {
      setSelectedDate(nextDay);
    }
  };

  // Check if next day navigation should be disabled
  const isNextDayDisabled = () => {
    const today = new Date();
    const nextDay = new Date(selectedDate);
    nextDay.setDate(nextDay.getDate() + 1);
    return nextDay > today;
  };

  // Helper function to format time from 24-hour to 12-hour AM/PM format
  const formatTime = (
    time24: string,
    includeDate: boolean = false,
    dateToShow?: Date,
  ): string => {
    const [hours, minutes] = time24.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const hours12 = hours % 12 || 12;
    const timeStr = `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;

    if (includeDate && dateToShow) {
      const dateStr = dateToShow.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      return `${timeStr} (${dateStr})`;
    }

    return timeStr;
  };

  // Helper function to parse time range string into Date objects
  const parseTimeRange = (timeStr: string): Date => {
    const [hours, minutes] = timeStr.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  // Helper function to parse AM/PM time string into Date objects
  const parseAMPMTime = (timeStr: string): Date => {
    const [time, period] = timeStr.trim().split(" ");
    const [hours, minutes] = time.split(":").map(Number);
    let hour24 = hours;

    if (period === "PM" && hours !== 12) {
      hour24 = hours + 12;
    } else if (period === "AM" && hours === 12) {
      hour24 = 0;
    }

    const date = new Date();
    date.setHours(hour24, minutes, 0, 0);
    return date;
  };

  // Helper function to calculate remaining time
  const calculateRemainingTime = (endTime: Date): string => {
    const now = new Date();
    const diffMs = endTime.getTime() - now.getTime();
    if (diffMs <= 0) return "0m";

    const diffMins = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMins / 60);
    const mins = diffMins % 60;

    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  // Function to update time window statuses
  const updateTimeWindowStatuses = (
    windows: TimeWindow[],
    activeWindow: ApiTimeWindow | null,
    nextWindow: ApiTimeWindow | null,
  ) => {
    const now = new Date();

    // Find active and next window IDs
    let activeWindowId = null;
    let nextActiveWindowId = null;
    let remainingTime = "";

    if (activeWindow) {
      const activeWindowObj = windows.find((w) => {
        const [startHour, startMin] = activeWindow.start.split(":").map(Number);
        const [endHour, endMin] = activeWindow.end.split(":").map(Number);
        const [windowStartTime, windowEndTime] = w.timeRange.split(" - ");
        const windowStartDate = parseAMPMTime(windowStartTime);
        const windowEndDate = parseAMPMTime(windowEndTime);

        return (
          startHour === windowStartDate.getHours() &&
          endHour === windowEndDate.getHours()
        );
      });

      if (activeWindowObj) {
        activeWindowId = activeWindowObj.id;
        const endTime = parseTimeRange(activeWindow.end);
        remainingTime = calculateRemainingTime(endTime);
      }
    }

    if (nextWindow) {
      const nextWindowObj = windows.find((w) => {
        const [startHour, startMin] = nextWindow.start.split(":").map(Number);
        const [endHour, endMin] = nextWindow.end.split(":").map(Number);
        const [windowStartTime, windowEndTime] = w.timeRange.split(" - ");
        const windowStartDate = parseAMPMTime(windowStartTime);
        const windowEndDate = parseAMPMTime(windowEndTime);

        return (
          startHour === windowStartDate.getHours() &&
          endHour === windowEndDate.getHours()
        );
      });

      if (nextWindowObj) {
        nextActiveWindowId = nextWindowObj.id;
      }
    }

    setTimeWindowStatus({
      activeWindowId,
      nextActiveWindowId,
      remainingTime,
    });

    // Update window status flags
    return windows.map((window) => {
      const isActive = window.id === activeWindowId;
      const isNext = window.id === nextActiveWindowId;

      // Determine if window is in the past
      const [startTimeStr, endTimeStr] = window.timeRange.split(" - ");

      // Check if this is a next-day window by looking for date in parentheses
      const isNextDayWindow = endTimeStr.includes("(");

      let endDate;
      if (isNextDayWindow) {
        // For next-day windows, create end date for tomorrow
        const timeOnly = endTimeStr.split(" (")[0]; // Extract time before parentheses
        endDate = parseAMPMTime(timeOnly);
        endDate.setDate(endDate.getDate() + 1); // Set to next day
      } else {
        // For same-day windows, use current date
        endDate = parseAMPMTime(endTimeStr);
      }

      const isPast = now > endDate && !isActive && !isNext;

      return {
        ...window,
        isActive,
        isNext,
        isPast,
        remainingTime: isActive ? remainingTime : undefined,
      };
    });
  };

  // Helper function to extract daily schedule from getUserDetail response
  const extractDailySchedule = (response: any) => {
    if (response && response.data) {
      return {
        windows: response.data.windows || [],
        active: response.data.active || null,
        next: response.data.next || null,
      };
    }

    // Fallback to empty data if response is invalid
    return {
      windows: [],
      active: null,
      next: null,
    };
  };

  // Type definition for API time window
  interface ApiTimeWindow {
    start: string;
    end: string;
  }

  // Helper function to format date for display (e.g., "02nd July, 2025")
  const formatDateForDisplay = (date: Date): string => {
    const day = date.getDate();
    const suffix =
      day === 1 || day === 21 || day === 31
        ? "st"
        : day === 2 || day === 22
          ? "nd"
          : day === 3 || day === 23
            ? "rd"
            : "th";

    return date
      .toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
      .replace(/\d+/, `${day}${suffix}`);
  };

  // Load medication data based on selected date
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);

      try {
        // Check if we're viewing today's date
        const today = new Date();
        const isSameDate =
          selectedDate.getDate() === today.getDate() &&
          selectedDate.getMonth() === today.getMonth() &&
          selectedDate.getFullYear() === today.getFullYear();

        // Format the selected date for API call
        const dateForAPI = isSameDate
          ? undefined
          : formatDateForAPI(selectedDate);

        // Fetch data from API (with date parameter for non-today dates)
        const response = await getUserDetail(dateForAPI);

        // Check if response indicates no data found for the requested date
        const isNoDataFound =
          response &&
          response.remote === "success" &&
          (response.data === "No data found for the requested date." ||
            (typeof response.data === "string" &&
              response.data.includes("No data found")));

        if (isNoDataFound) {
          // Set empty windows for no data found case
          setTimeWindows([]);
        } else if (
          response &&
          response.data &&
          response.data.windows &&
          response.data.windows.length > 0
        ) {
          // Convert API time windows to our format
          const formattedWindows = response.data.windows.map(
            (window: any, index: number) => {
              // Parse start and end times
              const [startHours] = window.start.split(":").map(Number);
              const [endHours] = window.end.split(":").map(Number);

              // Check if end time is in the next day (end hour < start hour or end hour is in early morning)
              const isNextDay =
                endHours < startHours ||
                (endHours >= 0 && endHours < 6 && startHours > 18);

              // Calculate dates for display
              const currentDate = new Date(selectedDate);
              const nextDate = new Date(selectedDate);
              nextDate.setDate(nextDate.getDate() + 1);

              // Convert 24-hour format to 12-hour AM/PM format for display
              const startTime = formatTime(window.start);
              const endTime = formatTime(window.end, isNextDay, nextDate);
              const timeRange = `${startTime} - ${endTime}`;

              // Convert meds from API format to our format - only include medications where show is true
              const medications = window.meds
                ? window.meds
                    .filter((med: any) => med.show === true) // Only show medications where show field is true
                    .map((med: any, medIndex: number) => ({
                      id: `med-${index}-${medIndex}`,
                      name: med.name,
                      dosage: med.dosage || "1 tablet", // Use dosage field from backend or default
                      taken: med.isTaken || false,
                      schedule: med.schedule,
                      notify: med.notify,
                    }))
                : [];

              return {
                id: `window-${index + 1}`,
                name: window.name,
                planet: window.planet || "", // Add planet field from API
                timeRange,
                medications,
                windowStartTime: window.start, // Add this for API calls
              };
            },
          );

          if (isSameDate) {
            // For today, extract active and next windows and update statuses
            const scheduleResponse = extractDailySchedule(response);
            const updatedWindows = updateTimeWindowStatuses(
              formattedWindows,
              scheduleResponse?.active || null,
              scheduleResponse?.next || null,
            );
            setTimeWindows(updatedWindows);
          } else {
            // For non-today dates, don't show active/next/past status
            const windowsWithoutStatus = formattedWindows.map((window) => ({
              ...window,
              isActive: false,
              isNext: false,
              isPast: false,
            }));
            setTimeWindows(windowsWithoutStatus);
          }

          // Update city from response
          if (response.data.city) {
            setCity(response.data.city);
            localStorage.setItem("city", response.data.city);
          }
        } else {
          // No data from API, set empty windows
          setTimeWindows([]);
        }
      } catch (error) {
        console.error("Error fetching medication data:", error);
        // Set empty windows on error
        setTimeWindows([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [selectedDate]);

  // Check if selected date is today
  const isToday = () => {
    const today = new Date();
    return (
      selectedDate.getDate() === today.getDate() &&
      selectedDate.getMonth() === today.getMonth() &&
      selectedDate.getFullYear() === today.getFullYear()
    );
  };

  return (
    <div className="min-h-screen bg-muted/40">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border shadow-sm">
        <div className="container flex items-center justify-between h-16 px-4 mx-auto">
          {/* Desktop View */}
          <div className="hidden md:flex items-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/landing")}
              className="text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:border-emerald-300 dark:hover:border-emerald-700"
            >
              Today's Thought
            </Button>
          </div>

          {/* Mobile Breadcrumb Menu */}
          <div className="md:hidden flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="text-emerald-700 dark:text-emerald-400">
                  <Menu className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem onClick={() => navigate("/landing")}>
                  <Calendar className="mr-2 h-4 w-4" />
                  <span>Today's Thought</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/profile")}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    // Clear all local storage data
                    localStorage.clear();
                    // Redirect to login page
                    window.location.href = "/";
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* App Title - Centered */}
          <div className="flex items-center space-x-2 absolute left-1/2 transform -translate-x-1/2">
            <Calendar className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            <h1 className="text-xl font-semibold text-emerald-700 dark:text-emerald-400">
              MedRemind
            </h1>
          </div>

          {/* Desktop Profile Menu */}
          <div className="hidden md:flex items-center gap-2">
            <ModeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="w-8 h-8 border border-emerald-200 dark:border-emerald-800 cursor-pointer">
                  <AvatarImage
                    src="https://api.dicebear.com/7.x/avataaars/svg?seed=user123"
                    alt="User"
                  />
                  <AvatarFallback className="bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400">
                    US
                  </AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/profile")}>
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    // Clear all local storage data
                    localStorage.clear();
                    // Redirect to login page
                    window.location.href = "/";
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Mobile Theme Toggle */}
          <div className="md:hidden flex items-center">
            <ModeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container px-4 py-6 mx-auto mb-20">
        <div className="flex items-center justify-center md:justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={goToPreviousDay}
              className="text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <h2 className="text-2xl font-bold text-foreground">
              {formattedDate}
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={goToNextDay}
              disabled={isNextDayDisabled()}
              className={`text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 ${
                isNextDayDisabled() ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
            {!isToday() && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedDate(new Date())}
                className="ml-4 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:border-emerald-300 dark:hover:border-emerald-700"
              >
                Present Day
              </Button>
            )}
          </div>
        </div>

        <Card className="mb-6 border-emerald-100 dark:border-emerald-900">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-foreground">
                  {isToday()
                    ? "Today's Progress"
                    : "Progress for Selected Date"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {timeWindows.reduce(
                    (count, window) =>
                      count +
                      window.medications.filter((med) => med.taken).length,
                    0,
                  )}{" "}
                  of{" "}
                  {timeWindows.reduce(
                    (count, window) => count + window.medications.length,
                    0,
                  )}{" "}
                  medications taken
                </p>
              </div>
              <div className="w-24 h-24 rounded-full flex items-center justify-center border-8 border-emerald-100 dark:border-emerald-900">
                <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                  {timeWindows.length > 0
                    ? Math.round(
                        (timeWindows.reduce(
                          (count, window) =>
                            count +
                            window.medications.filter((med) => med.taken)
                              .length,
                          0,
                        ) /
                          timeWindows.reduce(
                            (count, window) =>
                              count + window.medications.length,
                            0,
                          )) *
                          100,
                      )
                    : 0}
                  %
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <h3 className="mb-4 text-xl font-semibold text-foreground">
          Medication Time Windows
        </h3>

        {isLoading ? (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
          </div>
        ) : timeWindows.length === 0 ? (
          <Card className="border-emerald-100 dark:border-emerald-900">
            <CardContent className="p-8 text-center">
              <div className="flex flex-col items-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center">
                  <Calendar className="w-8 h-8 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-medium text-foreground mb-2">
                    No reminders set for the requested date
                  </h3>
                  <p className="text-muted-foreground">
                    {formatDateForDisplay(selectedDate)}
                  </p>
                </div>
                {isToday() && (
                  <Button
                    onClick={() => setAddMedicationOpen(true)}
                    className="bg-emerald-600 text-white hover:bg-emerald-700 mt-4"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Your First Reminder
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {timeWindows.map((window: any) => (
              <div key={window.id} className="relative">
                {window.isActive && (
                  <div className="absolute -top-3 right-0 bg-emerald-500 text-white text-xs px-3 py-1 rounded-full">
                    Active •{" "}
                    {window.remainingTime || timeWindowStatus.remainingTime}
                  </div>
                )}
                {window.isNext && (
                  <div className="absolute -top-3 right-0 bg-blue-500 text-white text-xs px-3 py-1 rounded-full">
                    Next Up
                  </div>
                )}
                {window.isPast && (
                  <div className="absolute -top-3 left-0 bg-gray-400 text-white text-xs px-3 py-1 rounded-full">
                    Past
                  </div>
                )}
                <MedicationTimeWindow
                  key={window.id}
                  id={window.id}
                  name={window.name}
                  planet={window.planet}
                  timeRange={window.timeRange}
                  medications={window.medications}
                  onMedicationTaken={handleMedicationTaken}
                  windowStartTime={window.windowStartTime}
                  onMedicationStatusUpdate={handleMedicationStatusUpdate}
                  isActive={window.isActive}
                  isNext={window.isNext}
                  isPast={window.isPast}
                  remainingTime={window.remainingTime}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-10 bg-card border-t border-border shadow-lg">
        <div className="container flex items-center justify-around h-16 px-4 mx-auto">
          <Button
            variant="ghost"
            className="flex flex-col items-center justify-center h-full text-emerald-700 dark:text-emerald-400"
          >
            <Calendar className="w-5 h-5 mb-1" />
            <span className="text-xs">Today</span>
          </Button>

          <Dialog open={addMedicationOpen} onOpenChange={setAddMedicationOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="flex flex-col items-center justify-center h-full text-emerald-700 dark:text-emerald-400"
              >
                <Plus className="w-5 h-5 mb-1" />
                <span className="text-xs">Add</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <AddMedicationForm onClose={() => setAddMedicationOpen(false)} />
            </DialogContent>
          </Dialog>

          <Dialog open={notificationsOpen} onOpenChange={setNotificationsOpen}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                className="flex flex-col items-center justify-center h-full text-emerald-700 dark:text-emerald-400"
              >
                <Bell className="w-5 h-5 mb-1" />
                <span className="text-xs">Reminders</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[90vw] max-h-[90vh] overflow-auto p-0">
              <NotificationDashboard
                onClose={() => setNotificationsOpen(false)}
                selectedDate={selectedDate}
              />
            </DialogContent>
          </Dialog>

          <Button
            variant="ghost"
            className="flex flex-col items-center justify-center h-full text-emerald-700 dark:text-emerald-400"
          >
            <Settings className="w-5 h-5 mb-1" />
            <span className="text-xs">Settings</span>
          </Button>
        </div>
      </nav>
    </div>
  );
};

export default Home;

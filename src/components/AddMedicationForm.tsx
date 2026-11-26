import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import {
  Clock,
  Plus,
  Pill,
  Bell,
  ChevronLeft,
  ChevronRight,
  Check,
  Calendar as CalendarIcon,
  AlertCircle,
} from "lucide-react";
import {
  dailySchedule,
  addMedNotification,
  getUserDetail,
} from "@/api/service";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";

const formSchema = z.object({
  name: z.string().min(2, { message: "Medication name is required" }),
  dosage: z.string().min(1, { message: "Dosage is required" }),
  frequency: z.string().min(1, { message: "Frequency is required" }),
  timeWindow: z.string().optional(),
  timeWindows: z.array(z.string()).optional(),
  weekDay: z.string().optional(),
  monthDate: z.number().optional(),
  selectedDate: z.date().optional(),
  notifications: z.boolean().default(true),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface TimeWindow {
  name: string;
  start: string;
  end: string;
}

interface AddMedicationFormProps {
  onSubmit?: (data: FormValues) => void;
  onCancel?: () => void;
  onClose?: () => void;
  initialData?: Partial<FormValues>;
}

const AddMedicationForm = ({
  onSubmit,
  onCancel,
  onClose,
  initialData = {
    name: "",
    dosage: "",
    frequency: "daily",
    timeWindow: "morning",
    timeWindows: [],
    weekDay: "",
    monthDate: 1,
    selectedDate: undefined,
    notifications: true,
    notes: "",
  },
}: AddMedicationFormProps) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<FormValues>>(initialData);
  const [showNameError, setShowNameError] = useState(false);
  const [apiTimeWindows, setApiTimeWindows] = useState<TimeWindow[]>([]);
  const [isLoadingTimeWindows, setIsLoadingTimeWindows] = useState(false);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData,
  });

  // Helper function to format time from 24-hour to 12-hour AM/PM format
  const formatTime = (time24: string): string => {
    const [hours, minutes] = time24.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const hours12 = hours % 12 || 12;
    return `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;
  };

  // Group time windows by name and format them
  const getGroupedTimeWindows = () => {
    const grouped: { [key: string]: TimeWindow[] } = {};

    apiTimeWindows.forEach((window) => {
      const key = window.name.toLowerCase();
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(window);
    });

    return grouped;
  };

  // Get formatted time windows for display
  const getFormattedTimeWindows = () => {
    const grouped = getGroupedTimeWindows();
    const formatted: Array<{ id: string; label: string; value: string }> = [];

    Object.entries(grouped).forEach(([periodName, windows]) => {
      windows.forEach((window, index) => {
        const startTime = formatTime(window.start);
        const endTime = formatTime(window.end);
        const label = `${window.name} (${startTime} - ${endTime})`;
        const value = `${window.name.toLowerCase()}-${index}`;

        formatted.push({
          id: value,
          label,
          value: JSON.stringify({
            name: window.name,
            start: window.start,
            end: window.end,
          }),
        });
      });
    });

    return formatted;
  };

  // Fallback time windows if API fails
  const fallbackTimeWindows = [
    {
      id: "morning",
      label: "Morning (6:00 AM - 10:30 AM)",
      value: JSON.stringify({ name: "Morning", start: "06:00", end: "10:30" }),
    },
    {
      id: "afternoon",
      label: "Afternoon (12:00 PM - 4:00 PM)",
      value: JSON.stringify({
        name: "Afternoon",
        start: "12:00",
        end: "16:00",
      }),
    },
    {
      id: "evening",
      label: "Evening (5:00 PM - 7:00 PM)",
      value: JSON.stringify({ name: "Evening", start: "17:00", end: "19:00" }),
    },
    {
      id: "night",
      label: "Night (8:00 PM - 11:00 PM)",
      value: JSON.stringify({ name: "Night", start: "20:00", end: "23:00" }),
    },
  ];

  const timeWindows =
    apiTimeWindows.length > 0 ? getFormattedTimeWindows() : fallbackTimeWindows;

  const weekDays = [
    { id: "monday", label: "Monday" },
    { id: "tuesday", label: "Tuesday" },
    { id: "wednesday", label: "Wednesday" },
    { id: "thursday", label: "Thursday" },
    { id: "friday", label: "Friday" },
    { id: "saturday", label: "Saturday" },
    { id: "sunday", label: "Sunday" },
  ];

  const monthDates = Array.from({ length: 31 }, (_, i) => i + 1);

  const frequencies = [
    { id: "daily", label: "Daily" },
    { id: "twice-daily", label: "Twice Daily" },
    { id: "weekly", label: "Weekly" },
    { id: "monthly", label: "Monthly" },
    { id: "as-needed", label: "As Needed" },
  ];

  const nextStep = (e?: React.MouseEvent) => {
    // Prevent any default behavior that might close the dialog
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    console.log("nextStep called, current step:", step);

    if (step === 1) {
      // Validate medication name before proceeding
      const name = watch("name");
      if (!name || name.trim().length < 2) {
        setShowNameError(true);
        return; // Don't proceed if name is invalid
      }
      setShowNameError(false);
    }

    // Add validation for step 2 (schedule)
    if (step === 2) {
      const frequency = watch("frequency");
      if (!frequency) {
        console.log("No frequency selected");
        return;
      }

      // Check if time window is selected based on frequency
      if (frequency === "twice-daily") {
        const timeWindows = watch("timeWindows") || [];
        if (timeWindows.length !== 2) {
          console.log("Need exactly 2 time windows for twice-daily");
          return;
        }
      } else if (
        ["daily", "weekly", "monthly", "as-needed"].includes(frequency)
      ) {
        const timeWindow = watch("timeWindow");
        if (!timeWindow) {
          console.log("No time window selected");
          return;
        }
      }

      // Additional validations for specific frequencies
      if (frequency === "weekly" && !watch("weekDay")) {
        console.log("No week day selected");
        return;
      }
      if (frequency === "monthly" && !watch("monthDate")) {
        console.log("No month date selected");
        return;
      }
      if (frequency === "as-needed" && !watch("selectedDate")) {
        console.log("No date selected for as-needed");
        return;
      }
    }

    // No validation needed for step 3 (notifications) - just proceed
    if (step === 3) {
      console.log("Proceeding from notifications step to review");
    }

    const newStep = step + 1;
    console.log("Moving to step:", newStep);
    setStep(newStep);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const handleFormSubmit = async (data: FormValues) => {
    try {
      console.log("Form submitted with data:", data);

      // Construct the payload for the API
      const payload = constructApiPayload(data);
      console.log("API Payload:", payload);

      // Call the addMedNotification API
      const response = await addMedNotification(payload);
      console.log("API Response:", response);

      // Upon successful response, reload the home page using getUserDetail API
      await getUserDetail();
      console.log("Home page data reloaded successfully");

      if (onSubmit) {
        onSubmit(data);
      } else {
        // If no onSubmit handler, just close the form
        console.log("Medication saved successfully, closing form");
        if (onClose) {
          onClose();
        }
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      // You might want to show an error message to the user here
    }
  };

  // Helper function to construct API payload
  const constructApiPayload = (data: FormValues) => {
    const timeArray: string[] = [];

    // Extract time values based on frequency
    if (data.frequency === "twice-daily" && data.timeWindows) {
      // For twice-daily, extract start times from both selected time windows
      data.timeWindows.forEach((timeWindowValue) => {
        try {
          const parsed = JSON.parse(timeWindowValue);
          timeArray.push(parsed.start);
        } catch (error) {
          console.error("Error parsing time window:", error);
        }
      });
    } else if (data.timeWindow) {
      // For other frequencies, extract start time from single time window
      try {
        const parsed = JSON.parse(data.timeWindow);
        timeArray.push(parsed.start);
      } catch (error) {
        console.error("Error parsing time window:", error);
      }
    }

    // Construct schedule field as JSON object based on frequency
    let schedule: any = {};

    switch (data.frequency) {
      case "daily":
        schedule = { daily: "once" };
        break;
      case "twice-daily":
        schedule = { daily: "twice" };
        break;
      case "weekly":
        if (data.weekDay) {
          // Capitalize the first letter of the weekday
          const capitalizedWeekDay =
            data.weekDay.charAt(0).toUpperCase() + data.weekDay.slice(1);
          schedule = { weekly: capitalizedWeekDay };
        } else {
          schedule = { weekly: "Monday" }; // Default fallback
        }
        break;
      case "monthly":
        if (data.monthDate) {
          // Format month date as two-digit string
          const formattedDate = data.monthDate.toString().padStart(2, "0");
          schedule = { monthly: formattedDate };
        } else {
          schedule = { monthly: "01" }; // Default fallback
        }
        break;
      case "as-needed":
        if (data.selectedDate) {
          // Format date as YYYY-MM-DD
          const year = data.selectedDate.getFullYear();
          const month = (data.selectedDate.getMonth() + 1)
            .toString()
            .padStart(2, "0");
          const day = data.selectedDate.getDate().toString().padStart(2, "0");
          const formattedDate = `${year}-${month}-${day}`;
          schedule = { "as-needed": formattedDate };
        } else {
          // Default to today's date if no date selected
          const today = new Date();
          const year = today.getFullYear();
          const month = (today.getMonth() + 1).toString().padStart(2, "0");
          const day = today.getDate().toString().padStart(2, "0");
          const formattedDate = `${year}-${month}-${day}`;
          schedule = { "as-needed": formattedDate };
        }
        break;
      default:
        schedule = { daily: "once" }; // Default fallback
    }

    // Determine show field based on frequency - set to true for daily and twice-daily schedules
    const showField =
      data.frequency === "daily" || data.frequency === "twice-daily";

    return {
      meds: {
        time: timeArray,
        name: data.name || "",
        dosage: data.dosage || "",
        schedule: schedule,
        isTaken: false,
        notify: data.notifications !== undefined ? data.notifications : true,
        show: showField,
      },
    };
  };

  // Prevent form submission when pressing Enter
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && step < 4) {
      e.preventDefault();
      nextStep();
    }
  };

  const updateFormData = (field: keyof FormValues, value: any) => {
    try {
      setValue(field, value);
      setFormData({ ...formData, [field]: value });
    } catch (error) {
      console.error("Error updating form data:", error);
    }
  };

  // Fetch time windows from API
  useEffect(() => {
    const fetchTimeWindows = async () => {
      setIsLoadingTimeWindows(true);
      try {
        const city = localStorage.getItem("city") || "";
        const response = await dailySchedule(city);

        if (response && response.windows && response.windows.length > 0) {
          // Map the API response to our TimeWindow interface
          const mappedWindows: TimeWindow[] = response.windows.map(
            (window: any) => {
              // Generate a name based on the time of day if not provided
              let name = window.name;
              if (!name) {
                const hour24 = parseInt(window.start.split(":")[0]);
                if (hour24 >= 5 && hour24 < 12) name = "Morning";
                else if (hour24 >= 12 && hour24 < 17) name = "Afternoon";
                else if (hour24 >= 17 && hour24 < 21) name = "Evening";
                else name = "Night";
              }
              return {
                name,
                start: window.start,
                end: window.end,
              };
            },
          );
          setApiTimeWindows(mappedWindows);
        }
      } catch (error) {
        console.error("Error fetching time windows:", error);
        // Keep apiTimeWindows empty to use fallback
      } finally {
        setIsLoadingTimeWindows(false);
      }
    };

    fetchTimeWindows();
  }, []);

  // Add error boundary wrapper
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Error boundary effect
  useEffect(() => {
    const handleError = (error: ErrorEvent) => {
      console.error("AddMedicationForm Error:", error);
      setHasError(true);
      setErrorMessage(error.message || "An unexpected error occurred");
    };

    window.addEventListener("error", handleError);
    return () => window.removeEventListener("error", handleError);
  }, []);

  if (hasError) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <Card className="w-full max-w-4xl mx-auto bg-card shadow-lg rounded-lg">
          <CardHeader className="bg-red-50 dark:bg-red-950/40 border-b border-red-100 dark:border-red-900">
            <CardTitle className="text-xl text-red-800 dark:text-red-300 flex items-center">
              <AlertCircle className="mr-2 h-5 w-5" />
              Error Loading Form
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <p className="text-red-600 dark:text-red-400 mb-4">{errorMessage}</p>
            <Button
              onClick={() => {
                setHasError(false);
                setErrorMessage("");
              }}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-h-[90vh] overflow-y-auto">
      <Card className="w-full max-w-4xl mx-auto bg-card shadow-lg rounded-lg">
        <CardHeader className="bg-green-50 dark:bg-green-950/40 border-b border-green-100 dark:border-green-900 sticky top-0 z-10">
          <CardTitle className="text-xl text-green-800 dark:text-green-300 flex items-center">
            <Pill className="mr-2 h-5 w-5" />
            {step === 1 && "Add Medication - Basic Information"}
            {step === 2 && "Add Medication - Schedule"}
            {step === 3 && "Add Medication - Notifications"}
            {step === 4 && "Add Medication - Review"}
          </CardTitle>
        </CardHeader>

        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          onKeyDown={handleKeyDown}
        >
          <CardContent className="p-6 max-h-[60vh] overflow-y-auto">
            {step === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-green-800 dark:text-green-300">
                    Medication Name
                  </Label>
                  <Input
                    id="name"
                    placeholder="Enter medication name"
                    {...register("name")}
                    className="border-green-200 dark:border-green-800 focus:border-green-500"
                    onChange={(e) => {
                      register("name").onChange(e);
                      if (showNameError && e.target.value.trim().length >= 2) {
                        setShowNameError(false);
                      }
                    }}
                  />
                  {errors.name && (
                    <p className="text-red-500 dark:text-red-400 text-sm mt-1">
                      {errors.name.message}
                    </p>
                  )}
                  {showNameError && (
                    <Alert className="border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40">
                      <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
                      <AlertDescription className="text-red-700 dark:text-red-400">
                        Please enter a medication name (at least 2 characters)
                        before proceeding to the next step.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dosage" className="text-green-800 dark:text-green-300">
                    Dosage
                  </Label>
                  <Select
                    onValueChange={(value) => updateFormData("dosage", value)}
                    defaultValue={formData.dosage}
                  >
                    <SelectTrigger className="border-green-200 dark:border-green-800 focus:border-green-500 w-full">
                      <SelectValue placeholder="Select dosage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1 tab">1 tab</SelectItem>
                      <SelectItem value="2 tab">2 tab</SelectItem>
                      <SelectItem value="3 tab">3 tab</SelectItem>
                      <SelectItem value="4 tab">4 tab</SelectItem>
                      <SelectItem value="5 tab">5 tab</SelectItem>
                      <SelectItem value="5 ml">5 ml</SelectItem>
                      <SelectItem value="10 ml">10 ml</SelectItem>
                      <SelectItem value="15 ml">15 ml</SelectItem>
                      <SelectItem value="20 ml">20 ml</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.dosage && (
                    <p className="text-red-500 dark:text-red-400 text-sm mt-1">
                      {errors.dosage.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-green-800 dark:text-green-300">
                    Notes (Optional)
                  </Label>
                  <Input
                    id="notes"
                    placeholder="Any special instructions"
                    {...register("notes")}
                    className="border-green-200 dark:border-green-800 focus:border-green-500"
                  />
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-3">
                  <Label className="text-green-800 dark:text-green-300 block mb-2">Frequency</Label>
                  <Select
                    onValueChange={(value) =>
                      updateFormData("frequency", value)
                    }
                    defaultValue={formData.frequency}
                  >
                    <SelectTrigger className="border-green-200 dark:border-green-800 focus:border-green-500 w-full">
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      {frequencies.map((freq) => (
                        <SelectItem key={freq.id} value={freq.id}>
                          {freq.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.frequency && (
                    <p className="text-red-500 dark:text-red-400 text-sm mt-1">
                      {errors.frequency.message}
                    </p>
                  )}
                </div>

                {/* Time Window Selection based on frequency */}
                {watch("frequency") === "daily" && (
                  <div className="space-y-3">
                    <Label className="text-green-800 dark:text-green-300 block mb-2">
                      Time Window
                      {isLoadingTimeWindows && (
                        <span className="text-sm text-muted-foreground ml-2">
                          (Loading...)
                        </span>
                      )}
                    </Label>
                    <RadioGroup
                      defaultValue={formData.timeWindow}
                      onValueChange={(value) =>
                        updateFormData("timeWindow", value)
                      }
                      className="grid grid-cols-1 gap-3 max-h-48 overflow-y-auto"
                    >
                      {timeWindows.map((window) => (
                        <div
                          key={window.id}
                          className="flex items-center space-x-2 border border-green-100 dark:border-green-900 rounded-md p-3 hover:bg-green-50 dark:hover:bg-green-950/40 transition-colors"
                        >
                          <RadioGroupItem
                            value={window.value}
                            id={window.id}
                            className="text-green-600 dark:text-green-400"
                          />
                          <Label
                            htmlFor={window.id}
                            className="flex-1 cursor-pointer"
                          >
                            <div className="font-medium">{window.label}</div>
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                )}

                {watch("frequency") === "twice-daily" && (
                  <div className="space-y-3">
                    <Label className="text-green-800 dark:text-green-300 block mb-2">
                      Select Two Time Windows
                      {isLoadingTimeWindows && (
                        <span className="text-sm text-muted-foreground ml-2">
                          (Loading...)
                        </span>
                      )}
                    </Label>
                    <div className="grid grid-cols-1 gap-3 max-h-48 overflow-y-auto">
                      {timeWindows.map((window) => (
                        <div
                          key={window.id}
                          className="flex items-center space-x-2 border border-green-100 dark:border-green-900 rounded-md p-3 hover:bg-green-50 dark:hover:bg-green-950/40 transition-colors"
                        >
                          <Checkbox
                            id={`twice-${window.id}`}
                            checked={(watch("timeWindows") || []).includes(
                              window.value,
                            )}
                            onCheckedChange={(checked) => {
                              const currentWindows = watch("timeWindows") || [];
                              if (checked && currentWindows.length < 2) {
                                updateFormData("timeWindows", [
                                  ...currentWindows,
                                  window.value,
                                ]);
                              } else if (!checked) {
                                updateFormData(
                                  "timeWindows",
                                  currentWindows.filter(
                                    (w) => w !== window.value,
                                  ),
                                );
                              }
                            }}
                          />
                          <Label
                            htmlFor={`twice-${window.id}`}
                            className="flex-1 cursor-pointer"
                          >
                            <div className="font-medium">{window.label}</div>
                          </Label>
                        </div>
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Select exactly 2 time windows
                    </p>
                  </div>
                )}

                {watch("frequency") === "weekly" && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-green-800 dark:text-green-300 block mb-2">
                        Select Day of Week
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          updateFormData("weekDay", value)
                        }
                        defaultValue={formData.weekDay}
                      >
                        <SelectTrigger className="border-green-200 dark:border-green-800 focus:border-green-500 w-full">
                          <SelectValue placeholder="Select day" />
                        </SelectTrigger>
                        <SelectContent>
                          {weekDays.map((day) => (
                            <SelectItem key={day.id} value={day.id}>
                              {day.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-green-800 dark:text-green-300 block mb-2">
                        Time Window
                        {isLoadingTimeWindows && (
                          <span className="text-sm text-muted-foreground ml-2">
                            (Loading...)
                          </span>
                        )}
                      </Label>
                      <RadioGroup
                        defaultValue={formData.timeWindow}
                        onValueChange={(value) =>
                          updateFormData("timeWindow", value)
                        }
                        className="grid grid-cols-1 gap-3 max-h-48 overflow-y-auto"
                      >
                        {timeWindows.map((window) => (
                          <div
                            key={window.id}
                            className="flex items-center space-x-2 border border-green-100 dark:border-green-900 rounded-md p-3 hover:bg-green-50 dark:hover:bg-green-950/40 transition-colors"
                          >
                            <RadioGroupItem
                              value={window.value}
                              id={`weekly-${window.id}`}
                              className="text-green-600 dark:text-green-400"
                            />
                            <Label
                              htmlFor={`weekly-${window.id}`}
                              className="flex-1 cursor-pointer"
                            >
                              <div className="font-medium">{window.label}</div>
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  </div>
                )}

                {watch("frequency") === "monthly" && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-green-800 dark:text-green-300 block mb-2">
                        Select Date of Month
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          updateFormData("monthDate", parseInt(value))
                        }
                        defaultValue={formData.monthDate?.toString()}
                      >
                        <SelectTrigger className="border-green-200 dark:border-green-800 focus:border-green-500 w-full">
                          <SelectValue placeholder="Select date" />
                        </SelectTrigger>
                        <SelectContent>
                          {monthDates.map((date) => (
                            <SelectItem key={date} value={date.toString()}>
                              {date}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-green-800 dark:text-green-300 block mb-2">
                        Time Window
                        {isLoadingTimeWindows && (
                          <span className="text-sm text-muted-foreground ml-2">
                            (Loading...)
                          </span>
                        )}
                      </Label>
                      <RadioGroup
                        defaultValue={formData.timeWindow}
                        onValueChange={(value) =>
                          updateFormData("timeWindow", value)
                        }
                        className="grid grid-cols-1 gap-3 max-h-48 overflow-y-auto"
                      >
                        {timeWindows.map((window) => (
                          <div
                            key={window.id}
                            className="flex items-center space-x-2 border border-green-100 dark:border-green-900 rounded-md p-3 hover:bg-green-50 dark:hover:bg-green-950/40 transition-colors"
                          >
                            <RadioGroupItem
                              value={window.value}
                              id={`monthly-${window.id}`}
                              className="text-green-600 dark:text-green-400"
                            />
                            <Label
                              htmlFor={`monthly-${window.id}`}
                              className="flex-1 cursor-pointer"
                            >
                              <div className="font-medium">{window.label}</div>
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  </div>
                )}

                {watch("frequency") === "as-needed" && (
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <Label className="text-green-800 dark:text-green-300 block mb-2">
                        Select Date
                      </Label>
                      <Dialog
                        open={datePickerOpen}
                        onOpenChange={setDatePickerOpen}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-full justify-start text-left font-normal border-green-200 dark:border-green-800 focus:border-green-500"
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {watch("selectedDate")
                              ? watch("selectedDate")?.toDateString()
                              : "Pick a date"}
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="w-auto p-0">
                          <DialogHeader className="p-4 pb-0">
                            <DialogTitle>Select Date</DialogTitle>
                          </DialogHeader>
                          <Calendar
                            mode="single"
                            selected={watch("selectedDate")}
                            onSelect={(date) => {
                              updateFormData("selectedDate", date);
                              // Auto-close the dialog when a date is selected
                              if (date) {
                                setDatePickerOpen(false);
                              }
                            }}
                            disabled={(date) => date < new Date()}
                            initialFocus
                          />
                        </DialogContent>
                      </Dialog>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-green-800 dark:text-green-300 block mb-2">
                        Time Window
                        {isLoadingTimeWindows && (
                          <span className="text-sm text-muted-foreground ml-2">
                            (Loading...)
                          </span>
                        )}
                      </Label>
                      <RadioGroup
                        defaultValue={formData.timeWindow}
                        onValueChange={(value) =>
                          updateFormData("timeWindow", value)
                        }
                        className="grid grid-cols-1 gap-3 max-h-48 overflow-y-auto"
                      >
                        {timeWindows.map((window) => (
                          <div
                            key={window.id}
                            className="flex items-center space-x-2 border border-green-100 dark:border-green-900 rounded-md p-3 hover:bg-green-50 dark:hover:bg-green-950/40 transition-colors"
                          >
                            <RadioGroupItem
                              value={window.value}
                              id={`as-needed-${window.id}`}
                              className="text-green-600 dark:text-green-400"
                            />
                            <Label
                              htmlFor={`as-needed-${window.id}`}
                              className="flex-1 cursor-pointer"
                            >
                              <div className="font-medium">{window.label}</div>
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-green-800 dark:text-green-300">
                        Enable Notifications
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        Receive reminders for this medication
                      </p>
                    </div>
                    <Switch
                      checked={watch("notifications")}
                      onCheckedChange={(checked) =>
                        updateFormData("notifications", checked)
                      }
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="bg-green-50 dark:bg-green-950/40 p-6 rounded-lg">
                  <h3 className="font-medium text-green-800 dark:text-green-300 flex items-center mb-4">
                    <Bell className="mr-2 h-5 w-5" />
                    Review Your Medication Details
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-800">
                      <span className="font-medium text-foreground/80">
                        Medication Name:
                      </span>
                      <span className="text-foreground">
                        {watch("name") || "Not specified"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-800">
                      <span className="font-medium text-foreground/80">Dosage:</span>
                      <span className="text-foreground">
                        {watch("dosage") || "Not specified"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-800">
                      <span className="font-medium text-foreground/80">
                        Frequency:
                      </span>
                      <span className="text-foreground">
                        {frequencies.find((f) => f.id === watch("frequency"))
                          ?.label || "Not specified"}
                      </span>
                    </div>
                    <div className="flex justify-between items-start py-2 border-b border-green-200 dark:border-green-800">
                      <span className="font-medium text-foreground/80">
                        Time Window:
                      </span>
                      <span className="text-foreground text-right">
                        {watch("frequency") === "twice-daily"
                          ? (watch("timeWindows") || [])
                              .map((tw) => {
                                try {
                                  const parsed = JSON.parse(tw);
                                  const startTime = formatTime(parsed.start);
                                  const endTime = formatTime(parsed.end);
                                  return `${parsed.name} (${startTime} - ${endTime})`;
                                } catch {
                                  return (
                                    timeWindows.find((w) => w.value === tw)
                                      ?.label || tw
                                  );
                                }
                              })
                              .join(", ") || "Not specified"
                          : (() => {
                              const selectedWindow = watch("timeWindow");
                              if (selectedWindow) {
                                try {
                                  const parsed = JSON.parse(selectedWindow);
                                  const startTime = formatTime(parsed.start);
                                  const endTime = formatTime(parsed.end);
                                  return `${parsed.name} (${startTime} - ${endTime})`;
                                } catch {
                                  return (
                                    timeWindows.find(
                                      (w) => w.value === selectedWindow,
                                    )?.label || "Not specified"
                                  );
                                }
                              }
                              return "Not specified";
                            })()}
                      </span>
                    </div>
                    {watch("frequency") === "weekly" && (
                      <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-800">
                        <span className="font-medium text-foreground/80">Day:</span>
                        <span className="text-foreground">
                          {weekDays.find((d) => d.id === watch("weekDay"))
                            ?.label || "Not specified"}
                        </span>
                      </div>
                    )}
                    {watch("frequency") === "monthly" && (
                      <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-800">
                        <span className="font-medium text-foreground/80">Date:</span>
                        <span className="text-foreground">
                          {watch("monthDate") || "Not specified"}
                        </span>
                      </div>
                    )}
                    {watch("frequency") === "as-needed" && (
                      <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-800">
                        <span className="font-medium text-foreground/80">
                          Selected Date:
                        </span>
                        <span className="text-foreground">
                          {watch("selectedDate")?.toDateString() ||
                            "Not specified"}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between items-center py-2 border-b border-green-200 dark:border-green-800">
                      <span className="font-medium text-foreground/80">
                        Notifications:
                      </span>
                      <span className="text-foreground">
                        {watch("notifications") ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                    {watch("notes") && (
                      <div className="flex justify-between items-start py-2">
                        <span className="font-medium text-foreground/80">
                          Notes:
                        </span>
                        <span className="text-foreground text-right max-w-xs">
                          {watch("notes")}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </CardContent>

          <CardFooter className="flex justify-between border-t border-green-100 dark:border-green-900 p-4 bg-green-50 dark:bg-green-950/40 sticky bottom-0 z-10">
            {step > 1 ? (
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                className="border-green-300 dark:border-green-700 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40"
              >
                <ChevronLeft className="mr-1 h-4 w-4" />
                Back
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={onCancel || onClose}
                className="border-green-300 dark:border-green-700 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40"
              >
                Cancel
              </Button>
            )}

            {step < 4 ? (
              <Button
                type="button"
                onClick={(e) => nextStep(e)}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                Next
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Check className="mr-1 h-4 w-4" />
                Save Medication
              </Button>
            )}
          </CardFooter>
        </form>
      </Card>
    </div>
  );
};

export default AddMedicationForm;

import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Clock, Check, Bell, BellOff, Edit3, Trash2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  updateMedStatus,
  deleteMedNotification,
  type ApiTimeWindow,
} from "@/api/service";

interface Medication {
  id: string;
  name: string;
  dosage: string;
  taken: boolean;
  schedule?: object;
  notify?: boolean;
}

interface MedicationTimeWindowProps {
  title?: string;
  timeRange: string;
  medications: Medication[];
  onMedicationToggle?: (id: string) => void;
  id?: string;
  name?: string;
  planet?: string;
  onMedicationTaken?: (
    timeWindowId: string,
    medicationId: string,
    taken: boolean,
  ) => void;
  isActive?: boolean;
  isNext?: boolean;
  isPast?: boolean;
  remainingTime?: string;
  isNewUser?: boolean;
  notificationEnabled?: boolean;
  onToggleNotification?: (id: string, enabled: boolean) => void;
  windowStartTime?: string;
  onMedicationStatusUpdate?: (updatedWindows: ApiTimeWindow[]) => void;
}

const MedicationTimeWindow = ({
  title = "Morning",
  timeRange = "8:00 AM - 10:00 AM",
  medications = [
    {
      id: "1",
      name: "Aspirin",
      dosage: "100mg",
      taken: false,
      schedule: "daily",
      notify: true,
    },
    {
      id: "2",
      name: "Vitamin D",
      dosage: "1000 IU",
      taken: true,
      schedule: "daily",
      notify: true,
    },
    {
      id: "3",
      name: "Omega-3",
      dosage: "500mg",
      taken: false,
      schedule: "daily",
      notify: true,
    },
  ],
  onMedicationToggle = () => {},
  id,
  name,
  planet = "",
  isActive = false,
  isNext = false,
  isPast = false,
  remainingTime = "",
  isNewUser = false,
  notificationEnabled = true,
  onToggleNotification = () => {},
  windowStartTime = "",
  onMedicationStatusUpdate = () => {},
}: MedicationTimeWindowProps) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedMedication, setSelectedMedication] =
    useState<Medication | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  // Calculate progress percentage
  const takenCount = medications.filter((med) => med.taken).length;
  const progressPercentage =
    medications.length > 0
      ? Math.round((takenCount / medications.length) * 100)
      : 0;

  // Function to handle medication status update via API
  const handleMedicationStatusUpdate = async (
    medicationName: string,
    newTakenStatus: boolean,
  ) => {
    if (isUpdating) return; // Prevent multiple simultaneous requests

    setIsUpdating(true);
    try {
      // Call the API to update medication status
      const response = await updateMedStatus({
        time: windowStartTime || "00:00", // Use window start time or fallback
        isTaken: newTakenStatus,
        name: medicationName,
      });

      // If API call is successful and returns updated windows, update the parent component
      if (response && response.data && response.data.windows) {
        onMedicationStatusUpdate(response.data.windows);
      } else {
        // Fallback: update local state if API doesn't return windows
        if (id && onMedicationTaken) {
          const medication = medications.find(
            (med) => med.name === medicationName,
          );
          if (medication) {
            onMedicationTaken(id, medication.id, newTakenStatus);
          }
        } else if (onMedicationToggle) {
          const medication = medications.find(
            (med) => med.name === medicationName,
          );
          if (medication) {
            onMedicationToggle(medication.id);
          }
        }
      }
    } catch (error) {
      console.error("Error updating medication status:", error);
      // Fallback: update local state on error
      if (id && onMedicationTaken) {
        const medication = medications.find(
          (med) => med.name === medicationName,
        );
        if (medication) {
          onMedicationTaken(id, medication.id, newTakenStatus);
        }
      } else if (onMedicationToggle) {
        const medication = medications.find(
          (med) => med.name === medicationName,
        );
        if (medication) {
          onMedicationToggle(medication.id);
        }
      }
    } finally {
      setIsUpdating(false);
    }
  };

  // Function to handle medication deletion
  const handleDeleteMedication = async (medication: Medication) => {
    if (isDeleting) return;

    setIsDeleting(true);
    try {
      // Extract time from windowStartTime (format: "HH:MM")
      const timeString = windowStartTime || "00:00";

      const response = await deleteMedNotification({
        time: timeString,
        name: medication.name,
        schedule: JSON.stringify(medication.schedule),
        notify: medication.notify !== undefined ? medication.notify : true,
        delete: true,
      });

      // If API call is successful and returns updated windows, update the parent component
      if (response && response.data && response.data.windows) {
        onMedicationStatusUpdate(response.data.windows);
      }

      // Close the dialog
      setEditDialogOpen(false);
      setSelectedMedication(null);
    } catch (error) {
      console.error("Error deleting medication:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Function to format schedule for display
  const formatSchedule = (schedule: object | undefined): string => {
    if (!schedule) return "daily";

    // Handle JSON object schedule formats
    if (schedule.daily) {
      return schedule.daily === "once" ? "Daily" : "Twice Daily";
    }
    if (schedule.weekly) {
      return `Weekly (${schedule.weekly})`;
    }
    if (schedule.monthly) {
      return `Monthly (${schedule.monthly})`;
    }
    if (schedule["as-needed"]) {
      return `As needed (${schedule["as-needed"]})`;
    }
    // Fallback for unknown object structure
    return Object.keys(schedule)[0] || "daily";
  };

  // Function to open edit dialog
  const handleEditMedication = (medication: Medication) => {
    setSelectedMedication(medication);
    setEditDialogOpen(true);
  };

  return (
    <Card className="w-full bg-card shadow-sm border-green-100 dark:border-green-900 mb-4">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <CardTitle className="text-lg font-medium text-green-800 dark:text-green-300">
              {name || title}
              {isActive && (
                <span className="ml-2 text-xs font-normal bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">
                  Active • {remainingTime}
                </span>
              )}
              {isNext && (
                <span className="ml-2 text-xs font-normal bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full">
                  Next Up
                </span>
              )}
              {isPast && (
                <span className="ml-2 text-xs font-normal bg-muted text-foreground/80 px-2 py-0.5 rounded-full">
                  Past
                </span>
              )}
            </CardTitle>
            {planet && (
              <p className="text-sm text-green-600 dark:text-green-400 font-medium mt-1">
                {planet}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {isNewUser && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 rounded-full"
                      onClick={() =>
                        id && onToggleNotification(id, !notificationEnabled)
                      }
                    >
                      {notificationEnabled ? (
                        <Bell className="h-4 w-4 text-green-600 dark:text-green-400" />
                      ) : (
                        <BellOff className="h-4 w-4 text-muted-foreground/70" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    {notificationEnabled
                      ? "Disable notifications"
                      : "Enable notifications"}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
            <div className="flex items-center text-sm text-green-600 dark:text-green-400">
              <Clock className="h-4 w-4 mr-1" />
              <span>{timeRange}</span>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {medications.map((medication) => (
            <div
              key={medication.id}
              className="flex items-center justify-between p-2 rounded-md hover:bg-green-50 dark:hover:bg-green-950/40"
            >
              <div className="flex items-center space-x-3">
                <Checkbox
                  id={`medication-${medication.id}`}
                  checked={medication.taken}
                  disabled={isUpdating}
                  onCheckedChange={() => {
                    handleMedicationStatusUpdate(
                      medication.name,
                      !medication.taken,
                    );
                  }}
                  className="border-green-400 dark:border-green-600 data-[state=checked]:bg-green-600 data-[state=checked]:text-white disabled:opacity-50"
                />
                <label
                  htmlFor={`medication-${medication.id}`}
                  className={`text-sm font-medium cursor-pointer ${medication.taken ? "line-through text-muted-foreground/70" : "text-foreground/80"}`}
                >
                  {medication.name}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {medication.dosage}
                  </span>
                </label>
              </div>
              <div className="flex items-center space-x-2">
                {medication.taken && (
                  <span className="text-xs text-green-600 dark:text-green-400 flex items-center">
                    <Check className="h-3 w-3 mr-1" /> Taken
                  </span>
                )}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground/70 hover:text-foreground"
                        onClick={() => handleEditMedication(medication)}
                      >
                        <Edit3 className="h-3 w-3" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Edit medication</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>
          ))}
        </div>

        {medications.length > 0 && (
          <div className="mt-4">
            <div className="flex justify-between items-center mb-1 text-xs text-muted-foreground">
              <span>Progress</span>
              <span>
                {takenCount}/{medications.length} taken
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2 bg-green-100 dark:bg-green-900/40" />
          </div>
        )}

        {progressPercentage === 100 && (
          <div className="mt-3 text-center">
            <Button
              variant="ghost"
              className="text-green-600 dark:text-green-400 text-sm hover:text-green-700 dark:hover:text-green-300 hover:bg-green-50 dark:hover:bg-green-950/40"
            >
              <Check className="h-4 w-4 mr-1" /> All medications taken
            </Button>
          </div>
        )}
      </CardContent>

      {/* Edit Medication Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Medication Details</DialogTitle>
          </DialogHeader>
          {selectedMedication && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground/80">
                    Name
                  </label>
                  <p className="text-sm text-foreground mt-1">
                    {selectedMedication.name}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground/80">
                    Dosage
                  </label>
                  <p className="text-sm text-foreground mt-1">
                    {selectedMedication.dosage}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-foreground/80">
                    Time
                  </label>
                  <p className="text-sm text-foreground mt-1">{timeRange}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground/80">
                    Schedule
                  </label>
                  <p className="text-sm text-foreground mt-1">
                    {formatSchedule(selectedMedication.schedule)}
                  </p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground/80">
                  Notifications
                </label>
                <p className="text-sm text-foreground mt-1">
                  {selectedMedication.notify !== false ? "Enabled" : "Disabled"}
                </p>
              </div>
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditDialogOpen(false);
                    setSelectedMedication(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleDeleteMedication(selectedMedication)}
                  disabled={isDeleting}
                  className="bg-red-600 text-white hover:bg-red-700"
                >
                  {isDeleting ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                      Deleting...
                    </div>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default MedicationTimeWindow;

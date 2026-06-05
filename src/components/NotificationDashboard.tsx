import React, { useState } from "react";
import { Bell, Edit, Trash2, Clock, Calendar, Settings } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Reminder {
  id: string;
  medicationName: string;
  dosage: string;
  timeWindow: string;
  time: string;
  timeObj: Date;
  date: string;
  active: boolean;
}

interface NotificationDashboardProps {
  onClose?: () => void;
  selectedDate?: Date;
}

const NotificationDashboard = ({
  onClose,
  selectedDate = new Date(),
}: NotificationDashboardProps = {}) => {
  // Helper function to create a Date object from a time string (e.g., "8:00 AM")
  const createTimeObj = (timeStr: string): Date => {
    const today = new Date();
    const [time, period] = timeStr.split(" ");
    const [hourStr, minuteStr] = time.split(":");

    let hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);

    // Convert to 24-hour format
    if (period === "PM" && hour < 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;

    const timeObj = new Date(today);
    timeObj.setHours(hour, minute, 0, 0);

    return timeObj;
  };

  const [reminders, setReminders] = useState<Reminder[]>([
    {
      id: "1",
      medicationName: "Aspirin",
      dosage: "100mg",
      timeWindow: "Morning",
      time: "8:00 AM",
      timeObj: createTimeObj("8:00 AM"),
      date: "Daily",
      active: true,
    },
    {
      id: "2",
      medicationName: "Vitamin D",
      dosage: "1000 IU",
      timeWindow: "Morning",
      time: "9:00 AM",
      timeObj: createTimeObj("9:00 AM"),
      date: "Daily",
      active: true,
    },
    {
      id: "3",
      medicationName: "Lisinopril",
      dosage: "10mg",
      timeWindow: "Afternoon",
      time: "2:00 PM",
      timeObj: createTimeObj("2:00 PM"),
      date: "Daily",
      active: true,
    },
    {
      id: "4",
      medicationName: "Metformin",
      dosage: "500mg",
      timeWindow: "Evening",
      time: "7:00 PM",
      timeObj: createTimeObj("7:00 PM"),
      date: "Daily",
      active: false,
    },
    {
      id: "5",
      medicationName: "Melatonin",
      dosage: "5mg",
      timeWindow: "Night",
      time: "10:00 PM",
      timeObj: createTimeObj("10:00 PM"),
      date: "Daily",
      active: true,
    },
  ]);

  const [selectedReminder, setSelectedReminder] = useState<Reminder | null>(
    null,
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const timeWindows = ["Morning", "Afternoon", "Evening", "Night"];

  const handleToggleReminder = (id: string) => {
    setReminders(
      reminders.map((reminder) =>
        reminder.id === id
          ? { ...reminder, active: !reminder.active }
          : reminder,
      ),
    );
  };

  const handleDeleteReminder = (id: string) => {
    setReminders(reminders.filter((reminder) => reminder.id !== id));
    setIsDeleteDialogOpen(false);
  };

  const openDeleteDialog = (reminder: Reminder) => {
    setSelectedReminder(reminder);
    setIsDeleteDialogOpen(true);
  };

  const openEditDialog = (reminder: Reminder) => {
    setSelectedReminder(reminder);
    setIsEditDialogOpen(true);
  };

  const getUpcomingReminders = () => {
    const now = new Date();

    return reminders
      .filter((reminder) => {
        // Only include active reminders
        if (!reminder.active) return false;

        // Compare with current time using the timeObj
        return reminder.timeObj > now;
      })
      .sort((a, b) => a.timeObj.getTime() - b.timeObj.getTime()) // Sort by time
      .slice(0, 3); // Still limit to 3 reminders
  };

  return (
    <div className="w-full max-w-full mx-auto p-4 bg-background overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Notification Dashboard
          </h1>
          <p className="text-muted-foreground">
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}{" "}
            - Manage your medication reminders
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Settings size={16} />
          Settings
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Left column - Summary */}
        <div className="lg:col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-primary" />
                <span>Upcoming Reminders</span>
              </CardTitle>
              <CardDescription>Your next medication reminders</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {getUpcomingReminders().map((reminder) => (
                  <div
                    key={reminder.id}
                    className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{reminder.medicationName}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock size={14} />
                        <span>{reminder.time}</span>
                        <span>•</span>
                        <span>{reminder.timeWindow}</span>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="bg-primary/10 text-primary"
                    >
                      {reminder.dosage}
                    </Badge>
                  </div>
                ))}
                {getUpcomingReminders().length === 0 && (
                  <div className="text-center p-4 text-muted-foreground">
                    No active reminders
                  </div>
                )}
              </div>
            </CardContent>
            <CardFooter>
              <Button variant="outline" className="w-full">
                View All Reminders
              </Button>
            </CardFooter>
          </Card>
        </div>

        {/* Right column - Reminders list */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="all">
            <div className="flex items-center justify-between mb-4">
              <TabsList>
                <TabsTrigger value="all">All Reminders</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="inactive">Inactive</TabsTrigger>
              </TabsList>
              <Button className="bg-primary hover:bg-primary/90">
                Add Reminder
              </Button>
            </div>

            <TabsContent value="all" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>All Medication Reminders</CardTitle>
                  <CardDescription>
                    View and manage all your medication reminders
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px] pr-4">
                    {timeWindows.map((timeWindow) => {
                      const windowReminders = reminders.filter(
                        (r) => r.timeWindow === timeWindow,
                      );
                      if (windowReminders.length === 0) return null;

                      return (
                        <div key={timeWindow} className="mb-6">
                          <h3 className="text-lg font-medium mb-2">
                            {timeWindow}
                          </h3>
                          <div className="space-y-3">
                            {windowReminders.map((reminder) => (
                              <div
                                key={reminder.id}
                                className="flex items-center justify-between p-4 border rounded-lg"
                              >
                                <div className="flex-1">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium">
                                      {reminder.medicationName}
                                    </h4>
                                    <Badge
                                      variant={
                                        reminder.active ? "default" : "outline"
                                      }
                                      className={
                                        reminder.active
                                          ? "bg-primary"
                                          : "text-muted-foreground"
                                      }
                                    >
                                      {reminder.active ? "Active" : "Inactive"}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                    <div className="flex items-center gap-1">
                                      <Clock size={14} />
                                      <span>{reminder.time}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Calendar size={14} />
                                      <span>{reminder.date}</span>
                                    </div>
                                    <Badge variant="outline">
                                      {reminder.dosage}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={reminder.active}
                                    onCheckedChange={() =>
                                      handleToggleReminder(reminder.id)
                                    }
                                  />
                                  <Dialog
                                    open={
                                      isEditDialogOpen &&
                                      selectedReminder?.id === reminder.id
                                    }
                                    onOpenChange={(open) =>
                                      !open && setIsEditDialogOpen(false)
                                    }
                                  >
                                    <DialogTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => openEditDialog(reminder)}
                                      >
                                        <Edit size={16} />
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>Edit Reminder</DialogTitle>
                                        <DialogDescription>
                                          Make changes to your medication
                                          reminder here.
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="grid gap-4 py-4">
                                        {/* Form fields would go here */}
                                        <p className="text-muted-foreground">
                                          Edit form for{" "}
                                          {selectedReminder?.medicationName}
                                        </p>
                                      </div>
                                      <DialogFooter>
                                        <Button
                                          variant="outline"
                                          onClick={() =>
                                            setIsEditDialogOpen(false)
                                          }
                                        >
                                          Cancel
                                        </Button>
                                        <Button
                                          onClick={() =>
                                            setIsEditDialogOpen(false)
                                          }
                                        >
                                          Save changes
                                        </Button>
                                      </DialogFooter>
                                    </DialogContent>
                                  </Dialog>
                                  <AlertDialog
                                    open={
                                      isDeleteDialogOpen &&
                                      selectedReminder?.id === reminder.id
                                    }
                                    onOpenChange={(open) =>
                                      !open && setIsDeleteDialogOpen(false)
                                    }
                                  >
                                    <AlertDialogTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-destructive"
                                        onClick={() =>
                                          openDeleteDialog(reminder)
                                        }
                                      >
                                        <Trash2 size={16} />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Delete Reminder
                                        </AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to delete the
                                          reminder for{" "}
                                          {selectedReminder?.medicationName}?
                                          This action cannot be undone.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>
                                          Cancel
                                        </AlertDialogCancel>
                                        <AlertDialogAction
                                          className="bg-destructive"
                                          onClick={() =>
                                            selectedReminder &&
                                            handleDeleteReminder(
                                              selectedReminder.id,
                                            )
                                          }
                                        >
                                          Delete
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="active" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Active Reminders</CardTitle>
                  <CardDescription>
                    View and manage your active medication reminders
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px] pr-4">
                    {timeWindows.map((timeWindow) => {
                      const windowReminders = reminders.filter(
                        (r) => r.timeWindow === timeWindow && r.active,
                      );
                      if (windowReminders.length === 0) return null;

                      return (
                        <div key={timeWindow} className="mb-6">
                          <h3 className="text-lg font-medium mb-2">
                            {timeWindow}
                          </h3>
                          <div className="space-y-3">
                            {windowReminders.map((reminder) => (
                              <div
                                key={reminder.id}
                                className="flex items-center justify-between p-4 border rounded-lg"
                              >
                                <div className="flex-1">
                                  <h4 className="font-medium">
                                    {reminder.medicationName}
                                  </h4>
                                  <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                    <div className="flex items-center gap-1">
                                      <Clock size={14} />
                                      <span>{reminder.time}</span>
                                    </div>
                                    <Badge variant="outline">
                                      {reminder.dosage}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={reminder.active}
                                    onCheckedChange={() =>
                                      handleToggleReminder(reminder.id)
                                    }
                                  />
                                  <Button variant="ghost" size="icon">
                                    <Edit size={16} />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    {reminders.filter((r) => r.active).length === 0 && (
                      <div className="text-center p-8 text-muted-foreground">
                        No active reminders found
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="inactive" className="mt-0">
              <Card>
                <CardHeader>
                  <CardTitle>Inactive Reminders</CardTitle>
                  <CardDescription>
                    View and manage your inactive medication reminders
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px] pr-4">
                    {timeWindows.map((timeWindow) => {
                      const windowReminders = reminders.filter(
                        (r) => r.timeWindow === timeWindow && !r.active,
                      );
                      if (windowReminders.length === 0) return null;

                      return (
                        <div key={timeWindow} className="mb-6">
                          <h3 className="text-lg font-medium mb-2">
                            {timeWindow}
                          </h3>
                          <div className="space-y-3">
                            {windowReminders.map((reminder) => (
                              <div
                                key={reminder.id}
                                className="flex items-center justify-between p-4 border rounded-lg"
                              >
                                <div className="flex-1">
                                  <h4 className="font-medium">
                                    {reminder.medicationName}
                                  </h4>
                                  <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                    <div className="flex items-center gap-1">
                                      <Clock size={14} />
                                      <span>{reminder.time}</span>
                                    </div>
                                    <Badge variant="outline">
                                      {reminder.dosage}
                                    </Badge>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Switch
                                    checked={reminder.active}
                                    onCheckedChange={() =>
                                      handleToggleReminder(reminder.id)
                                    }
                                  />
                                  <Button variant="ghost" size="icon">
                                    <Edit size={16} />
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    {reminders.filter((r) => !r.active).length === 0 && (
                      <div className="text-center p-8 text-muted-foreground">
                        No inactive reminders found
                      </div>
                    )}
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-primary" />
                <span>Global Notification Settings</span>
              </CardTitle>
              <CardDescription>
                Configure how you receive medication reminders
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Push Notifications</h4>
                    <p className="text-sm text-muted-foreground">
                      Receive alerts on your device
                    </p>
                  </div>
                  <Switch defaultChecked={true} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Sound Alerts</h4>
                    <p className="text-sm text-muted-foreground">
                      Play a sound with notifications
                    </p>
                  </div>
                  <Switch defaultChecked={true} />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <h4 className="font-medium">Reminder Frequency</h4>
                    <p className="text-sm text-muted-foreground">
                      How often to remind you
                    </p>
                  </div>
                  <select className="p-2 border rounded-md">
                    <option>Once</option>
                    <option>Every 5 minutes</option>
                    <option>Every 15 minutes</option>
                    <option>Every 30 minutes</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default NotificationDashboard;

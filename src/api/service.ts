import { request } from "./axios-client";

export const login = async (phone) => {
  const response = await request({
    url: "/login",
    method: "POST",
    headers: {
      phone,
    },
  });

  return response;
};

export const verifyOtp = async (data: { phone: string; otp: string }) => {
  const response = await request({
    url: "/verify",
    method: "POST",
    headers: {
      phone: data.phone,
      otp: data.otp,
    },
  });

  return response;
};

export const welcomeMessage = async () => {
  const response = await request({
    url: "/welcome-msg",
    method: "GET",
  });
  return response;
};

export interface TimeWindow {
  start: string;
  end: string;
}

export interface ApiMedication {
  name: string;
  dosage?: string;
  isTaken?: boolean;
  schedule?: object;
  notify?: boolean;
  show?: boolean;
}

export interface ApiTimeWindow extends TimeWindow {
  name?: string;
  planet?: string;
  meds?: ApiMedication[];
}

export interface DailyScheduleResponse {
  windows: TimeWindow[];
  active: TimeWindow | null;
  next: TimeWindow | null;
  city: string;
}

export const dailySchedule = async (city: string) => {
  const phone = localStorage.getItem("phone");

  const response = await request({
    url: `/get-dd-details`,
    method: "GET",
    headers: { phone: phone },
  });

  // Parse the response to ensure proper typing
  const data: DailyScheduleResponse = {
    windows: response.data?.windows || [],
    active: response.data?.active || null,
    next: response.data?.next || null,
    city: response.data?.city || city || "",
  };

  return data;
};

export const getUserDetail = async (date?: string) => {
  const phone = localStorage.getItem("phone");
  const url = date ? `/fetch-usr-info?date=${date}` : "/fetch-usr-info";
  const response = await request({
    url: url,
    method: "GET",
    headers: { phone: phone },
  });
  return response;
};

export const updateUserDetail = async (data: unknown) => {
  const response = await request({
    url: "/update-usr-dtls",
    method: "PUT",
    data: data,
  });
  return response;
};

export const addMedNotification = async (data: unknown) => {
  const phone = localStorage.getItem("phone");
  const response = await request({
    url: "/add-med-notification",
    method: "PUT",
    headers: {
      phone: phone,
    },
    data: data,
  });
  return response;
};

export const updateNotificationData = async (data: unknown) => {
  const response = await request({
    url: "/set-dd-notification",
    method: "POST",
    data,
  });
  return response;
};
//
export const updateUserNumber = async (phone: string) => {
  const response = await request({
    url: "/validate-new-num",
    method: "POST",
    headers: { phone: `91${phone}` },
  });
  return response;
};

export const approveUserNumber = async (phone: string, otp: string) => {
  const response = await request({
    url: "/approve-new-num",
    method: "POST",
    headers: { phone: `91${phone}`, otp: otp },
  });
  return response;
};

export const getCity = async () => {
  const response = await request({
    url: "/cities",
    method: "GET",
  });
  return response;
};

export const updateMedStatus = async (data: {
  time: string;
  isTaken: boolean;
  name: string;
}) => {
  const phone = localStorage.getItem("phone");
  const response = await request({
    url: "/update-med-status",
    method: "PUT",
    headers: {
      phone: phone,
    },
    data: data,
  });
  return response;
};

export const deleteMedNotification = async (data: {
  time: string;
  name: string;
  schedule: string;
  notify: boolean;
  delete: boolean;
}) => {
  const phone = localStorage.getItem("phone");
  const response = await request({
    url: "/delete-med-notification",
    method: "PUT",
    headers: {
      phone: phone,
    },
    data: data,
  });
  return response;
};

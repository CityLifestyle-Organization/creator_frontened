import api from "../api/axios";

// ADMIN: the design of the public guest card (guests add their own photo + name).
// Separate from the Invitation Cards design.
const BASE = "/invite-guests/guest-design";

// Event-wise: eventId = the event picked in the header.
const forEvent = (eventId) => ({ params: { eventId } });

export const getGuestDesignApi = async (eventId) => (await api.get(BASE, forEvent(eventId))).data;

export const uploadGuestDesignApi = async (file, eventId) => {
  const formData = new FormData();
  formData.append("design", file);
  return (await api.post(BASE, formData, forEvent(eventId))).data;
};

export const saveGuestNameStyleApi = async (style, eventId) =>
  (await api.put(`${BASE}/style`, style, forEvent(eventId))).data;

export const saveGuestPhotoBoxApi = async (box, eventId) =>
  (await api.put(`${BASE}/photo-box`, box, forEvent(eventId))).data;

export const removeGuestDesignApi = async (eventId) => (await api.delete(BASE, forEvent(eventId))).data;

// The blank card picture as a Blob (needs the admin login, so it cannot be a plain <img src>).
export const getGuestDesignImageApi = async (eventId) =>
  (await api.get(`${BASE}/image`, { ...forEvent(eventId), responseType: "blob" })).data;
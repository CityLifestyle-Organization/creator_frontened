import api from "../api/axios";

// Invitation cards are event-wise: eventId = the event picked in the header.
export const listInviteGuestsApi = async (params) =>
  (await api.get("/invite-guests", { params })).data;

export const importInviteCsvApi = async (file, { dryRun = false, eventId } = {}) => {
  const formData = new FormData();
  formData.append("file", file);
  const res = await api.post("/invite-guests/import-csv", formData, {
    params: { eventId, ...(dryRun ? { dryRun: true } : {}) },
  });
  return res.data;
};

// body: { all: true } or { ids: [...] } (+ includeSent: true to re-send)
export const sendInviteCardsApi = async (body, eventId) =>
  (await api.post("/invite-guests/send", body, { params: { eventId } })).data;

export const resetStuckInviteApi = async () =>
  (await api.post("/invite-guests/reset-stuck")).data;

export const deleteInviteGuestsApi = async (ids) =>
  (await api.post("/invite-guests/delete", { ids })).data;

// Returns a JPG Blob of the card with the given name written on it.
// `style` (optional) = { topPct, centerXPct, fontSizePct, color } lets the
// admin see a name position before saving it.
export const previewInviteCardApi = async (name, style = {}, eventId) =>
  (
    await api.get("/invite-guests/preview", {
      params: {
        eventId,
        name,
        top: style.topPct,
        x: style.centerXPct,
        size: style.fontSizePct,
        color: style.color,
      },
      responseType: "blob",
    })
  ).data;

// ----- the card design (JPG / PNG uploaded by the admin) -----
export const getInviteDesignApi = async (eventId) =>
  (await api.get("/invite-guests/design", { params: { eventId } })).data;

export const uploadInviteDesignApi = async (file, eventId) => {
  const formData = new FormData();
  formData.append("design", file);
  return (await api.post("/invite-guests/design", formData, { params: { eventId } })).data;
};

export const saveInviteNameStyleApi = async (style, eventId) =>
  (await api.put("/invite-guests/design/style", style, { params: { eventId } })).data;

// Where the guest's own photo goes: { xPct, yPct, wPct, hPct, shape: "circle" | "rect" }
export const saveInvitePhotoBoxApi = async (box) =>
  (await api.put("/invite-guests/design/photo-box", box)).data;

export const removeInviteDesignApi = async (eventId) =>
  (await api.delete("/invite-guests/design", { params: { eventId } })).data;

export const createInviteGuestApi = async (data, eventId) =>
  (await api.post("/invite-guests", data, { params: { eventId } })).data;

export const updateInviteGuestApi = async (id, data) =>
  (await api.put(`/invite-guests/${id}`, data)).data;
import publicApi from "../api/publicApi";

// GET /api/public/invite-card/info  (no login) -> { hasDesign, ... }
// event = the ?event= of the link (none = default event).
export const getGuestCardInfoApi = async (event) =>
  (await publicApi.get("/public/invite-card/info", { params: { event } })).data;

// POST /api/public/invite-card/generate (no login) -> the finished card (JPG Blob)
export const generateGuestCardApi = async ({ photo, name, event }) => {
  const formData = new FormData();
  formData.append("photo", photo);
  formData.append("name", name);
  const res = await publicApi.post("/public/invite-card/generate", formData, {
    params: { event },
    responseType: "blob",
  });
  return res.data;
};

// The blank card picture used for the live preview (no photo / name on it).
// `version` busts the browser cache when the admin uploads a new design.
export const guestCardDesignUrl = (version = 0, event) => {
  const base = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";
  const query = event ? `&event=${encodeURIComponent(event)}` : "";
  return `${base}/public/invite-card/design-image?v=${version}${query}`;
};
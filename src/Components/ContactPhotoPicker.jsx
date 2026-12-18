import { useRef } from "react";
import { FaUser } from "react-icons/fa";

// Small round photo picker used for the contact's and the spouse's
// profile photo in CreateContactModal. It only reports what the admin
// chose (onPick / onRemove) — file validation and state live in the modal.
export default function ContactPhotoPicker({
  label,
  preview,
  onPick,
  onRemove,
  disabled = false,
}) {
  const inputRef = useRef(null);

  const handleChange = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      // Wait until the photo is fully read: resetting the input earlier makes
      // iPhone Safari upload the file with 0 bytes ("Input Buffer is empty").
      await onPick(file);
    } finally {
      // Reset so picking the same file again after removing it still fires.
      input.value = "";
    }
  };

  return (
    <div className="contactPhotoPicker">
      <input
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp"
        ref={inputRef}
        onChange={handleChange}
        hidden
      />

      <div className="contactPhotoCircle">
        {preview ? (
          <img src={preview} alt={label} />
        ) : (
          <FaUser className="contactPhotoPlaceholder" />
        )}
      </div>

      <div className="contactPhotoActions">
        <button
          type="button"
          className="contactPhotoButton"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
        >
          {preview ? "Change" : "Upload"}
        </button>

        {preview && (
          <button
            type="button"
            className="contactPhotoButton contactPhotoButtonRemove"
            onClick={onRemove}
            disabled={disabled}
          >
            Remove
          </button>
        )}
      </div>
    </div>
  );
}

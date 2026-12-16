import React, { useState } from "react";
import { Box, Button, CircularProgress, Typography } from "@mui/material";
import DownloadIcon from "@mui/icons-material/Download";

/** A title with a Download button. onDownload answers with the titles that had to be left out. */
const DownloadRow = ({ label, onDownload }) => {
  const [preparing, setPreparing] = useState(false);
  const [message, setMessage] = useState(null);

  const handleDownload = async () => {
    setPreparing(true);
    setMessage(null);
    try {
      const unavailable = await onDownload();
      if (unavailable.length > 0) {
        setMessage({
          color: "warning.main",
          text: `Downloaded without: ${unavailable.join(", ")}.`,
        });
      }
    } catch (error) {
      console.error(`Error downloading ${label}:`, error);
      setMessage({ color: "error", text: "Unable to download. Please try again." });
    } finally {
      setPreparing(false);
    }
  };

  return (
    <Box sx={{ mt: 1.5 }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 1 }}>
        <Typography component="span"><strong>{label}:</strong></Typography>
        <Button
          variant="contained"
          size="small"
          aria-label={`Download ${label}`}
          startIcon={preparing ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon />}
          onClick={handleDownload}
          disabled={preparing}
        >
          {preparing ? "Preparing..." : "Download"}
        </Button>
      </Box>
      {message && (
        <Typography variant="body2" color={message.color} role="status" sx={{ mt: 0.75 }}>
          {message.text}
        </Typography>
      )}
    </Box>
  );
};

export default DownloadRow;

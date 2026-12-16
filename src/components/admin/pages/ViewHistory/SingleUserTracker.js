import React, { useEffect, useState } from "react";
import {
  Typography,
  Stepper,
  Step,
  StepLabel,
  Chip,
  Grid,
  Box,
} from "@mui/material";
import ApplicationForm from "../../../../service/NewLicenseService/ApplicationForm";
import { useSelector } from "react-redux";
import dayjs from "dayjs";
import { decrypt } from "../../../global/util/EncryptDecrypt";
import { parseStoredServices } from "../../../global/util/applicationServices";
import DownloadRow from "./DownloadRow";
import {
  downloadAnnualAuditPackage,
  downloadApplicationPackage,
  downloadLicense,
  loadLicenseeDownloads,
} from "./applicationPackage";

const statusFlow = [
  "Application Submitted",
  "LICENSE_ISSUED",
  "Annual Audit",
  "Renewal Licensee"


];

const statusColor = {
  pending: "default",
  Submitted: "info",
  "PaymentProof Recieved": "info",
  "Payment Verification & Scrutiny": "primary",
  "Under Review": "warning",
  Audit: "primary",
  "Document Audit Review": "primary",
  LICENSE_ISSUED: "success",
  Rejected: "error",
};

const SingleUserTracker = ({ username }) => {
  const userName = decrypt(username); // assuming decrypt returns plain string

  const [allTimeline, setAllTimeline] = useState([]);
  const [services, setServices] = useState([]);
  const isAdmin = useSelector((state) => state.jwtAuthentication.currentRole) === "ROLE_ADMIN";
  const [downloads, setDownloads] = useState(null);
  const [downloadsFailed, setDownloadsFailed] = useState(false);
  const [userData, setUserData] = useState({
    userName: userName,
    status: "",
  });

  useEffect(() => {
    const fetchTimelineList = async () => {
      try {
        const [timelineResult, servicesResult] = await Promise.allSettled([
          ApplicationForm.getAllApplicationTimelineList(userName),
          ApplicationForm.getApplicationForm4ByUsername(userName),
        ]);

        if (timelineResult.status === "fulfilled") {
          const sortedTimeline = [...(timelineResult.value.data || [])].sort(
            (a, b) => new Date(a.created) - new Date(b.created)
          );
          setAllTimeline(sortedTimeline);

          if (sortedTimeline.length > 0) {
            const latestStatus = sortedTimeline[sortedTimeline.length - 1];
            setUserData((prev) => ({
              ...prev,
              status: latestStatus.applicationStatus,
            }));
          }
        } else {
          console.error("Error fetching application timeline:", timelineResult.reason);
        }

        if (servicesResult.status === "fulfilled") {
          setServices(parseStoredServices(servicesResult.value?.data));
        } else {
          setServices([]);
          console.error("Error fetching applicant services:", servicesResult.reason);
        }
      } catch (error) {
        console.error("Error fetching licensee history:", error);
      }
    };

    fetchTimelineList();
  }, [userName]);

  useEffect(() => {
    let cancelled = false;
    setDownloads(null);
    setDownloadsFailed(false);
    loadLicenseeDownloads(userName, isAdmin)
      .then((data) => {
        if (cancelled) return;
        setDownloads(data);
        setDownloadsFailed(data.failed);
      })
      .catch((error) => {
        console.error("Error fetching applicant details:", error);
        if (!cancelled) setDownloadsFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [userName, isAdmin]);

  const activeStep = statusFlow.indexOf(userData.status);

  const timelineMap = allTimeline.reduce((acc, item) => {
    acc[item.applicationStatus] = dayjs(item.created).format("YYYY-MM-DD");
    return acc;
  }, {});

  return (
    <Grid container spacing={2}>
      <Grid item xs={6}>
        <Typography><strong>User Name:</strong> {userData.userName}</Typography>
        <Typography sx={{ mt: 1.5 }}>
          <strong>Applicant Name:</strong> {downloads?.application.applicantName || "-"}
        </Typography>
        {isAdmin && downloads?.original && (
          <DownloadRow
            label="Preview Application"
            onDownload={() => downloadApplicationPackage(userName, downloads.original)}
          />
        )}
        {downloads?.license && (
          <DownloadRow
            label="License"
            onDownload={() => downloadLicense(userName, downloads.license)}
          />
        )}
        {isAdmin && downloads?.annualAudits.map((schedule) => (
          <DownloadRow
            key={schedule.auditScheduleId}
            label={`Annual Audit (${dayjs(schedule.scheduleStartDate).format("DD-MM-YYYY")})`}
            onDownload={() =>
              downloadAnnualAuditPackage(userName, schedule, downloads.application)
            }
          />
        ))}
        {isAdmin && downloads?.renewals.map((renewal) => (
          <DownloadRow
            key={renewal.intentAppId}
            label={`Renewal License (${dayjs(renewal.license.issueDate || renewal.license.created).format("DD-MM-YYYY")})`}
            onDownload={() => downloadApplicationPackage(userName, renewal, true)}
          />
        ))}
        {downloadsFailed && (
          <Typography variant="body2" color="error" role="status" sx={{ mt: 1.5 }}>
            Some downloads could not be loaded. Please open this again.
          </Typography>
        )}
      </Grid>
      <Grid item xs={6}>
        <Typography>
          <strong>Status: </strong>
          <Chip
            label={userData.status}
            color={statusColor[userData.status] || "default"}
            variant="outlined"
            size="small"
          />
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 0.75, mt: 1.5 }}>
          <Typography component="span">
            <strong>Services: </strong>
          </Typography>
          {services.length === 0 ? (
            <Typography component="span" color="text.secondary">-</Typography>
          ) : (
            services.map((service) => (
              <Chip
                key={service}
                label={service}
                variant="outlined"
                size="small"
                color="primary"
              />
            ))
          )}
        </Box>
      </Grid>

      <Grid item xs={12}>
        <Box sx={{ maxWidth: "100%", mt: 3 }}>
          <Stepper activeStep={activeStep} orientation="vertical">
            {statusFlow.map((label, index) => {
              const date = timelineMap[label];
              const isCompleted = index <= activeStep;

              return (
                <Step key={label} completed={isCompleted}>
                  <StepLabel
                    StepIconProps={{
                      color: isCompleted ? "success" : "inherit",
                    }}
                  >
                    <Typography variant="subtitle2">{label === "LICENSE_ISSUED" ? "License Issued" : label}</Typography>
                    {date && (
                      <Box>
                        <Typography variant="caption" display="block">
                          {date}
                        </Typography>
                      </Box>
                    )}
                  </StepLabel>
                </Step>
              );
            })}
          </Stepper>
        </Box>
      </Grid>
    </Grid>
  );
};

export default SingleUserTracker;

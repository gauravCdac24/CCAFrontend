import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Typography,
  IconButton,
  Collapse,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Button,
  Grid,
  TextField,
} from "@mui/material";
import NCTableContainer from "../../../global/common/NCTableContainer";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AuditControlService from "../../../../service/AdminService/AuditControlService";
import showAlert from "../../../global/common/MessageBox/AlertService";
import LoaderProgress from "../../../global/common/LoaderProgress";
import FormWrapper from "../../../global/util/FormWrapper";
import useAnnualAuditRoute from "../../../global/util/useAnnualAuditRoute";
import { useSelector } from "react-redux";
import AnnualAuditService from "../../../../service/AnnualAuditService/AnnualAuditService";

const parseVisible = (value) => {
  if (value === true || value === "TRUE" || value === "true" || value === "Yes" || value === "yes") {
    return true;
  }
  if (value === false || value === "FALSE" || value === "false" || value === "No" || value === "no") {
    return false;
  }
  return null;
};

const shouldHideSubCriteria = (subCriteria) => {
  if (!subCriteria) {
    return true;
  }
  const statusRaw = subCriteria.status;
  if (statusRaw != null && String(statusRaw).trim() !== "") {
    if (String(statusRaw).trim().toLowerCase() === "inactive") {
      return true;
    }
  }
  const visible = parseVisible(subCriteria.visible ?? subCriteria.isVisible);
  return visible === false;
};

const sanitizeAuditControlTree = (criteriaList) => {
  if (!Array.isArray(criteriaList)) {
    return [];
  }
  return criteriaList
    .map((criteria) => ({
      ...criteria,
      auditSubCriteria: (criteria.auditSubCriteria || []).filter(
        (subCriteria) => !shouldHideSubCriteria(subCriteria)
      ),
    }))
    .filter((criteria) => criteria.auditSubCriteria.length > 0);
};

const countControlsInSubCriteria = (subCriteria) => {
  if (!subCriteria?.auditParameterPayload?.length) {
    return 0;
  }
  return subCriteria.auditParameterPayload.reduce(
    (total, parameter) => total + (parameter?.auditControlPayload?.length || 0),
    0
  );
};

const hasNonBlankRemarks = (value) => String(value ?? "").trim().length > 0;

const resolveAuditorRemarks = (matchedData, overallAuditorRemarks) => {
  const perControl = matchedData?.remarks;
  if (hasNonBlankRemarks(perControl)) {
    return String(perControl).trim();
  }
  const hasNcData = Boolean(
    (matchedData?.compliance && String(matchedData.compliance).trim()) ||
      (matchedData?.document && String(matchedData.document).trim())
  );
  if (hasNcData && hasNonBlankRemarks(overallAuditorRemarks)) {
    return String(overallAuditorRemarks).trim();
  }
  return "";
};

/** True when any control under this sub-section has auditor remarks / NC data. */
const subCriteriaHasAuditorRemarks = (
  subCriteria,
  criteriaIndex,
  subIndex,
  applicantCriteriaMap,
  overallAuditorRemarks
) => {
  let controlCounter = 0;
  for (const parameter of subCriteria?.auditParameterPayload || []) {
    for (const control of parameter?.auditControlPayload || []) {
      controlCounter += 1;
      const parameterKey = `3.${criteriaIndex + 1}.${subIndex + 1}.${controlCounter}`;
      const controlRowId = `${parameterKey}-${control.auditControllId}`;
      const matchedData =
        applicantCriteriaMap.get(controlRowId) ||
        applicantCriteriaMap.get(String(control.auditControllId)) ||
        applicantCriteriaMap.get(parameterKey);
      if (
        hasNonBlankRemarks(resolveAuditorRemarks(matchedData, overallAuditorRemarks)) ||
        (matchedData?.compliance && String(matchedData.compliance).trim()) ||
        (matchedData?.document && String(matchedData.document).trim())
      ) {
        return true;
      }
    }
  }
  return false;
};

const buildApplicantSavedCriteriaMap = (criteriaList) => {
  const map = new Map();
  if (!Array.isArray(criteriaList)) {
    return map;
  }
  criteriaList.forEach((item) => {
    if (!item?.auditControlId) {
      return;
    }
    map.set(String(item.auditControlId), item);
    const [parameterKey, controlIdPart] = String(item.auditControlId).split("-");
    if (parameterKey) {
      map.set(parameterKey, item);
    }
    if (controlIdPart) {
      map.set(controlIdPart, item);
    }
  });
  return map;
};

const SubCriteriaControlsTable = ({
  subCriteria,
  criteriaIndex,
  subIndex,
  applicantCriteriaMap,
  overallAuditorRemarks,
  remarksByControl,
  selectedFiles,
  onFileChange,
  onRemarksChange,
  onSave,
  onDownload,
}) => {
  if (countControlsInSubCriteria(subCriteria) === 0) {
    return (
      <Box
        sx={{
          ml: 2,
          mt: 2,
          mb: 2,
          p: 2,
          border: "1px dashed #cfcfcf",
          borderRadius: 1,
          backgroundColor: "#fafafa",
        }}
      >
        <Typography variant="body2" color="text.secondary">
          No audit parameters or controls are configured for this section.
        </Typography>
      </Box>
    );
  }

  let controlCounter = 0;

  return (
    <NCTableContainer columns={11}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ backgroundColor: "tablecolor.main", color: 'tablecolor.text' }}>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Control No.</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Control</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Audit Checks</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Control Type</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>References</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Compliance</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Document</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Remarks</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Applicant Document</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Applicant Remarks</TableCell>
            <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Action</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {subCriteria.auditParameterPayload?.map((parameter, paramIndex) => (
            <React.Fragment key={`parameter-${paramIndex}`}>
              <TableRow>
                <TableCell colSpan={11} sx={{ border: 0.5, fontWeight: "bold" }}>
                  {parameter.auditParameter === "No Any Parameter Available"
                    ? ""
                    : parameter.auditParameter}
                </TableCell>
              </TableRow>

              {parameter.auditControlPayload?.map((control, controlIndex) => {
                controlCounter += 1;
                const parameterKey = `3.${criteriaIndex + 1}.${subIndex + 1}.${controlCounter}`;
                const controlRowId = `${parameterKey}-${control.auditControllId}`;
                const matchedData =
                  applicantCriteriaMap.get(controlRowId) ||
                  applicantCriteriaMap.get(String(control.auditControllId)) ||
                  applicantCriteriaMap.get(parameterKey);

                return (
                  <TableRow key={`control-${control.auditControllId || controlIndex}`}>
                    <TableCell sx={{ border: 0.5 }}>{parameterKey}</TableCell>
                    <TableCell sx={{ border: 0.5 }}>
                      <div dangerouslySetInnerHTML={{ __html: control.auditControl }} />
                    </TableCell>
                    <TableCell sx={{ border: 0.5 }}>
                      <div dangerouslySetInnerHTML={{ __html: control.auditCheck }} />
                    </TableCell>
                    <TableCell sx={{ border: 0.5 }}>{control.controlType}</TableCell>
                    <TableCell sx={{ border: 0.5 }}>{control.references}</TableCell>
                    <TableCell sx={{ border: 0.5 }}>{matchedData?.compliance || ""}</TableCell>
                    <TableCell sx={{ border: 0.5 }}>
                      {matchedData?.document ? (
                        <Button
                          variant="text"
                          size="small"
                          onClick={() => onDownload(matchedData.document)}
                          sx={{ textTransform: "none" }}
                        >
                          {matchedData.document}
                        </Button>
                      ) : null}
                    </TableCell>
                    <TableCell sx={{ border: 0.5 }}>
                      {resolveAuditorRemarks(matchedData, overallAuditorRemarks)}
                    </TableCell>
                    <TableCell sx={{ border: 0.5 }}>
                      <input
                        type="file"
                        onChange={(event) => onFileChange(event, parameterKey)}
                      />
                      {selectedFiles[parameterKey]?.name ? (
                        <Box>{selectedFiles[parameterKey].name}</Box>
                      ) : null}
                    </TableCell>
                    <TableCell sx={{ border: 0.5 }}>
                      <TextField
                        multiline
                        rows={4}
                        variant="outlined"
                        value={remarksByControl[controlRowId] ?? ""}
                        onChange={(e) => onRemarksChange(controlRowId, e.target.value)}
                        fullWidth
                        InputProps={{
                          style: { padding: "5px", width: "150px" },
                        }}
                      />
                    </TableCell>
                    <TableCell sx={{ border: 0.5 }}>
                      <Button
                        variant="contained"
                        color="primary"
                        onClick={() => onSave(controlRowId)}
                        disabled={!selectedFiles[parameterKey]}
                      >
                        Save
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </React.Fragment>
          ))}
        </TableBody>
      </Table>
    </NCTableContainer>
  );
};

const AuditorControls = () => {
  const { userName: applicantUserName } = useAnnualAuditRoute();
  const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);

  const [open, setOpen] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [allAuditControlList, setAllAuditControlList] = useState([]);
  const [openSubCriteria, setOpenSubCriteria] = useState({});
  const [selectedFiles, setSelectedFiles] = useState({});
  const [remarksByControl, setRemarksByControl] = useState({});
  const [applicantCriteria, setApplicantCriteria] = useState([]);
  const [overallAuditorRemarks, setOverallAuditorRemarks] = useState("");

  const applicantCriteriaMap = useMemo(
    () => buildApplicantSavedCriteriaMap(applicantCriteria),
    [applicantCriteria]
  );

  const loadPageData = useCallback(async () => {
    if (!applicantUserName) {
      setLoadError("Invalid application reference. Please return to the annual NC list and try again.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError("");

    try {
      const [controlResponse, criteriaResponse, remarksResponse] = await Promise.all([
        AuditControlService.data(applicantUserName),
        AnnualAuditService.getByApplicantUserNames(applicantUserName).catch(() => ({ data: [] })),
        AnnualAuditService.viewRemarks(applicantUserName).catch(() => ({ data: null })),
      ]);

      setAllAuditControlList(sanitizeAuditControlTree(controlResponse.data));
      setApplicantCriteria(Array.isArray(criteriaResponse.data) ? criteriaResponse.data : []);
      setOverallAuditorRemarks(remarksResponse?.data?.applicantRemarks || "");
    } catch (err) {
      console.error("Failed to load licensee annual NC controls:", err);
      setLoadError(
        err.response?.data?.message ||
          "Unable to load audit controls. Please refresh or try again later."
      );
      showAlert({
        messageTitle: "Error",
        messageContent: "Error fetching audit control list. Please try again later.",
        confirmText: "OK",
      });
    } finally {
      setLoading(false);
    }
  }, [applicantUserName]);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  const handleToggle = (index) => {
    setOpen((prev) => {
      const updatedOpen = [...prev];
      updatedOpen[index] = !updatedOpen[index];
      return updatedOpen;
    });
  };

  const handleToggleSubCriteria = (criteriaIndex, subIndex) => {
    const key = `${criteriaIndex}-${subIndex}`;
    setOpenSubCriteria((prevState) => ({
      ...prevState,
      [key]: !prevState[key],
    }));
  };

  const handleRemarksChange = (controlRowId, value) => {
    setRemarksByControl((prev) => ({
      ...prev,
      [controlRowId]: value,
    }));
  };

  const handleFileChange = (event, parameterKey) => {
    const selectedFile = event.target.files[0];
    setSelectedFiles((prevFiles) => ({
      ...prevFiles,
      [parameterKey]: selectedFile,
    }));
  };

  const resetFormData = () => {
    setSelectedFiles({});
    setRemarksByControl({});
  };

  const refreshSavedCriteria = async () => {
    try {
      const response = await AnnualAuditService.getByApplicantUserNames(applicantUserName);
      setApplicantCriteria(Array.isArray(response?.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to refresh saved criteria:", err);
    }
  };

  const saveData = (controlRowId) => {
    const lastDash = controlRowId.lastIndexOf("-");
    const parameterKey = lastDash > 0 ? controlRowId.substring(0, lastDash) : controlRowId;
    const validFile = selectedFiles[parameterKey];

    if (!validFile) {
      showAlert({
        messageTitle: "Error",
        messageContent: "Please select a file for this control before saving.",
        confirmText: "Ok",
      });
      return;
    }

    const formData = new FormData();
    formData.append("controlId", controlRowId);
    formData.append("remarks", remarksByControl[controlRowId] || "");
    formData.append("file", validFile);
    formData.append("applicantUserName", applicantUserName);

    setLoading(true);
    AnnualAuditService.changeByApplicantUserName(formData)
      .then((response) => {
        showAlert({
          messageTitle: "Success",
          messageContent: response.data,
          confirmText: "Ok",
        });
        return refreshSavedCriteria();
      })
      .catch((err) => {
        const data = err.response?.data;
        const errorMessage =
          (typeof data === "string" && data) ||
          data?.message ||
          (err.code === "ECONNABORTED"
            ? "Request timed out. Try a smaller file or save again after annual-audit-service is restarted."
            : "Request failed. Please try again later.");
        showAlert({
          messageTitle: "Error",
          messageContent: errorMessage,
          confirmText: "Ok",
        });
      })
      .finally(() => setLoading(false));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    showAlert({
      messageTitle: "Confirm",
      messageContent: "Are you sure, you want to submit?",
      confirmText: "Yes",
      closeText: "No",
      fullWidth: true,
      maxWidth: "sm",
      onConfirm: () => handleConfirmSubmit(),
    });
  };

  const handleConfirmSubmit = () => {
    const formData = new FormData();
    formData.append("applicantUserName", applicantUserName);

    setLoading(true);
    AnnualAuditService.changeTheStatusOfApplication(formData)
      .then(() => {
        showAlert({
          messageTitle: "Success",
          messageContent: "NC response submitted successfully.",
          confirmText: "Ok",
          onConfirm: () => {
            window.location.href = `${rolePath || "/licensee"}/annualncaudits`;
          },
        });
        resetFormData();
      })
      .catch((err) => {
        showAlert({
          messageTitle: "Error",
          messageContent:
            err.response?.data?.message ||
            (typeof err.response?.data === "string" ? err.response.data : null) ||
            "Request failed. Please try again later.",
          confirmText: "Ok",
        });
      })
      .finally(() => setLoading(false));
  };

  const downloadfile = async (documentTitle) => {
    if (!documentTitle) {
      return;
    }
    try {
      const response = await AnnualAuditService.viewDocumentName(documentTitle);
      const blob = new Blob([response.data], { type: response.headers["content-type"] });
      const link = document.createElement("a");
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute("download", documentTitle);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      console.error("Error downloading file:", error);
      showAlert({
        messageTitle: "Error",
        messageContent: "Unable to download document. Please try again.",
        confirmText: "Ok",
      });
    }
  };

  return (
    <FormWrapper headingText="3. Detailed Audit Controls" wrapperWidth="100%">
      <LoaderProgress open={isLoading} />

      {loadError ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {loadError}
        </Alert>
      ) : null}

      {!loadError && !isLoading && allAuditControlList.length === 0 ? (
        <Alert severity="info">No audit controls are available for this application.</Alert>
      ) : null}

      <Box component="form" noValidate onSubmit={handleSubmit}>
        {allAuditControlList.map((criteria, criteriaIndex) => {
          const criteriaOpen = Boolean(open[criteriaIndex]);

          return (
            <Box key={`criteria-${criteria.auditCriteria}-${criteriaIndex}`} sx={{ mb: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center" }}>
                <Typography variant="h5" sx={{ color: 'tracker.link', flexGrow: 1 }}>
                  {`3.${criteriaIndex + 1}. ${criteria.auditCriteria}`}
                </Typography>
                <IconButton
                  onClick={() => handleToggle(criteriaIndex)}
                  disableRipple
                  sx={{
                    backgroundColor: 'primary.main',
                    color: "white",
                  }}
                >
                  {criteriaOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </IconButton>
              </Box>

              {criteriaOpen ? (
                <Collapse in={criteriaOpen} unmountOnExit>
                  {criteria.auditSubCriteria?.map((subCriteria, subIndex) => {
                    const subKey = `${criteriaIndex}-${subIndex}`;
                    const subOpen = Boolean(openSubCriteria[subKey]);
                    const hasAuditorRemarks = subCriteriaHasAuditorRemarks(
                      subCriteria,
                      criteriaIndex,
                      subIndex,
                      applicantCriteriaMap,
                      overallAuditorRemarks
                    );

                    return (
                      <Box
                        key={`subCriteria-${subCriteria.auditSubCriteriaId || subIndex}`}
                        sx={{ ml: 2, mt: 1 }}
                      >
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Typography
                            variant="h6"
                            sx={{ color: 'tracker.link', mb: 2, flexGrow: 1 }}
                          >
                            {`3.${criteriaIndex + 1}.${subIndex + 1}. ${subCriteria.auditSubCriteria}`}
                          </Typography>
                          <IconButton
                            onClick={() => handleToggleSubCriteria(criteriaIndex, subIndex)}
                            size="small"
                            disableRipple
                            title={
                              hasAuditorRemarks
                                ? "Auditor remarks available for this section"
                                : "No auditor remarks for this section"
                            }
                            sx={{
                              backgroundColor: hasAuditorRemarks ? "success.main" : "info.main",
                              color: "white",
                              "&:hover": {
                                backgroundColor: hasAuditorRemarks
                                  ? "success.dark"
                                  : "info.dark",
                              },
                            }}
                          >
                            {subOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                          </IconButton>
                        </Box>

                        {subOpen ? (
                          <Collapse in={subOpen} unmountOnExit>
                            <SubCriteriaControlsTable
                              subCriteria={subCriteria}
                              criteriaIndex={criteriaIndex}
                              subIndex={subIndex}
                              applicantCriteriaMap={applicantCriteriaMap}
                              overallAuditorRemarks={overallAuditorRemarks}
                              remarksByControl={remarksByControl}
                              selectedFiles={selectedFiles}
                              onFileChange={handleFileChange}
                              onRemarksChange={handleRemarksChange}
                              onSave={saveData}
                              onDownload={downloadfile}
                            />
                          </Collapse>
                        ) : null}
                      </Box>
                    );
                  })}
                </Collapse>
              ) : null}
            </Box>
          );
        })}

        {allAuditControlList.length > 0 ? (
          <Grid container justifyContent="center" sx={{ mt: 4 }} spacing={2}>
            <Grid item>
              <Button type="submit" variant="contained" sx={{ maxWidth: "120px" }}>
                Submit
              </Button>
            </Grid>
          </Grid>
        ) : null}
      </Box>
    </FormWrapper>
  );
};

export default AuditorControls;

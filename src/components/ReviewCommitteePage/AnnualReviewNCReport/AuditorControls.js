import React, { useEffect, useState } from "react";
import { Box, Typography, IconButton, Collapse, Table, TableBody, TableCell, TableHead, TableRow, Button, FormControlLabel, Radio, Grid, TextField, Tooltip, InputLabel, Dialog, DialogContent } from "@mui/material";
import NCTableContainer from "../../global/common/NCTableContainer";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AuditControlService from "../../../service/AdminService/AuditControlService";
import showAlert from "../../global/common/MessageBox/AlertService";
import LoaderProgress from "../../global/common/LoaderProgress";
import FormWrapper from "../../global/util/FormWrapper";
import { useParams } from "react-router-dom";
import useAnnualAuditRoute from "../../global/util/useAnnualAuditRoute";
import AuditService from "../../../service/AuditService/AuditService";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { styled } from '@mui/material/styles';
import CloseIcon from "@mui/icons-material/Close";
import MinimumAttempt from "../../../service/AdminService/MinimumAttempt";
import dateFormatter from "../../global/util/DateFormatter";
import AnnualAuditService from "../../../service/AnnualAuditService/AnnualAuditService";
import { approveButton, rejectButton } from '../../global/common/decisionButtonStyles';




const VisuallyHiddenInput = styled('input')({
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: '0',
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0,0,0,0)',
  border: '0',
});

const AuditorControls = () => {
  const { userName: ApplicantUserName } = useAnnualAuditRoute();
  const [open, setOpen] = useState([]);
  const [isLoading, setLoading] = useState(false);
  const [letterUrl, setLetterUrl] = useState(null);
  const [letterOpen, setLetterOpen] = useState(false);

  useEffect(() => () => {
    if (letterUrl) {
      window.URL.revokeObjectURL(letterUrl);
    }
  }, [letterUrl]);

  const handleViewAcceptanceLetter = async () => {
    try {
      setLoading(true);
      const pdfBlob = await AnnualAuditService.getAcceptanceLetterBlob(ApplicantUserName);
      if (letterUrl) {
        window.URL.revokeObjectURL(letterUrl);
      }
      const url = window.URL.createObjectURL(pdfBlob);
      setLetterUrl(url);
      setLetterOpen(true);
    } catch (error) {
      console.error("Error fetching and downloading file:", error);
      showAlert({
        messageTitle: "Error",
        messageContent: "The eSigned Acceptance Letter is not available for this application.",
        confirmText: "Ok",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAcceptanceLetter = async () => {
    try {
      setLoading(true);
      const pdfBlob = await AnnualAuditService.getAcceptanceLetterBlob(ApplicantUserName);
      const url = window.URL.createObjectURL(
        new Blob([pdfBlob], { type: "application/pdf" })
      );
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "AcceptanceLetter.pdf");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error fetching and downloading file:", error);
      showAlert({
        messageTitle: "Error",
        messageContent: "The eSigned Acceptance Letter is not available for this application.",
        confirmText: "Ok",
      });
    } finally {
      setLoading(false);
    }
  };

  const [allAuditControlList, setAllAuditControlList] = useState([]);
  const [fileInputKey3, setFileInputKey3] = useState(Date.now());
  const [radioValue, setRadioValue] = useState({
    compliance: "",
    applicantUserName: ApplicantUserName,
    creteriaId:'',
    remarks:'',
    file3:null,
    isreject: false,  
  });
  const [selectedFiles, setSelectedFiles] = useState([]); // Track files per row

  // Fetching audit control data
  const getAllAuditControl = () => {
    setLoading(true);
    AuditControlService.data(ApplicantUserName)
      .then((response) => {
        setAllAuditControlList(response.data);
      })
      .catch((err) => {
        showAlert({
          messageTitle: 'Error',
          messageContent: 'Error fetching audit control list. Please try again later.',
          confirmText: 'OK',
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    getAllAuditControl();
    getAllRemarksAuditControl();
  }, []);

  const[remarks,setRemarks]=useState([])
   // Fetching audit control data
   const getAllRemarksAuditControl = () => {
    setLoading(true);
    AnnualAuditService.viewRemarks(ApplicantUserName)
      .then((response) => {
        setRemarks(response.data);
      })
      .catch((err) => {
        showAlert({
          messageTitle: 'Error',
          messageContent: 'Error fetching audit control list. Please try again later.',
          confirmText: 'OK',
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  console.log("remarks===>",remarks)

  

  const handleToggle = (index) => {
    setOpen((prev) => {
      const updatedOpen = [...prev];
      updatedOpen[index] = !updatedOpen[index];
      return updatedOpen;
    });
  };

  const [complianceValues, setComplianceValues] = useState([]); // Array to track compliance for each row

const handleRadioChange = (value, controlIndex) => {
  setComplianceValues((prev) => {
    const updatedCompliance = [...prev]; // Create a copy of the previous state
    updatedCompliance[controlIndex] = value; // Set the compliance value for the specific row (controlIndex)

    setRadioValue((prev) => ({
      ...prev,
      compliance: updatedCompliance,
    }));

    return updatedCompliance;
  });
};


  const [errors, setErrors] = useState({});
    const handleChanges = (e, fieldName) => {
        const { value } = e.target;
      
        setRadioValue((prev) => ({
          ...prev,
          remarks: value,
        }));
        // Reset error for the current field
        setErrors((prevErrors) => ({
          ...prevErrors,
          [fieldName]: "",
        }));
      
        // Basic validation
        if (value === "") {
          setErrors((prevErrors) => ({
            ...prevErrors,
            [fieldName]: `${fieldName} cannot be empty`,
          }));
          return;
        }
    }

  // Handle file change for each row
  const handleFileChange = (event, controlIndex) => {
    const selectedFile = event.target.files[0];
    const updatedFiles = [...selectedFiles];
    updatedFiles[controlIndex] = selectedFile; // Track file per row
    setSelectedFiles(updatedFiles);
  };

  console.log("gdhfj===>",radioValue , "uwyeio++++====>",selectedFiles)

// Function to reset the form data
const resetFormData = () => {
  setRadioValue({ compliance: [], applicantUserName: '' }); // Reset the radioValue state
  setSelectedFiles([]); // Clear the selected files array
  console.log("Form data has been reset.");
};

  const saveData = (id) => {
    console.log(`Saving data for control ID: ${id}`);
    
    const formData = new FormData();
    formData.append("controlId", id);
    
    const validCompliance = radioValue.compliance.filter(value => value !== "");

// Append valid values to formData
validCompliance.forEach((value) => {
    formData.append('compliance', value);
});
    
    formData.append("applicantUserName", radioValue.applicantUserName);
    
    selectedFiles.forEach((file) => {
        formData.append(`file`, file);
    });

    const validFiles = fileName.filter(file => file !== "");

    // Append valid files to formData
    validFiles.forEach((file) => {
        formData.append('selectedMultipartFile', file);
    });
    
    // Log formData content
    console.log("FormData content:");
    for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value);
    }

    // Call the API
    AuditService.AuditNCForm(formData)
        .then((response) => {
          //console.log(response.data)
            showAlert({
                messageTitle: 'Success',
                messageContent: response.data,
                confirmText: 'Ok',
            });
            
            // Reset the form values
            resetFormData();
        })
        .catch((err) => {
            const errorMessage = err.response?.data?.message || 'Request failed. Please try again later.';
            showAlert({
                messageTitle: 'Error',
                messageContent: errorMessage,
                confirmText: 'Ok',
            });
        })
        .finally(() => setLoading(false));
};
//temporary state
const [applicantCriteria, setApplicantCriteria] = useState([]);
const[fileName,setFileName]=useState([]);

useEffect(() => {
  getAllCriteria();
}, []);


const getAllCriteria = () => {
  AnnualAuditService.getAllDatas()
    .then((response) => {
      const getAllData = response.data; // Assuming this is the array containing the required data

      setApplicantCriteria(getAllData);

      console.log("getAllData===>", getAllData);
      console.log("allAuditControlList===>", allAuditControlList);


      const emp = [];
const fileNames=[];

const criteriaId=[];

      // Step 1: Iterate over allAuditControlList to filter based on auditControllId
      allAuditControlList?.forEach((criteria) => {
        // Step 2: Check if auditSubCriteria exists and is an array before iterating
        if (criteria?.auditSubCriteria && Array.isArray(criteria?.auditSubCriteria)) {
          criteria?.auditSubCriteria?.forEach((subCriteria) => {
            // Step 3: Iterate over auditParameterPayload
            if (subCriteria?.auditParameterPayload && Array.isArray(subCriteria?.auditParameterPayload)) {
              subCriteria?.auditParameterPayload?.forEach((parameter) => {
                // Step 4: Iterate over auditControlPayload to access auditControllId
                if (parameter?.auditControlPayload && Array.isArray(parameter?.auditControlPayload)) {
                  
                  parameter?.auditControlPayload?.forEach((control) => {
                    // Check if control.auditControllId matches getAllData.auditControlId
                    const matchedControl = getAllData.find(
                      (data) => data.auditControlId === parseInt(control.auditControllId, 10)
                    );

                    

                    if (matchedControl) {
                      // Update the radioValue state with the matched compliance value

                      emp.push(matchedControl.compliance)
                      fileNames.push(matchedControl.document)
                      criteriaId.push(matchedControl.criteriaId)
                      console.log("fileNames=====-==->"+JSON.stringify(fileNames))
                      console.log("fileNames=====-==->"+JSON.stringify(emp))
                      console.log("criteriaId=====-==->"+JSON.stringify(criteriaId))
                    }else{
                      const newObj='';
                      emp.push(newObj)
                      criteriaId.push(newObj)
                      fileNames.push(newObj)
                    }
                  });

                  
                }
              });
            }
          });
        }
      });


      setComplianceValues(emp);
      setRadioValue((prev) => ({
        ...prev,
        compliance: emp,
        creteriaId:criteriaId,
      }));
      setFileName(fileNames)

    })
    .catch((error) => {
      // Handle error if necessary
      console.error("Error fetching data:", error);
    });
};





const [fileName3, setFileName3] = useState('');

const[fileError,setFileError]=useState(" ")
const handleFileChange3 = (e) => {
  const file = e.target.files[0];
  
  if (file) {
    // Check if the file is a PDF
    if (file.type !== "application/pdf") {
      setFileError("Only PDF files are allowed.");
      return;
    }
    
    // Check if the file size exceeds 5 MB
    const maxSizeInMB = 5;
    if (file.size > maxSizeInMB * 1024 * 1024) {
      setFileError(`File size should not exceed ${maxSizeInMB} MB.`);
      return;
    }

    // If valid, update state
    setRadioValue(prevValues => ({
      ...prevValues,
      file3: file
    }));
    setFileName3(file.name);
  } else {
    // Clear state if no file is selected
    setRadioValue(prevValues => ({
      ...prevValues,
      file3: null
    }));
    setFileName3('');
  }
};






const downloadfile = async ( documentTitle) => {
  try {
      // Fetch the file from the server
      const response = await AnnualAuditService.viewDocumentName(documentTitle);

      // Create a blob from the response data
      const blob = new Blob([response.data], { type: response.headers['content-type'] });

      // Create a link element
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);

      // Extract the filename from the Content-Disposition header
      const contentDisposition = response.headers['content-disposition'];

      console.log(JSON.stringify(contentDisposition))

      const filename = documentTitle;

      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
  } catch (error) {
      console.error('Error downloading file:', error);
  }
};

const [auditNCReport,setAuditNCReport]=useState({})
const getAllAuditNCReport = () => {
  setLoading(true);
  AnnualAuditService.auditNCReport(ApplicantUserName)
    .then((response) => {
      setAuditNCReport(response.data);
    })
    .catch((err) => {
      showAlert({
        messageTitle: 'Error',
        messageContent: 'Error fetching audit control list. Please try again later.',
        confirmText: 'OK',
      });
    })
    .finally(() => {
      setLoading(false);
    });
};



const [allMinimumAttemptList, setAllMinimumAttemptsList] = useState([]);

const getAllMinimumAttempt= () => {
    setLoading(true);
    MinimumAttempt.getAllActiveMinimumAttemptList()
        .then((response) => {
            console.log("Fetched Minimum Attempts list:", response.data);
            setAllMinimumAttemptsList(() => {
                return response.data.map((obj, index) => {
                    obj['id'] = index + 1;
                    obj['created'] = dateFormatter(obj.created);
                    obj['updated'] = dateFormatter(obj.updated);
                    return obj;
                });
            });
        })
        .catch((err) => {
            console.error("Error fetching Minimum Attempts list:", err);
        })
        .finally(() => {
            setLoading(false);
        });
};

const [allShortComming, setAllShortComming] = useState([]);
const [applicationReview, setApplicationReview] = useState({});
const getAllShortComming= () => {
    setLoading(true);
    AnnualAuditService.getAllShortComming(ApplicantUserName)
        .then((response) => {
            console.log("Fetched Short Comming list:", response.data);
            setAllShortComming(response.data)
        })
        .catch((err) => {
            console.error("Error fetching Short Comming list:", err);
        })
        .finally(() => {
            setLoading(false);
        });
};

useEffect(() => {
  getAllAuditNCReport();
  getAllMinimumAttempt();
  getAllShortComming();
}, []);

useEffect(() => {
  if (allMinimumAttemptList.length > 0) {
      const counts = {};
      allMinimumAttemptList.forEach((app) => {
          const reviewId = app.applicationAudit; // Adjust according to your data structure
          console.log("reviewId=======>",reviewId);
          setApplicationReview(reviewId);
      });
    
  }
}, [allMinimumAttemptList]);

console.log("allShortComming.length=====>",allShortComming.length)
console.log("allMinimumAttemptList.applicationAudit=====>",applicationReview)
const handleRejectedSubmit = (e) => {
  e.preventDefault();
  if (!radioValue.remarks || radioValue.remarks.trim() === "") {
    setErrors((prevErrors) => ({
      ...prevErrors,
      remarks: "Please enter the remarks",
    }));
  }

  if(   applicationReview <= allShortComming.length)
    {
      radioValue.isreject = true;
    }
  showAlert({
    messageTitle: "Confirm",
    messageContent: "Are you sure you want to submit?",
    confirmText: "Yes",
    closeText: "No",
    fullWidth: true,
    maxWidth: "sm",
    onConfirm: () => handleConfrimSubmit(),
  });
};





const handleConfrimSubmit = () => {
  
  const applicantRemarks=new FormData();
  applicantRemarks.append("remarks",radioValue.remarks);
  applicantRemarks.append("applicantUserName",radioValue.applicantUserName);
  applicantRemarks.append("isreject",radioValue.isreject)
  AnnualAuditService.changeTheStatusRejected(applicantRemarks)
  .then((response) => {
    //console.log(response.data)
      showAlert({
          messageTitle: 'Success',
          messageContent: response.data,
          confirmText: 'Ok',
          onConfirm: () => window.location.href = '/applicationreviewcommittee/ncreport',
      });
      
      // Reset the form values
      resetFormData();
  })
  .catch((err) => {
      const errorMessage = err.response?.data?.message || 'Request failed. Please try again later.';
      showAlert({
          messageTitle: 'Error',
          messageContent: errorMessage,
          confirmText: 'Ok',
      });
  })
  .finally(() => setLoading(false));

}

const handleApprovedSubmit = (e) => {
  e.preventDefault();


  // Validate remarks
  if (!radioValue.remarks || radioValue.remarks.trim() === "") {
    setErrors((prevErrors) => ({
      ...prevErrors,
      remarks: "Please enter the remarks",
    }));
  }
  showAlert({
    messageTitle: "Confirm",
    messageContent: "Are you sure you want to submit?",
    confirmText: "Yes",
    closeText: "No",
    fullWidth: true,
    maxWidth: "sm",
    onConfirm: () => handleSubmit(),
  });
};





const handleSubmit = () => {
  
  const applicantRemarks=new FormData();
  applicantRemarks.append("remarks",radioValue.remarks);
  applicantRemarks.append("applicantUserName",radioValue.applicantUserName);
  AnnualAuditService.changeTheStatusApprove(applicantRemarks)
  .then((response) => {
    //console.log(response.data)
      showAlert({
          messageTitle: 'Success',
          messageContent: response.data,
          confirmText: 'Ok',
          onConfirm: () => window.location.href = '/applicationreviewcommittee/ncreport',
      });
      
      // Reset the form values
      resetFormData();
  })
  .catch((err) => {
      const errorMessage = err.response?.data?.message || 'Request failed. Please try again later.';
      showAlert({
          messageTitle: 'Error',
          messageContent: errorMessage,
          confirmText: 'Ok',
      });
  })
  .finally(() => setLoading(false));

}


  return (
    <>
      <LoaderProgress open={isLoading} />
      <FormWrapper headingText="Review NC Details " wrapperWidth="100%">
        <Box component="form" noValidate>
          <Typography variant="h4" gutterBottom sx={{ color: 'tracker.link' }}>
            3. Detailed Audit Controls
          </Typography>

          {allAuditControlList.map((criteria, criteriaIndex) => (
            <React.Fragment key={`criteria-${criteriaIndex}`}>
              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <Typography variant="h5" sx={{ color: 'tracker.link', flexGrow: 1 }}>
                    {`3.${criteriaIndex + 1}. ${criteria.auditCriteria}`}
                  </Typography>
                  <IconButton onClick={() => handleToggle(criteriaIndex)} sx={{ backgroundColor: 'primary.main', color: "white" }}>
                    {open[criteriaIndex] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                  </IconButton>
                </Box>

                <Collapse in={open[criteriaIndex]}>
                  {criteria.auditSubCriteria?.map((subCriteria, subIndex) => (

                    <React.Fragment key={`subCriteria-${subIndex}`}>
                      <Box sx={{ ml: 2, mt: 1 }}>
                        <Typography variant="h6" sx={{ color: 'tracker.link', mb: 2 }}>
                          {`3.${criteriaIndex + 1}.${subIndex + 1}. ${subCriteria.auditSubCriteria}`}
                        </Typography>
                      </Box>

                      <NCTableContainer columns={8}>
                        <Table>
                          <TableHead>
                            <TableRow sx={{ backgroundColor: "tablecolor.main", color: 'tablecolor.text' }}>
                              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Control No.</TableCell>
                              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Control</TableCell>
                              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Audit Checks</TableCell>
                              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Control Type</TableCell>
                              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>References</TableCell>
                              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Compliance</TableCell>
                              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Document</TableCell>
                              <TableCell sx={{ border: 0.5, fontWeight: "bold" }}>Action</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {subCriteria.auditParameterPayload?.map((parameter, paramIndex) => {

                              return(
                              <React.Fragment key={`parameter-${paramIndex}`}>
                                <TableRow>
                                  <TableCell colSpan={8} sx={{ border: 0.5, fontWeight: "bold" }}>
                                    {parameter.auditParameter}
                                  </TableCell>
                                </TableRow>
                                {parameter.auditControlPayload?.map((control, controlIndex) => {

                                  return(
                                  <TableRow key={`control-${controlIndex}`}>
                                    <TableCell sx={{ border: 0.5 }}>
                                      {`3.${subIndex + 1}.${paramIndex + 1}.${controlIndex + 1}`}
                                    </TableCell>
                                    <TableCell sx={{ border: 0.5 }}>
                                      <div dangerouslySetInnerHTML={{ __html: control.auditControl }} />
                                    </TableCell>
                                    <TableCell sx={{ border: 0.5 }}>
                                      <div dangerouslySetInnerHTML={{ __html: control.auditCheck }} />
                                    </TableCell>
                                    <TableCell sx={{ border: 0.5 }}>{control.controlType}</TableCell>
                                    <TableCell sx={{ border: 0.5 }}>{control.references}</TableCell>
                                    <TableCell sx={{ border: 0.5 }}>

                                      
  <FormControlLabel
    control={
      <Radio
        checked={complianceValues[controlIndex] === "Yes"} // Check if the compliance value for this row is "Yes"
        onChange={() => handleRadioChange("Yes", controlIndex)} // Update the compliance value for this row
        value="Yes" // Set the value for "Yes"
        name={`compliance-${controlIndex}`} // Unique name for each radio group
        disabled
      />
    }
    label="Yes"
  />
  <FormControlLabel
    control={
      <Radio
        checked={complianceValues[controlIndex] === "No"} // Check if the compliance value for this row is "No"
        onChange={() => handleRadioChange("No", controlIndex)} // Update the compliance value for this row
        value="No" // Set the value for "No"
        name={`compliance-${controlIndex}`}
        disabled
      />
    }
    label="No"
  />
  <FormControlLabel
    control={
      <Radio
        checked={complianceValues[controlIndex] === "N/A"} // Check if the compliance value for this row is "N/A"
        onChange={() => handleRadioChange("N/A", controlIndex)} // Update the compliance value for this row
        value="N/A" // Set the value for "N/A"
        name={`compliance-${controlIndex}`}
        disabled
      />
    }
    label="N/A"
  />
</TableCell>

                                    <TableCell sx={{ border: 0.5 }}>
                                      <input type="file" onChange={(event) => handleFileChange(event, controlIndex)}  disabled/>
                                      {/* {<span>{fileName[controlIndex]}</span>} */}

                                      <a 
        onClick={() => downloadfile( fileName[controlIndex])} 
        className="app-link" style={{ textDecoration: 'none' }} // Optional styling
        
    >
        <span>{fileName[controlIndex]}</span>
    </a>
                                    </TableCell>
                                    <TableCell sx={{ border: 0.5 }}>
                                      <Button
                                        variant="contained"
                                        color="primary"
                                        onClick={() => saveData(control.auditControllId)}
                                        disabled // Disable if file is not selected for this row
                                      >
                                        Save
                                      </Button>
                                    </TableCell>
                                  </TableRow>













                                )})}
                              </React.Fragment>









                            )})}
                          </TableBody>
                        </Table>
                      </NCTableContainer>
                    </React.Fragment>
                  ))}
                </Collapse>
              </Box>
            </React.Fragment>
          ))}

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h6" style={{ marginTop: '10px' }}>Auditor Remarks</Typography>
              <TextField
                multiline
                rows={4}
                variant="outlined"
                value={remarks.applicantRemarks	}
                disabled
                fullWidth
             //   onChange={(e) => handleChanges(e, 'remarks')}

                InputProps={{
                  style: {
                    padding: '10px',
                  },
                }}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h6" style={{ marginTop: '10px' }}>Applicant Remarks</Typography>
              <TextField
                multiline
                rows={4}
                variant="outlined"
                fullWidth
                value={auditNCReport.remarks}
                
disabled
                InputProps={{
                  style: {
                    padding: '10px',
                  },
                }}
              />
            </Grid>
          </Grid>
          <Grid container spacing={2} direction="row" alignItems="center">
  <Grid item>
    <Typography variant="h6" >
      Applicant NC Document:
    </Typography>
  </Grid>
  <Grid item>
    <a
      onClick={() => downloadfile(auditNCReport.ncs)}
      className="app-link" style={{ textDecoration: 'none',  }} // Optional styling
    >
      <span>{auditNCReport.ncs}</span>
    </a>
  </Grid>
</Grid>


          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h6" style={{ marginTop: '10px' }}>Auditor Remarks</Typography>
              <TextField
                multiline
                rows={4}
                variant="outlined"
                value={remarks.applicantRemarks	}
                disabled
                fullWidth
             //   onChange={(e) => handleChanges(e, 'remarks')}

                InputProps={{
                  style: {
                    padding: '10px',
                  },
                }}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
            <Grid item>
              <Typography variant="h6" sx={{ mt: 1 }}>
                Acceptance Letter:
              </Typography>
            </Grid>

            <Grid item>
              <Grid container spacing={2} direction="row">
              <Grid item>
                <Button variant="text" color="primary" onClick={handleViewAcceptanceLetter} sx={{ "&:hover": { backgroundColor: "transparent", textDecoration: "none" } }}
                >
                  View
                </Button>
              </Grid>
              <Grid item>
                <Button variant="text" color="primary" onClick={handleDownloadAcceptanceLetter} sx={{ "&:hover": { backgroundColor: "transparent", textDecoration: "none" } }}
                >
                  Download
                </Button>
              </Grid>
              </Grid>
            </Grid>
          </Grid>

          <Dialog open={letterOpen} onClose={() => setLetterOpen(false)} fullWidth maxWidth="md">
              <DialogContent style={{ padding: 0, overflow: "hidden" }}>
                <IconButton
                  aria-label="close"
                  onClick={() => setLetterOpen(false)}
                  style={{ position: "absolute", right: 8, top: 8 }}
                >
                  <CloseIcon />
                </IconButton>
                {letterUrl ? (
                  <div>
                    <iframe
                      src={letterUrl}
                      width="100%"
                      height="600px"
                      style={{ border: "none" }}
                      title="PDF Preview"
                    />
                    <Typography>
                      If the PDF does not display,{" "}
                      <a href={letterUrl} download="AcceptanceLetter.pdf">
                        download it here
                      </a>.
                    </Typography>
                  </div>
                ) : (
                  <Typography>Loading PDF...</Typography>
                )}
              </DialogContent>
            </Dialog>

          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h6" style={{ marginTop: '10px' }}>Reviewer Remarks</Typography>
              <TextField
                multiline
                rows={4}
                variant="outlined"
                fullWidth
               onChange={(e) => handleChanges(e, 'remarks')}

                InputProps={{
                  style: {
                    padding: '10px',
                  },
                }}
              />
            </Grid>
          </Grid>

          <Grid container direction="row" sx={{ mt: 4 }} spacing={2} justifyContent="center" alignItems="center">
                        <Grid item  >
                            <Button type="submit" fullWidth variant="contained" sx={{ ...approveButton, minWidth: 110 }}onClick={handleApprovedSubmit} >
                                Approve
                            </Button>
                        </Grid>
                        <Grid item  >
                            <Button type="button" fullWidth variant="contained" sx={{ ...rejectButton, minWidth: 110 }} onClick={handleRejectedSubmit}>
                            {applicationReview <= allShortComming.length? 'Recommend for Rejection' : 'Rejected'}
                            </Button>
                        </Grid>
                    </Grid>


        </Box>
      </FormWrapper>
    </>
  );
};

export default AuditorControls;

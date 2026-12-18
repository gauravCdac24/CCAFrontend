import React, { useEffect, useState } from 'react';
import { Alert, Box, Grid, Button, Checkbox, Typography, FormControlLabel } from '@mui/material';
import CessationService from '../../../../service/CessationService/CessationService';
import { useNavigate, useParams } from 'react-router-dom';
import { decrypt, encrypt } from '../../../global/util/EncryptDecrypt';
import FormWrapper from '../../../global/util/FormWrapper';
import { useSelector } from 'react-redux';
import LoaderProgress from '../../../global/common/LoaderProgress';
import showAlert from '../../../global/common/MessageBox/AlertService';
import PageActions from '../../../../layout/MainLayout/PageActions';
import { rejectButton } from '../../../global/common/decisionButtonStyles';
import DownloadButton from '../../../global/common/DownloadButton';

const MAX_FILE_SIZE_MB = 5; // Maximum file size in MB

const EditLicenseCessationChecklist = () => {
  const { id } = useParams();
  const cessationAppId = decrypt(id);
  const [isLoading, setLoading] = useState(false);
  const initialChecklist = {
    advertisement: {
      id: 1,
      checked: false,
      file: null,
      error: '',
      label: 'I confirm that I have advertised my intention to cease my license in newspapers.',
    },
    notification: {
      id: 2,
      checked: false,
      file: null,
      error: '',
      label: 'I confirm that I have notified my intention to cease acting as a Certifying Authority to subscribers and Cross Certifying Authorities.',
    },
    noticeSent: {
      id: 3,
      checked: false,
      file: null,
      error: '',
      label: 'I confirm that I have sent notices to the Controller, affected subscribers, and Cross Certifying Authorities digitally and via registered post.',
    },
    certificateRevocation: {
      id: 4,
      checked: false,
      file: null,
      error: '',
      label: 'I confirm that I have revoked all remaining Digital Signature Certificates.',
    },
    disruptionMinimization: {
      id: 5,
      checked: false,
      file: null,
      error: '',
      label: 'I confirm that I have made reasonable efforts to minimize disruption to subscribers and users.',
    },
    recordPreservation: {
      id: 6,
      checked: false,
      file: null,
      error: '',
      label: 'I confirm that I have made arrangements for preserving records for seven years.',
    },
    restitution: {
      id: 7,
      checked: false,
      file: null,
      error: '',
      label: 'I confirm that I have provided reasonable restitution to subscribers for revoked certificates.',
    },
    privateKeyDestruction: {
      id: 8,
      checked: false,
      file: null,
      error: '',
      label: 'I confirm that I will destroy the certificate-signing private key after license expiry and will confirm the date and time of destruction of the private key to the Controller.',
    },
  };

  const [checklist, setChecklist] = useState(initialChecklist);

  const handleCheckboxChange = (key) => (event) => {
    setChecklist((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        checked: event.target.checked ? prev[key].id : false,
      },
    }));
  };

  const[getAllActiveDataForCCAOfficer,setAllActiveDataForCCAOfficer]=useState([]);

  const previewApplication = (cessationAppId) => {

    setLoading(true);
  CessationService.getAllActiveDataForCCAOfficer(cessationAppId)
      .then((response) => {
        setAllActiveDataForCCAOfficer(response.data)
console.log("getAllActiveDataForCCAOfficer-=-=-=-=-=-=->",response.data);
      })
      .catch((err) => {
        showAlert({
          messageTitle: 'Error',
          messageContent: err.response?.data || 'Failed to upload the file. Please try again later.',
          confirmText: 'Ok',
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(()=>{
    if(cessationAppId){
      previewApplication(cessationAppId);
    }
  }, [])


  const handleFileUpload = (key) => (event) => {
    const file = event.target.files[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setChecklist((prev) => ({
          ...prev,
          [key]: { ...prev[key], file: null, error: 'File must be a PDF' },
        }));
        return;
      }
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setChecklist((prev) => ({
          ...prev,
          [key]: { ...prev[key], file: null, error: 'File size must not exceed 5 MB' },
        }));
        return;
      }
      setChecklist((prev) => ({
        ...prev,
        [key]: { ...prev[key], file, error: '' },
      }));
    }
  };

  const validateChecklist = () => {
    let isValid = true;
    const updatedChecklist = { ...checklist };

    Object.keys(updatedChecklist).forEach((key) => {
      if (!updatedChecklist[key].checked) {
        updatedChecklist[key].error = 'This checkbox must be checked.';
        isValid = false;
      }
      if (!updatedChecklist[key].file) {
        updatedChecklist[key].error = updatedChecklist[key].error
          ? `${updatedChecklist[key].error} File is required.`
          : 'File is required.';
        isValid = false;
      }
    });

    setChecklist(updatedChecklist);
    return isValid;
  };

  const handleReset = () => {
    setChecklist(initialChecklist); 
  };


  const handleSubmit = () => {
    const formData = new FormData();
    formData.append("cessationAppId", cessationAppId);
  
    Object.keys(checklist).forEach((key) => {
      const item = checklist[key];
      if (item.checked) {
        // Append key, id, and file for each checked item
        formData.append(`key_${key}`, key); // Append the key
        formData.append(`id_${key}`, item.id); // Append the id
        formData.append(`file_${key}`, item.file); // Append the file
      }
    });
  
    CessationService.editAllData(formData)
      .then((response) => {
        showAlert({
          messageTitle: 'Success',
          messageContent: response.data,
          confirmText: 'Ok',
          closeParent: true,
          onConfirm: () => handleBack()
        });
      })
      .catch((err) => {
        showAlert({
          messageTitle: 'Error',
          messageContent: err.response?.data || 'Failed to upload the file. Please try again later.',
          confirmText: 'Ok',
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };
  
  const [getAllCessationAppUndertakings, setAllCessationAppUndertakings] = useState([]);

  const getAllCessationAppUndertaking = () => {
    setLoading(true);
   
    CessationService.getAllDataByCessationAppId( encrypt(cessationAppId))
        .then((res) => {
         
          setAllCessationAppUndertakings(res.data);
        })
        .catch((err) => {
            console.error(err);
            setAllCessationAppUndertakings(null);
        })
        .finally(() => {
          setLoading(false);
        });
  };
  
  
  useEffect(() => {
    if (cessationAppId) {
        console.log("Triggering fetch for cessation app undertakings.");
        getAllCessationAppUndertaking();
    } else {
        console.warn("Cessation App ID not ready yet.");
    }
  }, [cessationAppId]);


  // Only the documents marked during scrutiny can be replaced, and each of them must be.
  const validateFlaggedDocuments = () => {
    const flaggedIds = new Set(
      (getAllActiveDataForCCAOfficer?.cessationDocument || []).map((doc) => String(doc.undertakingId).trim())
    );
    let isValid = flaggedIds.size > 0;
    const updated = { ...checklist };
    Object.keys(updated).forEach((key) => {
      if (!flaggedIds.has(String(updated[key].id))) {
        return;
      }
      if (!updated[key].checked || !updated[key].file) {
        updated[key] = { ...updated[key], error: 'Tick the item and attach the corrected document.' };
        isValid = false;
      }
    });
    setChecklist(updated);
    return isValid;
  };

  const handleApprove = (e) => {
   
    e.preventDefault(); 
    if (!validateFlaggedDocuments()) {
      return;
    }
  
      showAlert({
        messageTitle: 'Confirm',
        messageContent: 'Are you sure you want to resubmit the corrected documents for the cessation application?',
        confirmText: 'Yes',
        closeText: 'No',
        fullWidth: true,
        maxWidth: 'sm',
        onConfirm: handleSubmit, // On confirmation, trigger handleSubmit
      });
  
  };
  
  const handleDownloadClick = async(id) => {
    console.log(`Downloading document for ID: ${id}`);
    try {
      setLoading(true);
        const response = await CessationService.downloadStepThreeDocument(id);
        const blob = new Blob([response.data], { type: response.headers['content-type'] });
        const link = document.createElement('a');
        link.href = window.URL.createObjectURL(blob);
        const contentDisposition = response.headers['content-disposition'];
        const fileName = contentDisposition 
        ? contentDisposition.split('filename=')[1].replace(/"/g, '')
        : new Date()+".pdf";
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
        setLoading(false);
    } catch (error) {
        console.error('Error downloading file:', error);
        setLoading(false);
    }
  };
  
  const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);
    const navigate = useNavigate();

  const handleBack = () => {
    navigate(`${routeRootPath}/viewlicense`, { replace: true })
  }

  return (
    <>

    <LoaderProgress open={isLoading} />

      <PageActions><Button variant="contained" onClick={handleBack}>
                    Back
                </Button></PageActions>

    <FormWrapper headingText="Edit License Cessation Checklist">
                <Box component="form" noValidate >
                {(() => {
                  const review = (getAllActiveDataForCCAOfficer?.reviewDocument || [])[0];
                  const flaggedCount = (getAllActiveDataForCCAOfficer?.cessationDocument || []).length;
                  return (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        Your cessation application was sent back for correction.
                        {flaggedCount > 0 ? ` Re-upload the ${flaggedCount} marked document(s) below; the others cannot be changed.` : ''}
                      </Typography>
                      {review?.ccaRemarks && (
                        <Typography variant="body2" sx={{ mt: 1 }}><b>Remarks by CCA:</b> {review.ccaRemarks}</Typography>
                      )}
                      {review?.remarks && (
                        <Typography variant="body2" sx={{ mt: 1 }}><b>Remarks by O/o CCA:</b> {review.remarks}</Typography>
                      )}
                    </Alert>
                  );
                })()}
                <Grid container spacing={2}>
  {Object.keys(checklist).map((key) => {
    const item = checklist[key];
    const cessationDocuments = getAllActiveDataForCCAOfficer?.cessationDocument || [];
    console.log("cessationDocuments-=-=-=-=-=->", cessationDocuments);

    const relatedUndertaking = cessationDocuments.filter(
      (undertaking) => String(undertaking.undertakingId).trim() === String(item.id).trim()
    );

    console.log("relatedUndertaking-=-=-=-=-=->", relatedUndertaking);
    console.log("String(item.id)-=-=-=-=-=->", item.id);

    const isDisabled = relatedUndertaking.length === 0;

    const relatedUndertakings = getAllCessationAppUndertakings.filter(
      (undertaking) => undertaking.undertakingId === String(item.id)
    );

    return (
      <Grid item xs={12} key={item.id}>
        <Box display="flex" alignItems="center" justifyContent="space-between" flexWrap="wrap">
          <FormControlLabel
            control={
              <Checkbox
                checked={isDisabled || !!item.checked}
                onChange={handleCheckboxChange(key)}
                disabled={isDisabled}
              />
            }
            label={item.label}
            sx={{
              color: isDisabled ? 'gray' : 'inherit',
              marginRight: '16px',
            }}
          />
          <Box sx={{ marginRight: '16px', flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Button
              variant="outlined"
              component="label"
              disabled={isDisabled}
            >
              Attach File
              <input type="file" hidden accept="application/pdf,.pdf" onChange={handleFileUpload(key)} />
            </Button>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, whiteSpace: 'nowrap' }}>
              PDF only, max {MAX_FILE_SIZE_MB} MB
            </Typography>
          </Box>
          {item.file && (
            <Typography variant="body2" sx={{ marginRight: '16px' }}>
              {item.file.name}
            </Typography>
          )}
          {item.error && (
            <Typography variant="body2" color="red" sx={{ marginRight: '16px' }}>
              {item.error}
            </Typography>
          )}
          <Box>
            {relatedUndertakings.length > 0 ? (
              <DownloadButton onClick={() => handleDownloadClick(relatedUndertakings[0].appUndertakingId)}>Download Document</DownloadButton>
            ) : (
              <Typography variant="body2" color="textSecondary">
                No Document Available
              </Typography>
            )}
          </Box>
        </Box>
      </Grid>
    );
  })}
</Grid>


      <Grid container direction="row" sx={{ mt: 4 }} spacing={2} justifyContent="center" alignItems="center">
    <Grid item>
        <Button 
            type="submit" 
            variant="contained" 
            sx={{ minWidth: 110, height: '40px' }} 
            onClick={handleApprove}
            aria-label=" Submit"
        >
          Submit
        </Button>
    </Grid>
    <Grid item>
        <Button 
            type="button" 
            variant="contained" 
            sx={{ ...rejectButton, minWidth: 110 }} 
            aria-label="Reset"
            onClick={handleReset}
        >
           Reset
        </Button>
    </Grid>
</Grid>
    </Box>
    </FormWrapper>
    </>
  );
};

export default EditLicenseCessationChecklist;

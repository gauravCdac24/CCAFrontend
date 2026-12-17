import React, {useEffect, useState } from 'react';
import { Grid, Typography, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextareaAutosize, TextField, Divider, FormControlLabel, Checkbox, FormHelperText, Collapse, IconButton, Tabs, Tab, AppBar, Button } from '@mui/material';
import ESPApplicationService from '../../../../../service/ESPApplicationService/ESPApplicationService';
import { decrypt } from '../../../../global/util/EncryptDecrypt';
import LoaderProgress from '../../../../global/common/LoaderProgress';
import ESignAPIVersionMasterService from '../../../../../service/AdminService/ESignAPIVersionMasterService';
import { ErrorMessage } from '../../../../global/common/MessageBox/ShowCustomMessage';
import showAlert from '../../../../global/common/MessageBox/AlertService';
import Captcha from '../../../../global/util/Captcha';
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import {timeStampToDate} from '../../../../global/util/TimestampConverter';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import dateFormatter from '../../../../global/util/DateFormatter';
import ValidatePattern from '../../../../global/util/ValidatePattern';
import { correctionItems } from '../../../../licensee/pages/ESPApplication/correctionItems';
import PageActions from '../../../../../layout/MainLayout/PageActions';
import { approveButton, rejectButton } from '../../../../global/common/decisionButtonStyles';
import DownloadButton from '../../../../global/common/DownloadButton';

const errorMsg = {

  remarks: {
    blank: "Kindly provide your remarks.",
    format: "Only alphabets, numbers and the characters ,./ are allowed",
    length: "Minimum 3 characters and Maximum 500 characters are allowed."
  },

  captchaError: {
      blank: "Please enter captcha."
  },
};


const ViewESPApplication = () => {

    const [filteredAPIVersion, setFilteredAPIVersion] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [applicationObj, setApplicationObj] = useState({});
    const [formError, setFormError] = useState({});
    const [captchaText, setCaptchaText] = useState('');
    const [captchaInput, setCaptchaInput] = useState('');
    const [previousReviewData, setPreviousReviewData] = useState([]);
    const [collapseItem, setCollapseItem] = useState([]);
    const [remarks, setRemarks] = useState('');
    const [itemsToCorrect, setItemsToCorrect] = useState({});
    const [isRejecting, setIsRejecting] = useState(false);
    
    const {id} = useParams();
    const routeRootPath = useSelector((state) => state.jwtAuthentication.rolePath);
    const navigate = useNavigate();
  

    const validateForm = (isReject) => {

      const error = {};

      if (!captchaInput) {
        error.captcha = errorMsg.captchaError.blank;
    }

      if(!remarks.trim()){
        error.remarks = errorMsg.remarks.blank;
      }else if (!/^[A-Za-z0-9,./ ]+$/.test(remarks)) {
        error.remarks = errorMsg.remarks.format;
      }else if(remarks.trim().length < 3 || remarks.trim().length > 500){
        error.remarks = errorMsg.remarks.length;
      }

      if (isReject && !Object.values(itemsToCorrect).some(Boolean)) {
        error.items = 'Please select at least one item the licensee has to correct.';
      }

    return error;

    }


    const handleConfirmSubmit = (isReject) => {

      setIsLoading(true);

      const request = isReject
        ? ESPApplicationService.rejectForeSignGoLive(decrypt(id), remarks.trim(), itemsToCorrect)
        : ESPApplicationService.approveForeSignGoLive(decrypt(id), remarks.trim());

      request
      .then((response)=>{

        // back

        showAlert({
          messageTitle: 'Success',
          messageContent: isReject ? 'ESP Application Rejected and Sent Back to Licensee Successfully.' : 'ESP application approved by CCA successfully.',
          confirmText: 'Ok',
          enableHeaderCloseBtn:false,
          disableOutsideKeyDown:true,
          closeParent: true,
          onConfirm: ()=>handleBack()
      })

      })
      .catch((err)=>{

        const message = typeof err?.response?.data === 'string' && err.response.data
          ? err.response.data
          : 'Unable to submit, try again.';

        showAlert({
          messageTitle: 'Error',
          messageContent: message,
          confirmText: 'Ok',
      })

      })
      .finally(()=>{
        setIsLoading(false);
      })

    }

    // validate form

    const submitDecision = (isReject) => {

      // The first click on Reject only asks which items have to be corrected
      if (isReject !== isRejecting) {
        setIsRejecting(isReject);
        setItemsToCorrect({});
        setFormError({});
        if (isReject) return;
      }

      const errors = validateForm(isReject);

      if (Object.keys(errors).length === 0) {
          setFormError({});

          if (captchaInput === captchaText) {

              showAlert({
                  messageTitle: 'Confirm',
                  messageContent: isReject
                    ? 'Are you sure, you want to reject this application and send it back to the licensee?'
                    : 'Are you sure, you want to submit?',
                  confirmText: 'Yes',
                  closeText: 'No',
                  onConfirm: ()=>handleConfirmSubmit(isReject)
              })

              
          }else{
              showAlert({
                  messageTitle: 'Error',
                  messageContent: 'Invalid Captcha',
                  confirmText: 'Ok',
              })
          }
      } else {
          setFormError(errors);
      }

    }

 
    const previewApplication = (id) => {

      setIsLoading(true);
  
      ESPApplicationService.viewESPApplication(id)
      .then(response=>{
        setApplicationObj(response.data);


          ESignAPIVersionMasterService.getAllAPIVersion()
            .then((data)=>{
              
              setFilteredAPIVersion(()=>{
                const filterObj = data.data.filter((e)=>e.esignApiVerId === parseInt(decrypt(response.data.esignAPIVersion.esignAPIVerId)))[0]
                return filterObj;
              })



                ESPApplicationService.previousReviewData(id)
                  .then((response) => {
                    
                    const updatedData = response.data.map((item) => {
                      const filteredAPI = data.data.filter(
                        (e) => e.esignApiVerId === parseInt(decrypt(item.previousData.esignAPIVersion.esignAPIVerId))
                      )[0];
              
                      return {
                        ...item,
                        previousData: {
                          ...item.previousData,
                          esignAPIVersion: {
                            ...item.previousData.esignAPIVersion,
                            filteredAPI: filteredAPI
                          },
                        },
                      };
                    });
          
                   
              
                    
                    const updatedValue = new Array(updatedData.length).fill(false);
                    

                    setPreviousReviewData(updatedData);
                    setCollapseItem(updatedValue);
                  })
                  .catch((err) => {
                    console.error('Error fetching previous review data:', err);
                    
                  })
                  
              
            })
            .catch((err)=>{

            })
            .finally(()=>{
                
            })


      })
      .catch((err)=>{
          ErrorMessage("Error", "Unable to preview application, Try Again.");
          return;
      })
      .finally(()=>{
          setIsLoading(false);
      })
    }

  const downloadDocument = async (id, type) =>{
    try {
      setIsLoading(true);
      const response = await ESPApplicationService.downloadStepTwoDocument(id, type);
      const blob = new Blob([response.data], { type: response.headers['content-type'] });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      const contentDisposition = response.headers['content-disposition'];
      const fileName = contentDisposition 
      ? contentDisposition.split('filename=')[1].replace(/"/g, '')
      : type+".pdf";
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      setIsLoading(false);
  } catch (error) {
      setIsLoading(false);
      console.error('Error downloading file:', error);
      
  }
  }


const downloadFiles = async (id) => {
  try {
      setIsLoading(true);
      const response = await ESPApplicationService.downloadStepThreeDocument(id);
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
      setIsLoading(false);
  } catch (error) {
      console.error('Error downloading file:', error);
      setIsLoading(false);
  }
}

useEffect(()=>{

  if(id){
    previewApplication(decrypt(id));
  }else{
    navigate(`${routeRootPath}/espapprecommended`, { replace: true })
  }


}, [])


const handleBack = () => {
  navigate(`${routeRootPath}/espapprecommended`, { replace: true })
}

  return (
   <>
      <LoaderProgress open={isLoading} />

      <PageActions><Button variant="contained" onClick={handleBack}>
                    Back
                </Button></PageActions>

    {

      previousReviewData.map((element, index)=>(
      
        <Box sx={{ mb: 1, pb: 2, color: 'primary.text' }} key={index}>

        <Box sx={{ display: "flex", 
                   alignItems: "center", 
                   backgroundColor: "primary.main", p:1, 
                   borderRadius: '5px',
                   boxShadow: 'rgba(0, 0, 0, 0.12) 0px 1px 3px, rgba(0, 0, 0, 0.24) 0px 1px 2px;', cursor: 'pointer'}}
                   
                   onClick={() =>
                    setCollapseItem((prev) => {
                      const newCollapseItem = [...prev]; 
                      newCollapseItem[index] = !newCollapseItem[index]; 
                      return newCollapseItem; 
                    })
                  }

                   >
                      <Typography variant="h6" sx={{flexGrow: 1 }}>
                        Reviewed on {dateFormatter(element.reviewESPApp.created)}
                      </Typography>
                      <IconButton 
                        
                      sx={{ backgroundColor: "transparent",
                        '&:hover': {
                            backgroundColor: "transparent"
                          },
                          fontSize: '20px',
                          color: 'primary.text'
                      }}>
                        {collapseItem[index] ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                      </IconButton>

                    
        </Box>

        <Collapse in={collapseItem[index]} sx={{pl: 1, pr: 1, backgroundColor: 'formcolor.main', color: 'bodycolor.text'}}>
        

          <Grid container sx={{mt : 2}}>
                  <Grid item xs={6}>
                    <Typography variant="h6" fontWeight="bold" >1. Purpose</Typography>
                  </Grid>
                  <Grid item xs={4}>
                    {element?.previousData?.purpose}
                  </Grid>
                  <Grid item xs={2}>
                        <FormControlLabel
                              control={
                                <Checkbox
                                  name="purpose"
                                  checked={element.reviewESPApp.purpose}  
                                  disabled={true}
                                />
                              }
                              
                            />
                      </Grid>
                </Grid>


        <Grid container>
            <Grid item xs={6} sx={{mt: 1}}>
              <Typography variant="h6" fontWeight="bold">2. eKYC Mode(s)</Typography>
            </Grid>
            <Grid item xs={4}>

            </Grid>
            <Grid item xs={2}>
              <FormControlLabel
                    control={
                      <Checkbox
                        name="ekycMode"
                        checked={element.reviewESPApp.ekycMode}  
                        
                        disabled={true}
                      />
                    }
                    
                  />
            </Grid>
          </Grid>
          
      
          <Grid container mt={2}>
            <Grid item xs={12}>
            <TableContainer>
                <Table sx={{ border:  0.5, borderColor: 'grey.500' }}>
                  <TableHead>
                      <TableRow sx={{backgroundColor:"tablecolor.main", color: "tablecolor.text"}}>
                        <TableCell sx={{ border:  0.5, borderColor: 'grey.500', fontWeight: 'bold', padding: 1, width: '60px', color: 'inherit' }}>Sl. No.</TableCell>
                        <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold', padding: 1, color: 'inherit' }}>eKYC Mode</TableCell>
                        <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold', padding: 1, color: 'inherit' }}>eKYC Approval</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                      {element?.previousData?.ekycModes && element?.previousData?.ekycModes.map((item, index) => (
                        <TableRow key={index}>
                          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', padding: 1, color: 'inherit' }}>{index+1}</TableCell>
                          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', padding: 1, color: 'inherit' }}>{item.ekycModeTitle}</TableCell>
                          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', padding: 1, color: 'inherit' }}>{(item.fileName && item.isApprovalRequired == true)?<DownloadButton onClick={()=>downloadDocument(item.ekycModeId, "eKYCApproval")} /> : "Not Required"}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
              </TableContainer>
            </Grid>
          </Grid>

      <Grid container sx={{mt : 2}}>
        <Grid item xs={6}>
          <Typography variant="h6" fontWeight="bold" >3. Cover Letter</Typography>
        </Grid>
        <Grid item xs={4}>
          <DownloadButton onClick={()=>downloadDocument(decrypt(element.previousData.coverLetterId), "CoverLetter")} />
        </Grid>
        <Grid item xs={2}>
              <FormControlLabel
                    control={
                      <Checkbox
                        name="coverLetter"
                        checked={element.reviewESPApp.coverLetter}  
                        
                        disabled={true}
                      />
                    }
                    
                  />
            </Grid>
      </Grid>

      <Grid container sx={{mt : 2}}>
        <Grid item xs={6}>
          <Typography variant="h6" fontWeight="bold" >4. eSign API Version</Typography>
        </Grid>
        <Grid item xs={4}>
          
        </Grid>
        <Grid item xs={2}>
              <FormControlLabel
                    control={
                      <Checkbox
                        name="esignAPIVersion"
                        checked={element.reviewESPApp.esignAPIVersion}  
                        
                        disabled={true}
                      />
                    }
                    
                  />
            </Grid>
      </Grid>

      <Grid container mt={2}>
            <Grid item xs={12}>
            <TableContainer>
                <Table sx={{ border:  0.5, borderColor: 'grey.500' }}>
                  <TableHead>
                      <TableRow sx={{backgroundColor:"tablecolor.main", color: "tablecolor.text"}}>
                        <TableCell sx={{ border:  0.5, borderColor: 'grey.500', fontWeight: 'bold', padding: 1, width: '60px', color: 'inherit' }}>Sl. No.</TableCell>
                        <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold', padding: 1, color: 'inherit' }}>API Specification</TableCell>
                        <TableCell sx={{ border: 0.5, borderColor: 'grey.500', fontWeight: 'bold', padding: 1, color: 'inherit' }}>API Version</TableCell>
                      </TableRow>
                    </TableHead>

                    <TableBody>
                        <TableRow>
                          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', padding: 1, color: 'inherit' }}>{"1"}</TableCell>
                          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', padding: 1, color: 'inherit' }}>{element?.previousData?.esignAPIVersion?.filteredAPI?.esignApiSpecId?.apiSpecification}</TableCell>
                          <TableCell sx={{ border: 0.5, borderColor: 'grey.500', padding: 1, color: 'inherit' }}>{element?.previousData?.esignAPIVersion?.filteredAPI?.apiVersion}</TableCell>
                        </TableRow>
                    </TableBody>
                  </Table>
              </TableContainer>
            </Grid>
          </Grid>

          <Grid container sx={{mt : 2}}>
          <Grid item xs={6}>
            <Typography variant="h6" fontWeight="bold" >5. Audit Report</Typography>
          </Grid>
          <Grid item xs={4}>
            <DownloadButton onClick={()=>downloadFiles(decrypt(element.previousData.auditReportId))} />
          </Grid>
          <Grid item xs={2}>
              <FormControlLabel
                    control={
                      <Checkbox
                        name="esignAPIVersion"
                        checked={element.reviewESPApp.auditReport}  
                        disabled={true}
                      />
                    }
                    
                  />
            </Grid>
        </Grid>

        <Grid container sx={{mt : 2}}>
          <Grid item xs={6}>
            <Typography variant="h6" fontWeight="bold" >6. CPS Document</Typography>
          </Grid>
          <Grid item xs={4}>
            <DownloadButton onClick={()=>downloadFiles(decrypt(element.previousData.cpsDocumentId))} />
          </Grid>
          <Grid item xs={2}>
              <FormControlLabel
                    control={
                      <Checkbox
                        name="esignAPIVersion"
                        checked={element.reviewESPApp.cpsDocument}  
                        
                        disabled={true}
                      />
                    }
                    
                  />
            </Grid>
        </Grid>

        

        <Divider sx={{mt: 2}}/>

        <Grid container sx={{mt : 2}}>
          <Grid item xs>
            <Typography variant="h6" fontWeight="bold" >Remarks By O/o CCA</Typography>
          </Grid>
        </Grid>

        <Grid container sx={{mt : 2}}>
          <Grid item xs={12} sm>
          <TextField
              multiline
              rows={3}
              sx={{
                width: '100%',
                "& .MuiInputBase-input .Mui-disabled": {
                  color: "#FFFFFF !important", 
                },
                
              }}
              disabled={true}
              value={element.reviewESPApp.remarks}
            />

          </Grid>
        </Grid>

        { element.reviewESPApp.ccaRemarks && (
          <>

          <Grid container sx={{mt : 2}}>
          <Grid item xs>
            <Typography variant="h6" fontWeight="bold" >Remarks by CCA</Typography>
          </Grid>
        </Grid>

        <Grid container sx={{mt : 2}}>
          <Grid item xs={12} sm>
          <TextField
              multiline
              rows={3}
              sx={{
                width: '100%',
                "& .MuiInputBase-input .Mui-disabled": {
                  color: "#FFFFFF !important", 
                },
                
              }}
              disabled={true}
              value={element.reviewESPApp.ccaRemarks}
            />

          </Grid>
        </Grid>
        </>
        )
        }

        </Collapse>
      </Box>
    ))
  }

        <Grid container sx={{mt : 2}}>
          <Grid item xs>
            <Typography variant="h6" fontWeight="bold" >Remarks by CCA (Only alphabets, numbers and the characters ,./ are allowed, with a minimum of 3 and maximum of 500 characters.)</Typography>
          </Grid>
        </Grid>

        <Grid container sx={{mt : 2}}>
          <Grid item xs={12} sm>
            <TextField
              multiline
              rows={3}
              sx={{ width: '100%' }}
              onChange={(e) => setRemarks(e.target.value)}
              onKeyDown={(e) => ValidatePattern(e, /^[A-Za-z0-9,./ ]+$/)}
              value={remarks}
              placeholder="Write your remarks..."
              inputProps={{ maxLength: 500 }}
            />
          </Grid>
        </Grid>

        {formError.remarks && (
            <FormHelperText error>{formError.remarks}</FormHelperText>
        )}

        <Box sx={{textAlign: 'right', mt:1}}>Characters: {remarks.length}</Box>

        {isRejecting && <Box component="fieldset" sx={{ m: 0, mt: 2, p: 2, minWidth: 0, border: 1, borderColor: formError.items ? 'error.main' : 'tablecolor.border', borderRadius: '8px' }}>
          <Box component="legend" sx={{ px: 1, fontWeight: 700 }}>Select the items to be corrected by the licensee, then click Reject Application again<span className="req-asterisk">*</span></Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2 }}>
            {correctionItems.map(([name, label], index) => (
              <FormControlLabel
                key={name}
                label={label}
                control={
                  <Checkbox
                    autoFocus={index === 0}
                    checked={Boolean(itemsToCorrect[name])}
                    onChange={(e) => setItemsToCorrect((prev) => ({ ...prev, [name]: e.target.checked }))}
                  />
                }
              />
            ))}
          </Box>
          {formError.items && <FormHelperText error role="alert" sx={{ mx: 0 }}>{formError.items}</FormHelperText>}
        </Box>}

<><Grid container sx={{mt: 2, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
          <Grid item>
            <Captcha setCaptcha={setCaptchaText}
                            setCaptchaInput={setCaptchaInput}
                            captchaInput={captchaInput}
                            captchaError={!!formError.captcha}
                            captchaErrorMsg={formError.captcha} />
          </Grid>
        </Grid>

        

       </>

        <Grid container direction="row" sx={{ mt: 4}} spacing={2} justifyContent="center" alignItems="center">
                                        <Grid item  >
                                            <Button type="button" fullWidth variant="contained" sx={{ ...approveButton, maxWidth: '200px' }} onClick={() => submitDecision(false)}>
                                                Approve Application
                                            </Button>
                                        </Grid>
                                        <Grid item  >
                                            <Button type="button" fullWidth variant="contained" sx={{ ...rejectButton, maxWidth: '200px' }} onClick={() => submitDecision(true)}>
                                                Reject Application
                                            </Button>
                                        </Grid>
                                       
        </Grid>
   
</>
  );
};

export default ViewESPApplication;

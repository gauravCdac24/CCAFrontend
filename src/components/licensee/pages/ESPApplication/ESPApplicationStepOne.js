import { Box, Button, Checkbox, FormControl, FormControlLabel, FormGroup, FormHelperText, Grid, InputLabel, MenuItem, Radio, RadioGroup, Select, Typography } from "@mui/material";
import EKYCModeService from "../../../../service/AdminService/EKYCModeService";
import LoaderProgress from "../../../global/common/LoaderProgress";
import { useEffect, useState } from "react";
import ESPApplicationService from "../../../../service/ESPApplicationService/ESPApplicationService";
import LicenseIssuanceService from "../../../../service/LicenseIssuanceService/LicenseIssuanceService";
import showAlert from "../../../global/common/MessageBox/AlertService";

const MIN_EKYC_MODES = 2;

const errorMsg = {
    ekycMode: {
        blank: "Please select at least two eKYC modes.",
    },
    purpose:{
        blank: "Please select the purpose."
    }
};


const ESPApplicationStepOne = ({handleNext, handleBack}) => {

    const [formValues, setFormValues] = useState({
        ekycMode:[],
        ekycModeTitles:[],
        purpose:''
    });
    const [formErrors, setFormErrors] = useState({});

    const [eKYCModeList, setEKYCModeList] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [licenseDetails, setLicenseDetails] = useState({});
    const [reviewData, setReviewData] = useState({purpose: true, ekycMode: true});


    const getReviewData = () => {

        setIsLoading(true);
  
        ESPApplicationService.underReviewDataByUsername()
          .then((response)=>{
            setReviewData(response.data);
          })
          .catch((err)=>{
            
          })
          .finally(()=>{
            setIsLoading(false);
          })
  
      }

    const getAlleKYCMode = () =>{

        setIsLoading(true);

        EKYCModeService.getAllEKYCMode()
        .then((response)=>{
            setEKYCModeList(response.data);
        })
        .catch((err)=>{

        })
        .finally(()=>{
            setIsLoading(false);
        })

    }


const handlePurposeChange = (event) => {
    setFormValues({
      ...formValues, 
      purpose: event.target.value, 
    });
  };


    const handleInputChange = (value, valuetitle) => {        

        const ekycmode = [...(formValues.ekycMode || [])];
        const ekycmodetitles = [...(formValues.ekycModeTitles || [])];

        const ekycModeIndex = ekycmode.indexOf(value);
        const ekycModeTitleIndex = ekycmodetitles.indexOf(valuetitle);

        if(ekycModeIndex === -1){
            ekycmode.push(value);
            ekycmodetitles.push(valuetitle);
        }else{
            ekycmode.splice(ekycModeIndex, 1);
            ekycmodetitles.splice(ekycModeTitleIndex, 1);
        }

        const nextValues = {
                ...formValues,
                ekycMode: ekycmode,
                ekycModeTitles: ekycmodetitles
        };

        setFormValues(nextValues);
        setFormErrors(validateForm(nextValues));

    };

    const validateForm = (values = formValues) => {
        const errors = {};
        const selectedModes = values.ekycMode || [];

        if(selectedModes.length < MIN_EKYC_MODES){
            errors.ekycMode = errorMsg.ekycMode.blank;
        } 
        if(!values.purpose){
            errors.purpose = errorMsg.purpose.blank;
        }

        
        return errors;
    };

    const getLicenseDetailsByUsername = () => {

        setIsLoading(true);
        LicenseIssuanceService.getLicenseDetails()
        .then((res)=>{
            setLicenseDetails(res.data)
        })
        .catch((err)=>{
        
        })
        .finally(()=>{
            setIsLoading(false);
        })


    }

    const getFirstStepData = () => {

        setIsLoading(true);

        ESPApplicationService.getFirstStepData()
        .then((response)=>{
            const data = response.data || {};
            setFormValues({
                ekycMode: data.ekycMode || [],
                ekycModeTitles: data.ekycModeTitles || [],
                purpose: data.purpose || '',
            });
        })
        .catch((err)=>{

        })
        .finally(()=>{
            setIsLoading(false);
        })

        

    }

    useEffect(()=>{
        getLicenseDetailsByUsername();
        getFirstStepData();
       
    },[])

    const handleFormSubmit = (e) => {
        e.preventDefault();

        const errors = validateForm();

        

        if (Object.keys(errors).length === 0) {
            setFormErrors({});

            setIsLoading(true);

            //save details
            ESPApplicationService.saveStepOne(formValues.purpose, formValues.ekycMode, licenseDetails.licenseId)
            .then((response)=>{

                

                showAlert({
                    messageTitle: 'Alert',
                    messageContent: 'Selected eKYC Mode saved successfully.',
                    enableHeaderCloseBtn: false,
                    disableOutsideKeyDown: true,
                    confirmText: 'Ok',
                    onConfirm: ()=>handleNext()
                })

            })
            .catch((err)=>{

                

                showAlert({
                    messageTitle: 'Error',
                    messageContent: 'Not Saved, Try Again.',
                    enableHeaderCloseBtn: false,
                    disableOutsideKeyDown: true,
                    confirmText: 'Ok',
                })

            })
            .finally(()=>{
                setIsLoading(false);
            })
        }
        else {
            
            setFormErrors(errors);
        }

    }

    const downloadCoverLetter = async () => {
        if (!formValues.purpose) {
            setFormErrors((prev) => ({ ...prev, purpose: errorMsg.purpose.blank }));
            return;
        }

        if ((formValues.ekycMode || []).length < MIN_EKYC_MODES) {
            setFormErrors((prev) => ({ ...prev, ekycMode: errorMsg.ekycMode.blank }));
            return;
        }

        try {
            setIsLoading(true);
            const response = await ESPApplicationService.downloadCoverLetter(formValues);

            if (response.data?.type && response.data.type.includes('application/json')) {
                const errorText = await response.data.text();
                throw new Error(errorText || 'Error in downloading cover letter.');
            }

            const blob = new Blob([response.data], { type: response.headers['content-type'] || 'application/pdf' });
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            link.setAttribute('download', 'ESP Cover Letter.pdf');
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(link.href);
        } catch (error) {
            console.error('Error downloading file:', error);
            showAlert({
                messageTitle: 'Error',
                messageContent: 'Unable to download cover letter. Please select purpose and eKYC mode(s), then try again.',
                enableHeaderCloseBtn: false,
                disableOutsideKeyDown: true,
                confirmText: 'Ok',
            });
        } finally {
            setIsLoading(false);
        }

    }


    useEffect(()=>{
        getAlleKYCMode();
        getReviewData();
    },[])

    return (
        <>
            <LoaderProgress open={isLoading} />

            <Box component='form' noValidate onSubmit={handleFormSubmit}>
            
            <Grid item xs={12} sm>
                <InputLabel shrink={false} htmlFor={"purpose"}>
                    <Typography variant='body1'><b>1. Select the Purpose<span className="req-asterisk">*</span></b></Typography>
                </InputLabel>

                <RadioGroup
                            row
                            name="purpose"
                            value={formValues.purpose} 
                            onChange={handlePurposeChange} 
                          
                        >
                            <FormControlLabel
                            value="Internal"
                            control={<Radio />}
                            label="Internal"
                            disabled={!reviewData?.purpose}
                            />
                            <FormControlLabel
                            value="External"
                            control={<Radio />}
                            label="External"
                            disabled={!reviewData?.purpose}
                            />
                        </RadioGroup>

                        {formErrors.purpose && (
                        <FormHelperText error sx={{ml:0, mt: 2}}>{formErrors.purpose}</FormHelperText>
                    )}

            </Grid>



            <Grid container spacing={2} direction="row" sx={{mt:1}}>

          
                <Grid item xs={12} sm>

                    <InputLabel shrink={false} htmlFor={"ekycMode"}>
                        <Typography variant='body1'><b>2. Select eKYC Mode(s)<span className="req-asterisk">*</span></b></Typography>
                    </InputLabel>

                    <FormControl variant="outlined" size="small" sx={{  mt: 1, width: '100%' }}>


                        <FormGroup>

                        {eKYCModeList.length>0 && eKYCModeList.filter((item) => item.status === 'Active' || (formValues.ekycMode || []).includes(item.ekycModeId)).map((item, index)=>(

                            <FormControlLabel
                                key={index}
                                control={
                                    <Checkbox   checked={(formValues.ekycMode || []).includes(item.ekycModeId)} 
                                                onChange={()=>handleInputChange(item.ekycModeId, item.ekycModeTitle)} 
                                                name="ekycMode" sx={{color: 'inherit'}} disabled={!reviewData?.ekycMode}/>
                                }
                                label={item.ekycModeTitle}
                                sx={{width: 'auto', backgroundColor: (index%2===0) ?'checkboxbg.main': '', borderRadius: '3px'}}
                                />

                            ))}

                        </FormGroup>

                        {formErrors.ekycMode && (
                        <FormHelperText error sx={{ml:0, mt: 2}}>{formErrors.ekycMode}</FormHelperText>
                    )}
                    </FormControl>
                    </Grid>
                </Grid>

               
                        <Box  sx={{ display: 'flex', justifyContent:'space-between', mt: 3 ,ml:1, mr: 1}}>
                            <Box>
                                <Typography variant="body1"><b>3. Download Cover Letter</b></Typography>
                            </Box>
                            <Box>
                                <Button type="button" color="primary" onClick={downloadCoverLetter} disabled={(formValues.ekycMode || []).length < MIN_EKYC_MODES || !formValues.purpose}>
                                        Download
                                </Button>

                            </Box>
                        </Box>
                  


                    <Box sx={{ display: 'flex', justifyContent:'space-between', mt: 3 ,ml:1}}>
                                 <Button
                                    sx={{ mr: 1, backgroundColor: 'primary.main', color: 'primary.contrastText' }}
                                    variant="contained"
                                    disabled   
                                >
                                    Back
                                </Button> 
                                <Button
                                    type="submit"
                                    variant="contained"
                                    color="primary"
                                >
                                    Save & Next
                            </Button>

                    </Box>


            </Box>
        </>
    )
}

export default ESPApplicationStepOne;
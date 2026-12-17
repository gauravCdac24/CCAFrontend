import { Box, Button, Checkbox, FormControlLabel, Radio, RadioGroup } from "@mui/material";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import EKYCModeService from "../../../../service/AdminService/EKYCModeService";
import LoaderProgress from "../../../global/common/LoaderProgress";
import { useEffect, useState } from "react";
import ESPApplicationService from "../../../../service/ESPApplicationService/ESPApplicationService";
import LicenseIssuanceService from "../../../../service/LicenseIssuanceService/LicenseIssuanceService";
import showAlert from "../../../global/common/MessageBox/AlertService";
import { optionGrid, outlinedButton, Section, StepFooter } from "./espFormParts";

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
    setFormErrors((prev) => ({ ...prev, purpose: '' }));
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
        setFormErrors((prev) => ({ ...prev, ekycMode: validateForm(nextValues).ekycMode }));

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
                    messageTitle: 'Success',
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


    const selectedCount = (formValues.ekycMode || []).length;
    const canDownloadCoverLetter = selectedCount >= MIN_EKYC_MODES && Boolean(formValues.purpose);

    useEffect(()=>{
        getAlleKYCMode();
        getReviewData();
    },[])

    return (
        <>
            <LoaderProgress open={isLoading} />

            <Box component='form' noValidate onSubmit={handleFormSubmit}>
            
                <Section title="1. Select the Purpose" titleId="purposeTitle" required error={formErrors.purpose}>
                    <RadioGroup name="purpose" aria-labelledby="purposeTitle" value={formValues.purpose} onChange={handlePurposeChange} className="form-check-list" sx={optionGrid}>
                        {['Internal', 'External'].map((purpose) => (
                            <FormControlLabel key={purpose} value={purpose} control={<Radio />} label={purpose} disabled={!reviewData?.purpose} />
                        ))}
                    </RadioGroup>
                </Section>

                <Section
                    title="2. Select eKYC Mode(s)"
                    titleId="ekycModeTitle"
                    hint={`Select at least ${MIN_EKYC_MODES} modes.`}
                    required
                    error={formErrors.ekycMode}
                    action={<Box aria-live="polite" sx={{ px: 1.5, py: 0.5, border: 1, borderColor: 'tracker.link', borderRadius: '16px', color: 'tracker.link', fontSize: '13px', fontWeight: 600 }}>{selectedCount} selected</Box>}
                >
                    <Box role="group" aria-labelledby="ekycModeTitle" className="form-check-list" sx={optionGrid}>
                        {eKYCModeList.filter((item) => item.status === 'Active' || (formValues.ekycMode || []).includes(item.ekycModeId)).map((item) => (
                            <FormControlLabel
                                key={item.ekycModeId}
                                control={
                                    <Checkbox
                                        checked={(formValues.ekycMode || []).includes(item.ekycModeId)}
                                        onChange={() => handleInputChange(item.ekycModeId, item.ekycModeTitle)}
                                        name="ekycMode"
                                        sx={{ color: 'inherit' }}
                                        disabled={!reviewData?.ekycMode}
                                    />
                                }
                                label={item.ekycModeTitle}
                            />
                        ))}
                    </Box>
                </Section>

                <Section
                    title="3. Download Cover Letter"
                    titleId="coverLetterTitle"
                    hint={canDownloadCoverLetter
                        ? 'You will upload the cover letter in the next step.'
                        : `Select the purpose and at least ${MIN_EKYC_MODES} eKYC modes to download the cover letter.`}
                    action={(
                        <Button type="button" variant="outlined" startIcon={<DownloadOutlined />} onClick={downloadCoverLetter} disabled={!canDownloadCoverLetter} sx={outlinedButton}>
                            Download Cover Letter
                        </Button>
                    )}
                />

                <StepFooter />
            </Box>
        </>
    )
}

export default ESPApplicationStepOne;
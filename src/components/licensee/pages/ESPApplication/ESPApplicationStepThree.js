import { activeOptions } from '../../../global/util/activeOptions';
import { Box, Button, FormControl, FormHelperText, InputLabel, MenuItem, Select, Typography } from "@mui/material";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import { useEffect, useState } from "react";
import LoaderProgress from "../../../global/common/LoaderProgress";
import ESignAPIVersionMasterService from "../../../../service/AdminService/ESignAPIVersionMasterService";
import EsignAPISpecificationService from "../../../../service/AdminService/EsignAPISpecificationService";
import ESPApplicationService from "../../../../service/ESPApplicationService/ESPApplicationService";
import { decrypt } from "../../../global/util/EncryptDecrypt";
import showAlert from "../../../global/common/MessageBox/AlertService";
import { outlinedButton, Section, StepFooter, UploadField } from "./espFormParts";

const ESPApplicationStepThree = ({handleNext, handleBack}) => {

    const [isLoading, setIsLoading] = useState(false);
    const [apiVersionList, setAPIVersionList] = useState([]);
    const [apiSpecificationList, setAPISpecificationList] = useState([]);
    const [formErrors, setFormErrors] = useState({});
    const [formValues, setFormValues] = useState({
        esignApiSpecId: '',
        apiVersionId: '',
        auditReportFile: {file: null, fileName: '', fid: '', fileKey: Date.now()+1},
        cpsFile: {file: null, fileName: '', fid: '', fileKey: Date.now()+2}
    })
    const [reviewData, setReviewData] = useState({cpsDocument: true, auditReport: true, esignAPIVersion: true});
      //Errors
    const errorMsg = {
        
        cpsFile: {
            blank: "Please upload CPS document.",
            size: "The file size must not exceed 5MB. Please upload a smaller file.",
            format: "Only Pdf file is allowed."
        },

        auditReportFile: {
            blank: "Please upload Audit Report.",
            size: "The file size must not exceed 5MB. Please upload a smaller file.",
            format: "Only Pdf file is allowed."
        },

        esignApiSpecId: {
            blank: "Please select eSign API Specification.",
        },

        apiVersionId: {
            blank: "Please select eSign API Version.",
        },


    };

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

    const getAPIVersionList = () => {

        setIsLoading(true);
        ESignAPIVersionMasterService.getAllAPIVersion()
        .then((response)=>{
            setAPIVersionList(response.data);
        })
        .catch((err)=>{

        })
        .finally(()=>{
            setIsLoading(false);
        })

    }

    const getAPISpecificationList = () => {

        setIsLoading(true);
        EsignAPISpecificationService.getAllAPISpecification()
        .then((response)=>{
            setAPISpecificationList(response.data);
        })
        .catch((err)=>{

        })
        .finally(()=>{
            setIsLoading(false);
        })

    }

    const getThirdStepData = () => {

        setIsLoading(true);
        ESPApplicationService.getThirdStepData()
        .then((response)=>{

            setFormValues({
                esignApiSpecId: decrypt(response.data.esignApiSpecId),
                apiVersionId: decrypt(response.data.apiVersionId),
                auditReportFile: {fileName: response.data.auditReport.fileName, fid: response.data.auditReport.esignDocId},
                cpsFile: {fileName: response.data.cps.fileName, fid: response.data.cps.esignDocId}
            })

        })
        .catch((err)=>{

        })
        .finally(()=>{
            setIsLoading(false);
        }) 

    }

    const validateForm = () => {

        const errors = {};

        //valid audit report file
        validateFile(formValues.auditReportFile, errors, "auditReportFile", errorMsg.auditReportFile);

        //valid cps doc file
        validateFile(formValues.cpsFile, errors, "cpsFile", errorMsg.cpsFile);

        if (!formValues.esignApiSpecId) {
            errors.esignApiSpecId = errorMsg.esignApiSpecId.blank;
        } 

        if (!formValues.apiVersionId) {
            errors.apiVersionId = errorMsg.apiVersionId.blank;
        }
    
        return errors;
    };

    const validateFile = (filedoc, errors, errorobj, errmsg) => {

        

        if (filedoc.file) {

            const allowedExtensions = /(\.pdf|\.PDF)$/i;
            if (!allowedExtensions.exec(filedoc.file.name)) {
                errors[errorobj] =errmsg.format;
            }

            if (filedoc.file?.type !== "application/pdf") {
                errors[errorobj] = errmsg.format;
            }  

            const maxSize = 5*1024*1024;

            if (filedoc.file.size > maxSize) {
                errors[errorobj] = errmsg.size;
            }
        } else if(filedoc.fid || filedoc.fileName){

        }
        else {
            errors[errorobj] = errmsg.blank;
        }

    };


    const handleFormSubmit = (e) => {
        e.preventDefault();

        const errors = validateForm();

        if (Object.keys(errors).length === 0) {
            setFormErrors({});

            setIsLoading(true);

            //save details
            ESPApplicationService.saveStepThree(formValues)
            .then((response)=>{

                //SuccessMessage("Success", "Saved successfully.", handleNext);

                showAlert({
                    messageTitle: 'Success',
                    messageContent: 'Selected API version, audit report and CPS document saved successfully.',
                    enableHeaderCloseBtn: false,
                    disableOutsideKeyDown: true,
                    confirmText: 'Ok',
                    onConfirm: ()=>handleNext()
                })

            })
            .catch((err)=>{

                let msg = typeof err?.response?.data === "object" 
                    ? "Not Saved, Try Again." 
                    : err?.response?.data ?? "Not Saved, Try Again.";
                    
                   //ErrorMessage("Error", msg);

                   showAlert({
                    messageTitle: 'Error',
                    messageContent: msg,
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

    const handleInputChange = (e) => {
        const {name, value} = e.target;

        setFormValues((prevState)=>({
            ...prevState,
            [name]:value
        }))
        setFormErrors((prevState)=>({ ...prevState, [name]: '' }))

        //filter api version
        if(name === "esignApiSpecId"){
            setFormValues((prevState)=>({
                ...prevState,
                "apiVersionId": ''
            }))
        }
    }

    const handleFileUpload = (name, file) => {
        setFormValues((prevState)=>({
            ...prevState,
            [name]: { file, fileName: file.name }
        }))
        setFormErrors((prevState)=>({ ...prevState, [name]: '' }))
    }

    const downloadStepThreeFiles = async (id) => {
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
        getAPIVersionList();
        getAPISpecificationList();
        getThirdStepData();
        getReviewData();
    },[])

    const filteredAPIVersionList = apiVersionList.filter(
        (version) => String(version.esignApiSpecId?.esignApiSpecId) === String(formValues.esignApiSpecId)
    );

    const selectField = (name, label, options, getOption) => (
        <Box sx={{ minWidth: 0 }}>
            <InputLabel shrink={false} id={`${name}Label`}>
                <Typography variant="body1">{label}<span className="req-asterisk">*</span></Typography>
            </InputLabel>
            <FormControl size="small" fullWidth sx={{ mt: 0.5 }} error={Boolean(formErrors[name])}>
                <Select
                    id={name}
                    labelId={`${name}Label`}
                    name={name}
                    displayEmpty
                    value={options.some((item) => String(getOption(item).value) === String(formValues[name])) ? String(formValues[name]) : ''}
                    onChange={handleInputChange}
                    disabled={!reviewData?.esignAPIVersion}
                >
                    <MenuItem disabled value="">Select {label}</MenuItem>
                    {options.map((item) => {
                        const { value, text } = getOption(item);
                        return <MenuItem key={value} value={String(value)}>{text}</MenuItem>;
                    })}
                </Select>
                {formErrors[name] && <FormHelperText sx={{ mx: 0 }}>{formErrors[name]}</FormHelperText>}
            </FormControl>
        </Box>
    );

    const uploadSection = (name, title, label, disabled) => (
        <Section title={title} titleId={`${name}Title`} required>
            <UploadField
                label={label}
                file={formValues[name].file}
                fileName={formValues[name].fileName}
                inputKey={formValues[name].fileKey}
                disabled={disabled}
                error={formErrors[name]}
                onChange={(file) => handleFileUpload(name, file)}
            >
                {formValues[name].fid && (
                    <Button type="button" variant="outlined" startIcon={<DownloadOutlined />} aria-label={`Download ${formValues[name].fileName}`} onClick={() => downloadStepThreeFiles(formValues[name].fid)} sx={outlinedButton}>
                        Download
                    </Button>
                )}
            </UploadField>
        </Section>
    );

    return (
        <>
            <LoaderProgress open={isLoading} />

            <Box component='form' noValidate onSubmit={handleFormSubmit}>
                <Section title="1. Select eSign API Version" titleId="apiVersionTitle">
                    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' } }}>
                        {selectField('esignApiSpecId', 'eSign API Specification',
                            activeOptions(apiSpecificationList, 'esignApiSpecId', formValues.esignApiSpecId),
                            (item) => ({ value: item.esignApiSpecId, text: item.apiSpecification }))}
                        {selectField('apiVersionId', 'eSign API Version',
                            activeOptions(filteredAPIVersionList, 'esignApiVerId', formValues.apiVersionId),
                            (item) => ({ value: item.esignApiVerId, text: item.apiVersion }))}
                    </Box>
                </Section>

                {uploadSection('auditReportFile', '2. Upload Audit Report', 'Upload audit report', !reviewData?.auditReport)}
                {uploadSection('cpsFile', '3. Upload CPS Document', 'Upload CPS document', !reviewData?.cpsDocument)}

                <StepFooter onBack={handleBack} />
            </Box>
        </>
    )

}

export default ESPApplicationStepThree;

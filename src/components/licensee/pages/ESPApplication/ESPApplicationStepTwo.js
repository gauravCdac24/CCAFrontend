import { Box, Button, FormHelperText, InputLabel, TextField, Typography } from "@mui/material";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import DrawOutlined from "@mui/icons-material/DrawOutlined";
import { useEffect, useState } from "react";
import LoaderProgress from "../../../global/common/LoaderProgress";
import ESPApplicationService from "../../../../service/ESPApplicationService/ESPApplicationService";
import { decrypt } from "../../../global/util/EncryptDecrypt";
import showAlert from "../../../global/common/MessageBox/AlertService";
import Esign from "../../../global/pages/Esign";
import CallComponent from "../../../global/common/CallComponent/CallComponent";
import EsignService from "../../../../service/EsignService/EsignService";
import { outlinedButton, Section, StepFooter, UploadField } from './espFormParts';

  //Errors
const errorMsg = {
    
    coverLetter: {
        blank: "Please upload cover letter.",
        size: "The file size must not exceed 5MB. Please upload a smaller file.",
        format: "Only Pdf file is allowed."
    },

    eKYCApproval: {
        blank: "Please upload required eKYC Approval.",
        size: "The file size must not exceed 5MB. Please upload a smaller file.",
        format: "Only Pdf file is allowed.",
        length: "Entered details must not exceed 255 characters."
    },

}

const ekycModeKind = (title = '') => {
    const normalized = title.toLowerCase();
    if (normalized.includes('offline')) return 'aadhaarOffline';
    if (normalized.includes('online')) return 'aadhaarOnline';
    if (normalized.includes('organis') || normalized.includes('organiz')) return 'organisational';
    if (normalized.includes('bank')) return 'banking';
    if (normalized.includes('pan')) return 'pan';
    return 'default';
};

const blankDetail = (value) => !value || !value.trim();


const ESPApplicationStepTwo = ({handleNext, handleBack}) => {

    const [isLoading, setIsLoading] = useState(false);
    const [formErrors, setFormErrors] = useState({});
    const [coverLetterDoc, setCoverLetterDoc] = useState({
        fid: '',
        file: null,
        fileName: '',
        fileKey: Date.now(),
        signedId: '' 
    })
    const [eKYCApprovalDoc, setEKYCApprovalDoc] = useState([])
    const [selectedEKYCModes, setSelectedEKYCModes] = useState([]);
    const [reviewData, setReviewData] = useState({coverLetter: true, ekycMode: true});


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



      const downloadSignedDocument = (id, filename)=>{

        EsignService.downloadDigitallySignedDocument(id, filename);

      }


    const approvalDocFromMode = (mode, index, saved) => {
        const source = saved || mode;
        return {
            id: decrypt(mode.ekycMode),
            file: null,
            fileName: (source.fileName || '').trim(),
            fileKey: Date.now() + index + 1,
            fid: (source.fileName || '').trim() ? (source.ekycModeId || mode.ekycModeId || '') : '',
            serviceProviderName: source.serviceProviderName || '',
            integrationDetails: source.integrationDetails || '',
            integrationDate: source.integrationDate || '',
            entityName: source.entityName || '',
        };
    };

    const loadStepTwo = () => {
        setIsLoading(true);

        Promise.all([
            ESPApplicationService.getSelectedEKYCMode(),
            ESPApplicationService.getSecondStepData().catch(() => ({ data: {} })),
        ])
        .then(([selectedResponse, savedResponse]) => {
            const savedModes = savedResponse.data?.eKYCMode || [];
            const savedById = {};
            savedModes.forEach((element) => {
                savedById[decrypt(element.ekycMode)] = element;
            });

            const docs = [];
            const modes = (selectedResponse.data || []).map((item, index) => {
                const modeId = decrypt(item.ekycMode);
                docs.push(approvalDocFromMode(item, index, savedById[modeId]));
                return { ...item, ekycMode: modeId };
            });

            setEKYCApprovalDoc(docs);
            setSelectedEKYCModes(modes);

            const cover = savedResponse.data?.esignDocument;
            if (cover?.fileName || cover?.eSignDocId) {
                setCoverLetterDoc({
                    fid: cover.eSignDocId,
                    file: null,
                    fileName: (cover.fileName || '').trim(),
                    fileKey: Date.now(),
                    signedId: cover.esignDocument || ''
                });
            }
        })
        .catch(() => {})
        .finally(() => {
            setIsLoading(false);
        });
    };

    const handleCoverFileChange = (file) => {
        setFormErrors((prev) => ({ ...prev, coverLetter: '' }));
    
        setCoverLetterDoc((prevState) => ({
            ...prevState,
            file: file || null,
            fileName: file?.name || '',
            fid: '',
            signedId: ''
        }));

        

    };

    const handleDetailChange = (index, field, value) => {
        setEKYCApprovalDoc((prevDocs) => {
            const updatedDocs = [...prevDocs];
            updatedDocs[index] = {
                ...updatedDocs[index],
                [field]: value,
            };
            return updatedDocs;
        });
    };

    const handleEKYCApprovalDoc = (file, index) => {
    
        setEKYCApprovalDoc((prevDocs) => {
            
            const updatedDocs = [...prevDocs];
            
            updatedDocs[index] = {
                ...updatedDocs[index], 
                file: file || null,    
                fileName: file?.name || '',
                fid: ''
            };
            return updatedDocs;
        });

    };

    const downloadDocument = async (id, type) => {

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
            console.error('Error downloading file:', error);
            setIsLoading(false);
        }

    }

    

    const validateFile = (errors) => {

        if (coverLetterDoc.file) {

            const allowedExtensions = /(\.pdf|\.PDF)$/i;
            if (!allowedExtensions.exec(coverLetterDoc.file.name)) {
                errors.coverLetter = errorMsg.coverLetter.format;
            }

            if (coverLetterDoc.file?.type !== "application/pdf") {
                errors.coverLetter = errorMsg.coverLetter.format;
            }            

            const maxSize = 5*1024*1024;

            if (coverLetterDoc.file.size > maxSize) {
                errors.coverLetter = errorMsg.coverLetter.size;
            }
        } else if(coverLetterDoc.fid || coverLetterDoc.fileName){
        }else{
            errors.coverLetter = errorMsg.coverLetter.blank;
        }

    };

    const validateModeDetails = (errors, index, kind) => {
        const doc = eKYCApprovalDoc[index];
        if (!doc) {
            return;
        }

        if (kind === 'aadhaarOnline' && blankDetail(doc.serviceProviderName)) {
            errors.eKYCApproval[index].serviceProviderName = "Please enter Aadhaar Authorised Verification Service Provider Name.";
        }
        if (kind === 'pan' && blankDetail(doc.serviceProviderName)) {
            errors.eKYCApproval[index].serviceProviderName = "Please enter PAN Authorised Verification Service Provider Name.";
        }
        if (kind === 'banking') {
            if (blankDetail(doc.integrationDetails)) {
                errors.eKYCApproval[index].integrationDetails = "Please enter Bank eKYC Integration.";
            }
            if (blankDetail(doc.integrationDate)) {
                errors.eKYCApproval[index].integrationDate = "Please select the date.";
            }
            if (blankDetail(doc.entityName)) {
                errors.eKYCApproval[index].entityName = "Please enter Bank Name.";
            }
        }
        if (kind === 'organisational') {
            if (blankDetail(doc.integrationDetails)) {
                errors.eKYCApproval[index].integrationDetails = "Please enter Organisational eKYC Integration.";
            }
            if (blankDetail(doc.integrationDate)) {
                errors.eKYCApproval[index].integrationDate = "Please select the date.";
            }
            if (blankDetail(doc.entityName)) {
                errors.eKYCApproval[index].entityName = "Please enter Organisation Name.";
            }
        }
        if ([doc.serviceProviderName, doc.integrationDetails, doc.entityName].some((value) => value && value.trim().length > 255)) {
            errors.eKYCApproval[index].length = errorMsg.eKYCApproval.length;
        }
    };

    const validateApprovalFile = (errors, index, kind) => {

        if (kind === 'aadhaarOffline') {
            return;
        }

        if (eKYCApprovalDoc[index].file) {

            const allowedExtensions = /(\.pdf|\.PDF)$/i;
            if (!allowedExtensions.exec(eKYCApprovalDoc[index].file.name)) {
                errors.eKYCApproval[index].error = errorMsg.eKYCApproval.format;
            }

            if (eKYCApprovalDoc[index].file?.type !== "application/pdf") {
                errors.eKYCApproval[index].error = errorMsg.eKYCApproval.format;
            }
            

            const maxSize = 5*1024*1024;

            if (eKYCApprovalDoc[index].file.size > maxSize) {
                errors.eKYCApproval[index].error = errorMsg.eKYCApproval.size;
            }
        } else if(eKYCApprovalDoc[index].fid || eKYCApprovalDoc[index].fileName){
        }
        else {
            errors.eKYCApproval[index].error = errorMsg.eKYCApproval.blank;
        }


    }


    const validateForm = () => {
        const errors = {};
        errors.eKYCApproval = [];

        eKYCApprovalDoc.forEach((item, index)=>{

            if (!errors.eKYCApproval[index]) {
                errors.eKYCApproval[index] = {};
            }
            const kind = ekycModeKind(selectedEKYCModes[index]?.ekycModeTitle);
            validateApprovalFile(errors, index, kind);
            validateModeDetails(errors, index, kind);
        })

        validateFile(errors);

        const approvalError = errors.eKYCApproval.filter(obj=>Object.keys(obj).length !== 0);

        if(Object.keys(approvalError).length === 0)
            delete errors.eKYCApproval;

        return errors;
    };


    const handleFormSubmit = (e) => {
        e.preventDefault();

        const errors = validateForm();

        if (Object.keys(errors).length === 0) {
            setFormErrors({});
            // Submit form
                setIsLoading(true);
              
                ESPApplicationService.SaveStepTwo(coverLetterDoc, eKYCApprovalDoc)
                .then((response)=>{
                    //SuccessMessage("Success", "Saved successfully.", handleNext);

                    showAlert({
                        messageTitle: 'Success',
                        messageContent: 'Cover Letter and eKYC approval saved successfully.',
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


        } else {
            setFormErrors(errors);
        }
    };


    const eSignDocument = async () => {
        if ((coverLetterDoc.file === null || coverLetterDoc.file === undefined) && !coverLetterDoc.fid) {
            showAlert({
                messageTitle: 'Error',
                messageContent: "Please upload the cover letter.",
                enableHeaderCloseBtn: false,
                disableOutsideKeyDown: true,
                confirmText: 'Ok'
            });
        } else {
            
            if (!coverLetterDoc.file && !coverLetterDoc.signedId && coverLetterDoc.fid) {
                try {
                    setIsLoading(true);
                    const response = await ESPApplicationService.downloadStepTwoDocument(coverLetterDoc.fid, "CoverLetter");
                    // The state is not updated yet when the eSign window opens, so it gets the file itself
                    const file = new File([response.data], coverLetterDoc.fileName || 'CoverLetter.pdf', { type: response.headers['content-type'] });
                    setCoverLetterDoc((prev) => ({
                        ...prev,
                        file
                    }));
    
                    CallComponent({

                        component: (
                            <Esign
                            efile={file}
                            maxFileSize={5}
                            serviceName="/esign-application-service"
                            serviceUrl="/esign-cover-letter"
                            orgFileId={coverLetterDoc.fid}
                            documentPath="/CoverLetter"
                            redirectUrl="/licensee/viewlicense/espapplication"
                        />
                        ),
                    });
                    
                } catch (error) {
                    showAlert({
                        messageTitle: 'Error',
                        messageContent: "File not found.",
                        enableHeaderCloseBtn: false,
                        disableOutsideKeyDown: true,
                        confirmText: 'Ok',
                    });
                } finally {
                    setIsLoading(false);
                }
            } else {
                
                CallComponent({

                    component: (
                        <Esign
                            efile={coverLetterDoc.file}
                            maxFileSize={5}
                            serviceName="/esign-application-service"
                            serviceUrl="/esign-cover-letter"
                            orgFileId={coverLetterDoc.fid}
                            documentPath="/CoverLetter"
                            redirectUrl="/licensee/viewlicense/espapplication"
                        />
                    ),
                });
            }
        }
    };
    

    useEffect(()=>{

        loadStepTwo();
        getReviewData();
    },[])

    const renderModeDetails = (element, index) => {
        const kind = ekycModeKind(element.ekycModeTitle);
        const doc = eKYCApprovalDoc[index];
        if (!doc) {
            return null;
        }
        const fieldError = formErrors?.eKYCApproval?.[index] || {};
        const fieldsDisabled = !reviewData?.ekycMode;

        const field = (name, label, type = 'text') => (
            <Box key={name} sx={{ minWidth: 0 }}>
                <InputLabel shrink={false} htmlFor={`${name}-${index}`}>
                    <Typography variant="body1">{label}<span className="req-asterisk">*</span></Typography>
                </InputLabel>
                <TextField
                    id={`${name}-${index}`}
                    type={type}
                    size="small"
                    fullWidth
                    sx={{ mt: 0.5 }}
                    value={doc[name] || ''}
                    onChange={(e) => handleDetailChange(index, name, e.target.value)}
                    disabled={fieldsDisabled}
                    inputProps={type === 'text' ? { maxLength: 255 } : undefined}
                    error={Boolean(fieldError[name])}
                    helperText={fieldError[name] || ''}
                    FormHelperTextProps={{ sx: { mx: 0 } }}
                />
            </Box>
        );

        const fields = {
            aadhaarOnline: () => field('serviceProviderName', 'Aadhaar Authorised Verification Service Provider Name'),
            pan: () => field('serviceProviderName', 'PAN Authorised Verification Service Provider Name'),
            banking: () => [
                field('entityName', 'Bank Name'),
                field('integrationDetails', 'Bank eKYC Integration'),
                field('integrationDate', 'Date', 'date'),
            ],
            organisational: () => [
                field('entityName', 'Organisation Name'),
                field('integrationDetails', 'Organisational eKYC Integration'),
                field('integrationDate', 'Date', 'date'),
            ],
        }[kind];

        return (
            <Box key={index} sx={{ p: 2, border: 1, borderColor: 'tablecolor.border', borderRadius: '10px' }}>
                <Box component="h4" sx={{ m: 0, mb: 1.5, fontSize: '15px', fontWeight: 700 }}>2.{index + 1} {element.ekycModeTitle}</Box>

                {fields && (
                    <Box sx={{ display: 'grid', gap: 2, mb: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: ['banking', 'organisational'].includes(kind) ? 'repeat(3, minmax(0, 1fr))' : 'minmax(0, 1fr)' } }}>
                        {fields()}
                    </Box>
                )}

                {kind === 'aadhaarOffline' ? (
                    <Box sx={{ fontSize: '14px' }}>Document upload is not required.</Box>
                ) : (
                    <UploadField
                        label={`Upload approval for ${element.ekycModeTitle}`}
                        file={doc.file}
                        fileName={doc.fileName}
                        inputKey={doc.fileKey}
                        disabled={fieldsDisabled}
                        error={fieldError.error}
                        onChange={(file) => handleEKYCApprovalDoc(file, index)}
                    />
                )}

                {fieldError.length && <FormHelperText error sx={{ mx: 0 }}>{fieldError.length}</FormHelperText>}
            </Box>
        );
    };

    return (
        <>
            <LoaderProgress open={isLoading} />

            <Box component='form' noValidate onSubmit={handleFormSubmit}>
                <Section title="1. Upload Cover Letter" titleId="coverLetterTitle" hint="Upload the cover letter downloaded in the previous step." required>
                    <UploadField
                        label="Upload cover letter"
                        file={coverLetterDoc.file}
                        fileName={coverLetterDoc.fileName}
                        inputKey={coverLetterDoc.fileKey}
                        disabled={!reviewData?.coverLetter}
                        error={formErrors.coverLetter}
                        onChange={handleCoverFileChange}
                    >
                        {coverLetterDoc.fid && !coverLetterDoc.signedId && (
                            <Button type="button" variant="outlined" startIcon={<DrawOutlined />} onClick={eSignDocument} sx={outlinedButton}>eSign the Document</Button>
                        )}
                        {coverLetterDoc.fid && (
                            <Button
                                type="button"
                                variant="outlined"
                                startIcon={<DownloadOutlined />}
                                aria-label="Download cover letter"
                                onClick={() => (coverLetterDoc.signedId
                                    ? downloadSignedDocument(coverLetterDoc.signedId, coverLetterDoc.fileName)
                                    : downloadDocument(coverLetterDoc.fid, "CoverLetter"))}
                                sx={outlinedButton}
                            >
                                Download
                            </Button>
                        )}
                    </UploadField>
                </Section>

                {selectedEKYCModes.length > 0 && (
                    <Section title="2. eKYC Approval Details" titleId="ekycApprovalTitle" hint="Fill the details and upload the approval of each selected eKYC mode." required>
                        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
                            {selectedEKYCModes.map(renderModeDetails)}
                        </Box>
                    </Section>
                )}

                <StepFooter onBack={handleBack} />
            </Box>
    </>
    )

}

export default ESPApplicationStepTwo;
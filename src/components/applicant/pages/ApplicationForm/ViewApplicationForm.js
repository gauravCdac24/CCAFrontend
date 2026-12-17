import { useEffect, useRef, useState } from 'react';
import { Typography } from '@mui/material';
import showAlert from '../../../global/common/MessageBox/AlertService';
import dateFormatter from '../../../global/util/DateFormatter';
import LoaderProgress from '../../../global/common/LoaderProgress';
import { useNavigate } from 'react-router-dom';
import { encrypt,decrypt } from '../../../global/util/EncryptDecrypt';
import RoleService from '../../../../service/AdminService/RoleService';
import ViewDetailsApplicationForm from './ViewDetailsApplicationForm';
import ApplicationForm from '../../../../service/NewLicenseService/ApplicationForm';
import { useDispatch, useSelector } from 'react-redux';
import AddApplicationForm from './AddApplicationForm';
import ApplicationType from '../../../../service/AdminService/ApplicationType';
import IndividualViewData from './IndividualViewData';
import FirmViewData from './FirmViewData';
import GovernmentViewData from './GovernmentViewData';
import IntentService from '../../../../service/AdminService/IntentService';
import { setApplicationDetails } from '../../../../store/LicenseApplication/Reducer';
import UploadDocuments from '../InPrincipleApproval/UploadDocuments';
import AuditAgencySelection from '../AuditAgencySelection/AuditAgencySelection';
import GovernmentAgencyForm from '../../../../service/NewLicenseService/GovernmentAgencyForm';
import FirmApplicationForm from '../../../../service/NewLicenseService/FirmApplicationForm';
import PaymentProof from './PaymentProof';
import SingleUserTracker from './SingleUserTracker';
import Esign from '../../../global/pages/Esign';
import CallComponent from '../../../global/common/CallComponent/CallComponent';
import EsignService from '../../../../service/EsignService/EsignService';
import OfflinePaymentPage from './OfflinePaymentPage';
import { canSelectAuditAgency, hasLicenseAction } from '../../../global/util/licenseAcquisitionWorkflow';
import printApplicationPreview from '../../../global/util/printApplicationPreview';
import AuditService from '../../../../service/AuditService/AuditService';
import AuditAcceptanceService from '../../../../service/AdminService/AuditAcceptanceService';
import { ApplicationCard, ApplicationLoadError, StartApplication } from './ApplicationOverview';


const ViewApplicationForm = () => {
    const [allApplicationFormList, setAllApplicationFormList] = useState([]);
    const [isLoading, setLoading] = useState(false);
    const [listState, setListState] = useState('loading');
    const [isAppTypeFound, setAppTypeFound] = useState(false);
    const navigate = useNavigate();
    const rolePath = useSelector((state)=>state.jwtAuthentication.rolePath);

    const userName = useSelector((state) => state.jwtAuthentication.username);
    const signerFullName = useSelector((state) => state.jwtAuthentication.name);
    const [allApplicationTypeList, setAllApplicationTypeList] = useState([]);
    const [pdfUrl, setPdfUrl] = useState(null);
    const [acceptanceLetterStatus, setAcceptanceLetterStatus] = useState("NONE");
    const acceptanceFileInputRef = useRef(null);


    //------Manish
    const ref = useRef();

    const handleUploadSubmit = () =>{
        ref.current.handleFormSubmit();
    }

    const handleUploadReset = () => {
        ref.current.handleReset();
    }


    const handleDDSubmit = () =>{
        ref.current.handleSubmit();
    }

    const handleDDReset = () => {
        ref.current.handleReset();
    }

    //---------------
    const prevApplicationTypeListRef = useRef(); // Reference to store previous state

    useEffect(() => {
        console.log("Updated Application Type List:", allApplicationTypeList);
    }, [allApplicationTypeList]);

    const getAllApplicationType = () => {
        ApplicationType.getAllApplicationTypeList()
            .then((response) => {
                console.log("Fetched Application Type list:", response.data);

                if (Array.isArray(response.data)) {
                    // Check if the new data is different from the old state
                    if (JSON.stringify(response.data) !== JSON.stringify(allApplicationTypeList)) {
                        setAllApplicationTypeList(() => {
                            return response.data.map((obj, index) => {
                                const formattedCreated = dateFormatter(obj.created);
                                const formattedUpdated = dateFormatter(obj.updated);
                                obj['id'] = index + 1;
                                obj['created'] = formattedCreated;
                                obj['updated'] = formattedUpdated;
                                return obj;
                            });
                        });
                    } else {
                        console.log("Data has not changed, skipping state update.");
                    }
                } else {
                    console.error("Response data is not an array:", response.data);
                }
            })
            .catch((err) => {
                console.error("Error fetching Application Type list:", err);
            })
            .finally(() => {
                setAppTypeFound(true);
            });
    };

    // Call getAllApplicationType() once when the component is mounted
    useEffect(() => {
        getAllApplicationType();
    }, []);
        


    const getAllApplicationForm = () => {
       
        ApplicationForm.getApplicationDetailsFormByUsername(userName)
            .then((response) => {
                const intentApp = response.data.intentApp;
                const workflow = response.data.workflow || {};
                if (intentApp) {
                    const formattedIntentApp = {
                        created: dateFormatter(intentApp.created),
                        updated: dateFormatter(intentApp.updated),
                        status: intentApp.applicationStatus,
                        appTypeMasterId: parseInt(intentApp.appTypeMasterId, 10),
                        intentAppId: intentApp.intentAppId,
                        allowedActions: workflow.allowedActions || [],
                        currentStep: workflow.currentStep,
                        readOnly: workflow.readOnly,
                    };
    
                   
                    setAllApplicationFormList([formattedIntentApp]); 
                } else {
                    setAllApplicationFormList([]);
                }
                setListState('loaded');
            })
            .catch((err) => {
                if (err.response?.status === 404) {
                    setAllApplicationFormList([]);
                    setListState('loaded');
                } else {
                    setListState('failed');
                    console.error("Error fetching application details:", err);
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        getAllApplicationForm();
    }, [allApplicationTypeList]);

    const loadAcceptanceLetterStatus = () => {
        if (!userName) {
            return;
        }
        AuditService.getAcceptanceLetterStatus(userName)
            .then((response) => {
                setAcceptanceLetterStatus(
                    response?.data?.acceptanceLetterStatus || "NONE"
                );
            })
            .catch(() => setAcceptanceLetterStatus("NONE"));
    };

    useEffect(() => {
        const row = allApplicationFormList[0];
        if (
            row &&
            (String(row.status || "").toLowerCase().includes("pending audit acceptance") ||
                hasLicenseAction(row.allowedActions || [], "AUDIT_ACCEPTANCE"))
        ) {
            loadAcceptanceLetterStatus();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [allApplicationFormList, userName]);

    const resolveWordDownloadMeta = (activeDoc, fileRes) => {
        const headerType = String(fileRes?.headers?.["content-type"] || "").split(";")[0].trim();
        const disposition = String(fileRes?.headers?.["content-disposition"] || "");
        const dispositionMatch = disposition.match(/filename\*?=(?:UTF-8''|")?([^\";]+)/i);
        const fromHeader = dispositionMatch?.[1]
            ? decodeURIComponent(dispositionMatch[1].replace(/"/g, "")).trim()
            : "";
        // Admin stores Word (.doc/.docx) only — never force a .pdf name.
        const rawName =
            fromHeader ||
            activeDoc?.fileName ||
            activeDoc?.documentName ||
            "AuditAcceptanceLetter.docx";
        const lower = String(rawName).toLowerCase();
        const isDocx = lower.endsWith(".docx");
        const isDoc = lower.endsWith(".doc");
        const fileName = isDocx || isDoc
            ? rawName
            : `${String(rawName).replace(/\.[^.]+$/, "") || "AuditAcceptanceLetter"}.docx`;
        const contentType =
            (headerType && !headerType.includes("application/pdf") && !headerType.includes("text/"))
                ? headerType
                : isDoc
                    ? "application/msword"
                    : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        return { fileName, contentType };
    };

    const downloadAuditAcceptanceLetter = async () => {
        try {
            setLoading(true);
            const listRes = await AuditAcceptanceService.getAllActiveDocuments();
            const activeList = Array.isArray(listRes?.data) ? listRes.data : [];
            if (!activeList.length) {
                showAlert({
                    messageTitle: "Error",
                    messageContent: "No active Audit Acceptance letter is available from admin master.",
                    confirmText: "Ok",
                });
                return;
            }
            const activeDoc = activeList[0];
            const fileRes = await AuditAcceptanceService.downloadFile(
                activeDoc.auditAcceptanceId,
                true
            );
            const { fileName, contentType } = resolveWordDownloadMeta(activeDoc, fileRes);
            const blob = new Blob([fileRes.data], { type: contentType });
            const link = document.createElement("a");
            link.href = window.URL.createObjectURL(blob);
            link.setAttribute("download", fileName);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
            window.URL.revokeObjectURL(link.href);
            await AuditService.markAcceptanceDownloaded(userName);
            await loadAcceptanceLetterStatus();
            getAllApplicationForm();
        } catch (err) {
            console.error(err);
            showAlert({
                messageTitle: "Error",
                messageContent: "Unable to download the Audit acceptance letter.",
                confirmText: "Ok",
            });
        } finally {
            setLoading(false);
        }
    };

    const handleAcceptanceUploadClick = () => {
        if (acceptanceFileInputRef.current) {
            acceptanceFileInputRef.current.value = "";
            acceptanceFileInputRef.current.click();
        }
    };

    const handleAcceptanceFileSelected = async (event) => {
        const file = event.target.files?.[0];
        if (!file) {
            return;
        }
        if (file.type && !String(file.type).includes("pdf")) {
            showAlert({
                messageTitle: "Validation Error",
                messageContent: "Please upload a PDF Audit acceptance letter.",
                confirmText: "Ok",
            });
            return;
        }
        try {
            setLoading(true);
            await AuditService.uploadAcceptanceLetter(userName, file);
            await loadAcceptanceLetterStatus();
            showAlert({
                messageTitle: "Success",
                messageContent:
                    "Audit acceptance letter uploaded. You can now eSign the letter.",
                confirmText: "Ok",
            });
            getAllApplicationForm();
        } catch (err) {
            console.error(err);
            showAlert({
                messageTitle: "Error",
                messageContent:
                    err?.response?.data ||
                    "Unable to upload the Audit acceptance letter.",
                confirmText: "Ok",
            });
        } finally {
            setLoading(false);
        }
    };

    const startAcceptanceLetterEsign = async () => {
        try {
            setLoading(true);
            const prepRes = await AuditService.prepareAcceptanceEsign(userName);
            const prep = prepRes?.data || {};
            const eSignedId = prep.eSignedId;
            if (!eSignedId) {
                throw new Error("Unable to prepare acceptance letter eSign.");
            }

            // The applicant signs only the uploaded acceptance letter, not the audit report.
            const letterRes = await AuditService.downloadUploadedAcceptanceLetter(userName);
            const pdfFile = new File([letterRes.data], "AcceptanceLetter.pdf", {
                type: "application/pdf",
            });

            const fullName = (signerFullName || "").trim() || userName;
            CallComponent({
                component: (
                    <Esign
                        efile={pdfFile}
                        fullName={fullName}
                        maxFileSize={15}
                        serviceName="/audit-service"
                        serviceUrl="/download-final-esigned-report"
                        documentPath="/CoverLetter"
                        orgFileId={String(eSignedId).trim()}
                        redirectUrl="/applicant/applicationform"
                    />
                ),
            });
        } catch (err) {
            console.error(err);
            showAlert({
                messageTitle: "Error",
                messageContent:
                    err?.message || "Unable to start eSign for the Audit acceptance letter.",
                confirmText: "Ok",
            });
        } finally {
            setLoading(false);
        }
    };

    const changeApplicationFormStatus = (id) => {
        setLoading(true);
        RoleService.changeRoleStatus((id))
            .then((response) => {
               // getAllApplicationForm(); //Refresh
            })
            .catch((err) => {
                showAlert({
                    messageTitle: 'Error',
                    messageContent: 'Error changing country status. Please try again later.',
                    confirmText: 'OK',
                });
            })
            .finally(() => {
                setLoading(false);
            });
    };



    const viewApplicationForm = (applicationData) => {
        if (applicationData) {
            showAlert({
                messageTitle: 'View Application Form',
                messageContent: renderStepContent(applicationData),  // Pass applicationData to renderStepContent
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
                maxWidth:'md',
                fullWidth:true,
                headerButtonText: 'Print PDF',
                onHeaderButtonClick: async ({ contentElement }) => {
                    try {
                        await printApplicationPreview({
                            contentElement: contentElement(),
                            fetchFile: (appDocId) => ApplicationForm.viewFile(appDocId),
                            userName,
                            title: 'Application Form Preview',
                        });
                    } catch (error) {
                        showAlert({
                            messageTitle: 'Print PDF',
                            messageContent: error?.message || 'Unable to prepare the application for printing.',
                            confirmText: 'Ok',
                            enableHeaderCloseBtn: true,
                        });
                    }
                },
            });
        } else {
            showAlert({
                messageTitle: 'View Application Form',
                messageContent: 'Error in getting application details, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };
    

    const [applicationType, setApplicationType] = useState({
        appTypeMasterId: '',
        appType: '',
    });
    const [activeStep, setActiveStep] = useState(0);
 
    const [steps, setSteps] = useState([]); // Store steps based on application type

    const dispatch = useDispatch();
    const [applicationTypeData, setApplicationTypeData] = useState({});

    useEffect(() => {
        dispatch(setApplicationDetails({ applicationType: applicationType.appTypeMasterId }));
    }, [applicationType.appTypeMasterId, dispatch]);

    useEffect(() => {
        setLoading(true);
        IntentService.getIntentByUserName(userName)
            .then(data => {
                const appData = data.data;
                setApplicationTypeData(appData);

                if (appData && appData.appTypeMasterId) {
                    const appTypeId = appData.appTypeMasterId.appTypeMasterId;
                    setApplicationType({
                        appTypeMasterId: appTypeId,
                        appType: appData.appTypeMasterId.appType,
                    });

                    // Set steps based on app type
                }

                setActiveStep(0);
                setLoading(false);
            })
            .catch(error => {
                console.error("Error fetching application types:", error);
                setLoading(false);
            });
    }, [userName]);

    const renderStepContent = (applicationData) => {
        //alert(applicationType.appTypeMasterId)
        switch (applicationType.appTypeMasterId) {
            
            case 1:
                return <IndividualViewData  userName={userName}/>;  // Pass data as props
            case 2:
            case 3:
                return <FirmViewData  userName={userName}/>;
            case 4:
                return <GovernmentViewData  userName={userName}/>;
            default:
                return <Typography variant="h6">Unknown step</Typography>;
        }
    };
    useEffect(() => {
        renderStepContent()
    }, []);

    const handleEditApplicationForm = () => {
        // Assuming you want to pass formDetails to the AddApplicationForm route
        navigate("/applicant/applicationform/addapplicationform");
    };

    const editApplicationForm = (cid) => {
        const Role = allApplicationFormList.find((obj) => obj.id === cid);
        if (Role) {
            const encryptedId = encodeURIComponent(encrypt(Role.roleId));
            navigate(`/admin/applicant/editapplicationform/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: 'Edit Application Form',
                messageContent: 'Error in updating Role details, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };


    //-------------Manish
    const uploadRequiredDocuments = (id) => {

        if(id === undefined)
            return;

        showAlert({
            messageTitle: 'Upload Required Documents',
            messageContent: <UploadDocuments intentAppId={id} ref={ref} refreshList={getAllApplicationForm}/>,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            fullWidth: true,
            maxWidth: 'md',
            buttonOneText: 'Submit',
            buttonTwoText: 'Reset',
            onButtonOneClick: ()=>handleUploadSubmit(),
            onButtonTwoClick: ()=>handleUploadReset()
        });

    }


    const selectAuditAgency = (userName) => {
   
        
        if (userName) {
            const encryptedId = encodeURIComponent(encrypt(userName));
            navigate(`${rolePath}/applicationform/selectauditagency/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: ' NC Auditor Control',
                messageContent: 'Error in NC Auditor Control, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }

    }


    const auditorControls = (userName) => {
        
        
        if (userName) {
            const encryptedId = encodeURIComponent(encrypt(userName));
            navigate(`${rolePath}/applicationform/auditordetails/${encryptedId}`);
        } else {
            showAlert({
                messageTitle: ' NC Auditor Control',
                messageContent: 'Error in NC Auditor Control, try after some time.',
                confirmText: 'Ok',
                enableHeaderCloseBtn: true,
                disableOutsideKeyDown: true,
            });
        }
    };


    const [generateDoc, setGenerateDoc] = useState({  
  file: null, 
  fid:'',

});


 const renderIndividualViewData = async (intentId) => {
  try {
    const response = await ApplicationForm.generatePdf(intentId);

    const contentType = response.headers['content-type'];
    const contentDisposition = response.headers['content-disposition'];

    if (response.data && contentDisposition) {
      const blob = new Blob([response.data], { type: contentType });

      // Extract filename from Content-Disposition
      const rowid = contentDisposition
        .split('filename=')[1]
        .replace(/["']/g, '');

      // Save to state if needed
      const updatedCoverLetterDoc = {
        ...generateDoc,
        file: blob,
        fid: rowid,
      };
      setGenerateDoc(updatedCoverLetterDoc);

      // Send file to Esign component
      initiateSigning(blob, rowid);

      // Optionally generate preview
      createIndivReport(userName);
    } else if (generateDoc.file) {
      initiateSigning(generateDoc.file, generateDoc.fid);
      //createIndivReport(userName);
    } else {
      showAlert({
        messageTitle: 'Error',
        messageContent: 'Document not available for signing.',
        enableHeaderCloseBtn: false,
        disableOutsideKeyDown: true,
        confirmText: 'Ok',
      });
    }
  } catch (error) {
    console.error('Error downloading file:', error);
    showAlert({
      messageTitle: 'Download Error',
      messageContent: 'Failed to download the document.',
      enableHeaderCloseBtn: false,
      disableOutsideKeyDown: true,
      confirmText: 'Ok',
    });
  }
};

const initiateSigning = (file, fid) => {
  const fullName = (signerFullName || '').trim() || userName;
  CallComponent({
    component: (
      <Esign
        efile={file}
        fullName={fullName}
        maxFileSize={5}
        serviceName="/newlicense-service"
        serviceUrl="/download-final-esigned-report"
        documentPath="/applicationform"
        orgFileId={fid}
        redirectUrl="/applicant/applicationform"
      />
    ),
  });
};

const createIndivReport = async (userName) => {
  try {
    const response = await ApplicationForm.getEsignedDocumentId(userName);
    const signedDocId = response.data?.signedDocId;

    if (!signedDocId) {
      console.error("No signed document ID found.");
      return;
    }

    const pdfBlob = await EsignService.downloadDigitallySignedDocument(
      signedDocId,
      "finalSignedDocument"
    );

    const url = window.URL.createObjectURL(
      new Blob([pdfBlob], { type: "application/pdf" })
    );
    setPdfUrl(url); // You can use this for preview in iframe or embed

  } catch (error) {
    console.error("Error downloading signed file:", error);
  }
};

    
    const renderFirmViewData = async(intentId) => {
        try {
           // alert(intentId)
             const response = await FirmApplicationForm.generatePdf(intentId);
             
             // Create a blob from the response data
             const blob = new Blob([response.data], { type: response.headers['content-type'] });
             
             // Create a link element
             const link = document.createElement('a');
             link.href = window.URL.createObjectURL(blob);
             
             // Extract the filename from the Content-Disposition header
             const contentDisposition = response.headers['content-disposition'];
 
             console.log(JSON.stringify(contentDisposition))
 
         
     
             link.setAttribute('download', "filename");
             document.body.appendChild(link);
             link.click();
             link.parentNode.removeChild(link);
         } catch (error) {
             console.error('Error downloading file:', error);
         }
    };
    
    const renderGovernmentViewData = async(intentId) => {
        try {
           // alert(intentId)
             const response = await GovernmentAgencyForm.generatePdf(intentId);
             
             // Create a blob from the response data
             const blob = new Blob([response.data], { type: response.headers['content-type'] });
             
             // Create a link element
             const link = document.createElement('a');
             link.href = window.URL.createObjectURL(blob);
             
             // Extract the filename from the Content-Disposition header
             const contentDisposition = response.headers['content-disposition'];
 
             console.log(JSON.stringify(contentDisposition))
 
         
     
             link.setAttribute('download', "filename");
             document.body.appendChild(link);
             link.click();
             link.parentNode.removeChild(link);
         } catch (error) {
             console.error('Error downloading file:', error);
         }
    };
    
    const handleDownload = (intentAppId) => {
        //alert(intentAppId)
        switch (applicationType.appTypeMasterId) {
            case 1:
                return renderIndividualViewData(intentAppId);
            case 2:
            case 3:
                return renderFirmViewData(intentAppId);
            case 4:
                return renderGovernmentViewData(intentAppId);
            default:
                return <Typography variant="h6">Unknown step</Typography>;
        }
    };

    const isPendingAuditAcceptance = (status, actions) => {
        const normalized = String(status || '').trim().toLowerCase().replace(/_/g, ' ');
        return normalized.includes('pending audit acceptance')
            || hasLicenseAction(actions || [], 'AUDIT_ACCEPTANCE');
    };

    const saveBlobDownload = (data, contentType, fileName) => {
        const blob = new Blob([data], { type: contentType || 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', fileName);
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
        window.URL.revokeObjectURL(url);
    };

    const handleDownloadAuditReport = async () => {
        try {
            // Prefer direct esign-service download using the stored signedDocId.
            // (audit-service proxy historically 404'd when gateway path omitted /api.)
            let signedDocId = null;
            try {
                const metaRes = await AuditService.getEsignedDocumentId(userName);
                const data = metaRes?.data || {};
                const signerKey = String(data.signerKey || '').toUpperCase();
                signedDocId = data.auditorSignedDocId
                    || (signerKey !== 'ACCEPTANCE' && signerKey !== 'ACCEPTANCE_REPORT'
                        ? data.signedDocId
                        : null);
            } catch (metaErr) {
                console.warn('getEsignedDocumentId failed, will try audit-service download:', metaErr);
            }

            if (signedDocId) {
                const response = await EsignService.downloadEsignedDocument(signedDocId);
                const contentType = response.headers?.['content-type'] || 'application/pdf';
                if (!String(contentType).includes('application/json') && !String(contentType).includes('text/')) {
                    saveBlobDownload(
                        response.data,
                        String(contentType).includes('pdf') ? contentType : 'application/pdf',
                        'AuditReport.pdf'
                    );
                    return;
                }
            }

            // Fallback: audit-service endpoint (reads same eSign record + PDF on disk)
            const fallback = await AuditService.downloadAuditorSignedReport(userName);
            const fallbackType = fallback.headers?.['content-type'] || 'application/pdf';
            if (String(fallbackType).includes('application/json') || String(fallbackType).includes('text/')) {
                showAlert({
                    messageTitle: 'Download Error',
                    messageContent: 'Signed audit report is not available.',
                    confirmText: 'Ok',
                });
                return;
            }
            saveBlobDownload(fallback.data, fallbackType, 'AuditReport.pdf');
        } catch (error) {
            console.error('Error downloading audit report:', error);
            const status = error?.response?.status;
            showAlert({
                messageTitle: 'Download Error',
                messageContent: status === 404
                    ? 'Signed audit report is not available. The auditors may not have completed eSign, or the signed file could not be retrieved.'
                    : 'Failed to download the audit report.',
                confirmText: 'Ok',
            });
        }
    };


     const viewTracker = (status) => {
         showAlert({
            messageTitle: 'Application Tracker',
            messageContent: <SingleUserTracker status={status} />,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            fullWidth: true,
            maxWidth: 'md',
            closeText: 'Close',
          
           
        });
    };
    

    const handlePaymentApplicationForm= (cid) => {
        

          showAlert({
            messageTitle: 'Application Payment',
            messageContent: <OfflinePaymentPage cid={cid} ref={ref} />,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            fullWidth: true,
            maxWidth: 'md',
            buttonOneText: 'Submit',
            buttonTwoText: 'Reset',
            onButtonOneClick: ()=>handleDDSubmit(),
            onButtonTwoClick: ()=>handleDDReset()
        });
    };



    // payment Proof

    const handleSubmitDocuments = () =>{
        ref.current.handleFormSubmit()
    }

    const handleResetForm = () =>{
        ref.current.handleReset()
    }

    const handlePaymentProofForm = (intentAppId) => {


        showAlert({
            messageTitle: 'Upload Payment Proof',
            messageContent: <PaymentProof ref={ref} intentAppId={intentAppId} refreshApplication={getAllApplicationType}/>,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            buttonOneText: "Submit",
            buttonTwoText: "Reset",
            onButtonOneClick: () => handleSubmitDocuments(),
            onButtonTwoClick: () => handleResetForm()

        })

        


    }



   
    

    /** What can be done with the application now: documents to open, and the applicant's next steps. */
    const getActions = (row) => {
        const { allowedActions: actions = [], intentAppId, status } = row;
        const can = (action) => hasLicenseAction(actions, action);
        const documents = [];
        const steps = [];

        if (can('VIEW')) {
            documents.push({ label: 'View Application', onClick: () => viewApplicationForm(row) });
        }
        if (can('DOWNLOAD')) {
            documents.push(isPendingAuditAcceptance(status, actions)
                ? { label: 'Download Audit Report', onClick: handleDownloadAuditReport }
                : { label: 'Download Application Form', onClick: () => handleDownload(intentAppId) });
        }
        if (can('TRACKER')) {
            documents.push({ label: 'Application Tracker', onClick: () => viewTracker(status) });
        }

        if (can('EDIT_FORM')) {
            steps.push({
                label: String(status).toLowerCase() === 'pending' ? 'Continue Application' : 'Edit Application',
                onClick: handleEditApplicationForm,
            });
        }
        if (can('PAYMENT')) {
            steps.push({ label: 'Make Payment', onClick: () => handlePaymentApplicationForm(intentAppId) });
        }
        if (can('UPLOAD_PAYMENT_PROOF')) {
            steps.push({ label: 'Upload Payment Proof', onClick: () => handlePaymentProofForm(intentAppId) });
        }
        if (can('UPLOAD_LICENSE_DOCUMENTS')) {
            steps.push({ label: 'Submit Bank Guarantee, Agreement & CSR', onClick: () => uploadRequiredDocuments(intentAppId) });
        }
        if (can('SELECT_AUDIT_AGENCY') && canSelectAuditAgency(status)) {
            steps.push({ label: 'Select Audit Agency', onClick: () => selectAuditAgency(intentAppId) });
        }
        if (can('NC_ACTION')) {
            steps.push({ label: 'Respond to NC', onClick: () => auditorControls(userName) });
        }
        if (can('AUDIT_ACCEPTANCE')) {
            const letterStep = {
                NONE: { label: 'Download Audit Acceptance Letter', onClick: downloadAuditAcceptanceLetter },
                DOWNLOADED: { label: 'Upload Audit Acceptance Letter', onClick: handleAcceptanceUploadClick },
                UPLOADED: { label: 'eSign Audit Acceptance Letter', onClick: startAcceptanceLetterEsign },
                SIGNED: { label: 'Audit Acceptance Letter eSigned', disabled: true },
            }[String(acceptanceLetterStatus || 'NONE').toUpperCase()];
            if (letterStep) steps.push(letterStep);
        }
        return { documents, steps };
    };

    const application = allApplicationFormList[0];
    const isReady = isAppTypeFound && listState !== 'loading';

    const renderPage = () => {
        if (!isReady) return null;
        if (application) {
            const typeName = allApplicationTypeList.find((type) => type.appTypeMasterId === application.appTypeMasterId)?.appType;
            return <ApplicationCard application={application} applicationType={typeName || applicationType.appType} {...getActions(application)} />;
        }
        if (listState === 'failed') return <ApplicationLoadError onRetry={getAllApplicationForm} />;
        return <StartApplication applicationType={applicationType.appType} onStart={handleEditApplicationForm} />;
    };

    return (
        <>
            <LoaderProgress open={isLoading || !isReady} />
            <input
                ref={acceptanceFileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                hidden
                onChange={handleAcceptanceFileSelected}
            />
            {renderPage()}
        </>
    );
};

export default ViewApplicationForm;

import { useEffect, useRef, useState } from "react";
import LicenseIssuanceService from "../../../service/LicenseIssuanceService/LicenseIssuanceService";
import LoaderProgress from "../../global/common/LoaderProgress";
import { Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import { DrawOutlined, FileDownloadOutlined, HighlightOffOutlined } from "@mui/icons-material";
import showAlert from "../../global/common/MessageBox/AlertService";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import ESPApplicationService from "../../../service/ESPApplicationService/ESPApplicationService";
import PreviewApplication from "./ESPApplication/PreviewApplication";
import PreviewPreviousApplication from "./ESPApplication/PreviewPreviousApplication";
import CessationNoticeFile from "./CessationLicense/CessationNoticeFile";
import CessationService from "../../../service/CessationService/CessationService";
import { encrypt } from "../../global/util/EncryptDecrypt";
import ViewCessationApplication from "./CessationLicense/ViewCessationApplication";

import ActionButton from '../../global/common/ActionButton';
import { cardSx, iconBoxSx, LicenseSummaryCard, StatusChip } from './licenseCards';
import LicenceTimeLeft from '../../dashboard/Dashboards/Licensee/LicenceTimeLeft';

const CESSATION_STATUS_LABELS = {
    cessation_form_submitted: 'Submitted for Scrutiny',
    approval_from_cca_officer: 'Pending CCA Approval',
    'Recommand For Rejection': 'Recommended for Rejection',
    reject_from_cca_officer: 'Sent Back for Correction',
    'cessace the licensee': 'License Ceased',
};

const OptionCard = ({ icon: Icon, title, description, buttonText, onClick, disabled = false }) => (
    <Box component="section" sx={{ ...cardSx, p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
            <Box aria-hidden sx={iconBoxSx}><Icon /></Box>
            <Box sx={{ minWidth: 0 }}>
                <Typography component="h2" variant="subtitle1" sx={{ fontWeight: 700 }}>{title}</Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>{description}</Typography>
            </Box>
        </Box>
        <Button type="button" variant="contained" onClick={onClick} disabled={disabled} sx={{ mt: 'auto', alignSelf: 'flex-start' }}>
            {buttonText}
        </Button>
    </Box>
);

const ApplicationsTable = ({ title, rows }) => (
    <Box component="section" sx={cardSx}>
        <Typography component="h2" variant="subtitle1" sx={{ px: 2.5, py: 1.5, fontWeight: 700 }}>{title}</Typography>
        <TableContainer>
            <Table size="small" aria-label={title} sx={{ minWidth: 620 }}>
                <TableHead>
                    <TableRow sx={{ backgroundColor: 'tablecolor.main' }}>
                        {['Sl. No.', 'Application Name', 'Application Number', 'Status', 'Action'].map((heading) => (
                            <TableCell key={heading} sx={{ color: 'tablecolor.text', fontWeight: 700, py: 1.25 }}>{heading}</TableCell>
                        ))}
                    </TableRow>
                </TableHead>
                <TableBody>
                    {rows.map((row, index) => (
                        <TableRow key={row.key} sx={{ '& td': { color: 'formcolor.text', borderColor: 'tablecolor.border', py: 1.25 }, '&:last-child td': { borderBottom: 0 } }}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell>{row.name}</TableCell>
                            <TableCell>{row.number || 'Not Generated'}</TableCell>
                            <TableCell><StatusChip status={row.status} /></TableCell>
                            <TableCell>{row.actions}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    </Box>
);

const ViewLicense = () => {

    const [licenseDetails, setLicenseDetails] = useState(null);
    const [licenseState, setLicenseState] = useState('loading');
    // undefined until the request finishes, so the Apply card does not flash first
    const [applicationDetails, setApplicationDetails] = useState(undefined);
    const [previousApplicationDetails, setPreviousApplicationDetails] = useState([]);
    const [getAllLicenseId, setAllLicenseId] = useState({});
    const [getAllCessationAppUndertakings, setAllCessationAppUndertakings] = useState([]);

    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath);
    const userName = useSelector((state) => state.jwtAuthentication.username);



    const ref = useRef();

    const handleSubmitDocuments = () => {
        ref.current.handleFormSubmit()
    }

    const handleResetForm = () => {
        ref.current.handleReset()
    }

    const getLicenseDetailsByUsername = () => {

        setIsLoading(true);
        LicenseIssuanceService.getLicenseDetails()
            .then((res) => {
                setLicenseDetails(res.data);
                setLicenseState('loaded');
            })
            .catch((err) => {
                setLicenseState('failed');
            })
            .finally(() => {
                setIsLoading(false);
            })


    }

    const getApplicationDetails = () => {

        setIsLoading(true);
        ESPApplicationService.getApplicationDetails()
            .then((res) => {
                setApplicationDetails(res.data);
            })
            .catch((err) => {
                setApplicationDetails(null);
            })
            .finally(() => {
                setIsLoading(false);
            })
    }

    



   // Function to fetch license details
   const getAllLicenseDetails = async () => {
    setIsLoading(true);

    if (!licenseDetails?.licenseId) {
        return;
    }

    try {
        const response = await CessationService.getAllLicenseId(licenseDetails?.licenseId);
        setAllLicenseId(response.data); 
       
    } catch (err) {
        console.error("Error fetching license details:", err);
      
        setAllLicenseId(null); 
    } finally {
        setIsLoading(false); 
    }
};


useEffect(() => {
    if (licenseDetails?.licenseId) {
        getAllLicenseDetails();
    }
}, [licenseDetails]);


   

  

    const getAllCessationAppUndertaking = () => {
        setIsLoading(true);
       
        CessationService.getAllDataByCessationAppId( encrypt(getAllLicenseId?.cessationAppId))
            .then((res) => {
                setAllCessationAppUndertakings(res.data);
            })
            .catch((err) => {
                console.error(err);
                setAllCessationAppUndertakings(null);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };


    useEffect(() => {
        if (getAllLicenseId?.cessationAppId) {
            getAllCessationAppUndertaking();
        }
    }, [getAllLicenseId?.cessationAppId]);

    const getPreviousApplicationDetails = () => {
        setIsLoading(true);
        ESPApplicationService.getPreviousApplicationDetails()
            .then((res) => {
                setPreviousApplicationDetails(res.data);
            })
            .catch((err) => {
                setPreviousApplicationDetails(null);
            })
            .finally(() => {
                setIsLoading(false);
            })
    }

    const handleDownload = async (id) => {
        try {

            const response = await LicenseIssuanceService.viewLicenseDocument(id);
            const blob = new Blob([response.data], { type: response.headers['content-type'] });
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            const extension = /\.[A-Za-z0-9]+$/.exec(licenseDetails.licenseCertificate || '')?.[0] || '.pdf';
            const filename = `CALicense${extension}`;

            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            showAlert({
                messageTitle: 'Error',
                messageContent: 'Error downloading the license certificate. Please try again later.',
                confirmText: 'OK',
            });
        }
    };


    const downloadApplicationForm = async () => {
        try {

            const response = await ESPApplicationService.downloadApplicationForm();
            const blob = new Blob([response.data], { type: response.headers['content-type'] });
            const link = document.createElement('a');
            link.href = window.URL.createObjectURL(blob);
            const contentDisposition = response.headers['content-disposition'];
            const filename = "ApplicationForm";

            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error('Error viewing file:', error);
        }
    };

    const editApplication = () => {
        navigate(`${rolePath}/viewlicense/espapplication`);
    }


    const viewPrevApplicationDetails = (id) => {

        showAlert({
            messageTitle: 'View',
            messageContent: (<><PreviewPreviousApplication espappid={id} /></>),
            confirmText: 'Ok',
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            fullWidth: true,
            maxWidth: "md"
        });

    }

    const viewApplication = () => {

        showAlert({
            messageTitle: 'View',
            messageContent: (<><PreviewApplication /></>),
            confirmText: 'Ok',
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            fullWidth: true,
            maxWidth: "md"
        });
    }

    const handleConfrimSubmit = () => {

        navigate(`${rolePath}/viewlicense/espapplication`);

    }

    const viewCessationApplication = () => {

        showAlert({
            messageTitle: 'View Cessation Document',
            messageContent: (<><ViewCessationApplication id={encrypt(getAllLicenseId?.cessationAppId)}/></>),
            confirmText: 'Ok',
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            fullWidth: true,
            maxWidth: "md"
        });
    }

    const applyForESP = () => {

        showAlert({
            messageTitle: 'Confirm',
            messageContent: 'Are you sure, you want to apply for eSign Service Provider?',
            confirmText: 'Yes',
            closeText: 'No',

            onConfirm: () => handleConfrimSubmit()
        })

    }
    const uploadForCessation = () => {

        showAlert({
            messageTitle: 'Confirm',
            messageContent: 'Are you sure you want to Upload for the cessation notice file of this application?',
            confirmText: 'Yes',
            closeText: 'No',

            onConfirm: () => handleSubmit()
        })

    }

    const handleSubmit = () => {

        showAlert({
            messageTitle: 'Cessation Upload Notice File',
            messageContent: <CessationNoticeFile ref={ref} applicantUsername={userName} refreshList={licenseDetails} onUploaded={getAllLicenseDetails} />,
            enableHeaderCloseBtn: true,
            disableOutsideKeyDown: true,
            buttonOneText: "Submit",
            buttonTwoText: "Reset",
            onButtonOneClick: () => handleSubmitDocuments(),
            onButtonTwoClick: () => handleResetForm()

        })
    }



    const applyForCessation = () => {

        showAlert({
            messageTitle: 'Confirm',
            messageContent: 'Are you sure you want to apply for the cessation  of this application?',
            confirmText: 'Yes',
            closeText: 'No',

            onConfirm: () => handleApplySubmit()
        })



    }

    const handleApplySubmit = () => {
        const encryptedId = encodeURIComponent(encrypt(getAllLicenseId?.cessationAppId));
        navigate(`${rolePath}/viewlicense/licensecessationchecklist/${encryptedId}`);
    }


    const handleEditApplySubmit = () => {
        const encryptedId = encodeURIComponent(encrypt(getAllLicenseId?.cessationAppId));
        navigate(`${rolePath}/viewlicense/editlicensecessationchecklist/${encryptedId}`);
    }



    useEffect(() => {

        getLicenseDetailsByUsername();
        getApplicationDetails();
        getPreviousApplicationDetails();
    }, [])


    const hasLicense = Boolean(licenseDetails?.licenseId);
    const isActive = licenseDetails?.status === 'Active';
    const hasCessation = getAllCessationAppUndertakings?.length > 0;
    const canApplyForESP = isActive && applicationDetails !== undefined && !applicationDetails;
    const showCessationOption = isActive && !hasCessation;
    const canApplyForCessation = getAllLicenseId?.status === 'ApprovedNotice';
    // An uploaded notice stays 'Active' until CCA approves it ('ApprovedNotice') or rejects it ('Inactive').
    const noticeAwaitingApproval = getAllLicenseId?.status === 'Active';
    const cessationCard = canApplyForCessation
        ? {
            description: 'Your cessation notice is approved by CCA. Start the cessation of license procedure.',
            buttonText: 'Start Cessation Procedure',
            onClick: applyForCessation,
        }
        : noticeAwaitingApproval
            ? {
                description: 'Your cessation notice has been uploaded and is with CCA for approval. You can start the cessation procedure once it is approved.',
                buttonText: 'Notice Awaiting CCA Approval',
                disabled: true,
            }
            : {
                description: 'To stop operating as a Certifying Authority, first upload your cessation notice.',
                buttonText: 'Upload Notice',
                onClick: uploadForCessation,
            };
    const espStatus = applicationDetails?.applicationStatus;

    const currentApplications = [];
    if (hasCessation) {
        currentApplications.push({
            key: 'cessation',
            name: 'License Cessation',
            number: getAllLicenseId?.userName,
            status: CESSATION_STATUS_LABELS[getAllLicenseId?.status] || getAllLicenseId?.status,
            actions: (
                <>
                    <ActionButton label="View" color="success" onClick={viewCessationApplication} />
                    {getAllLicenseId?.status === 'reject_from_cca_officer' && (
                        <ActionButton label="Edit" color="info" onClick={handleEditApplySubmit} />
                    )}
                </>
            ),
        });
    }
    if (applicationDetails) {
        currentApplications.push({
            key: 'esp',
            name: 'eSign Service Provider',
            number: applicationDetails.applicationNumber,
            status: espStatus,
            actions: (
                <>
                    <ActionButton label="View" color="success" onClick={viewApplication} />
                    {(espStatus === 'Not Completed' || espStatus === 'Under Review') && (
                        <ActionButton label="Edit" color="info" onClick={editApplication} />
                    )}
                    {espStatus !== 'Not Completed' && (
                        <ActionButton label="Download" color="info" onClick={downloadApplicationForm} />
                    )}
                </>
            ),
        });
    }

    const previousApplications = (previousApplicationDetails || []).map((item, index) => ({
        key: item.esignLicenseeAppId ?? index,
        name: 'eSign Service Provider',
        number: item.applicationNumber,
        status: item.applicationStatus,
        actions: <ActionButton label="View" color="success" onClick={() => viewPrevApplicationDetails(item.esignLicenseeAppId)} />,
    }));

    return (
        <>
            <LoaderProgress open={isLoading} />

            <Box sx={{ width: '100%', maxWidth: 1040, mx: 'auto', mt: 2, mb: 3, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 3 }}>

                {hasLicense && (
                    <LicenceTimeLeft expiryDate={licenseDetails.expiryDate} issueDate={licenseDetails.issueDate} />
                )}

                {hasLicense && (
                    <LicenseSummaryCard
                        title="Certifying Authority License"
                        status={licenseDetails.status}
                        serialNo={licenseDetails.serialNo}
                        issueDate={licenseDetails.issueDate}
                        expiryDate={licenseDetails.expiryDate}
                        action={(
                            <Button
                                type="button"
                                variant="outlined"
                                color="inherit"
                                startIcon={<FileDownloadOutlined />}
                                onClick={() => handleDownload(licenseDetails.licenseId)}
                                sx={{ color: 'inherit', borderColor: 'currentColor', '&:hover': { color: 'inherit', borderColor: 'currentColor', backgroundColor: 'rgba(127, 127, 127, 0.25)' } }}
                            >
                                Download Certificate
                            </Button>
                        )}
                    />
                )}

                {!hasLicense && licenseState !== 'loading' && (
                    <Box sx={{ ...cardSx, p: 4, textAlign: 'center' }}>
                        <Typography role="status">
                            {licenseState === 'failed' ? 'Unable to load your license details. Please try again later.' : 'No active license found.'}
                        </Typography>
                    </Box>
                )}

                {currentApplications.length > 0 && <ApplicationsTable title="Applications" rows={currentApplications} />}

                {(canApplyForESP || showCessationOption) && (
                    <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(auto-fit, minmax(380px, 1fr))' } }}>
                        {canApplyForESP && (
                            <OptionCard
                                icon={DrawOutlined}
                                title="Become an eSign Service Provider"
                                description="Apply to offer eSign services under your CA license."
                                buttonText="Apply"
                                onClick={applyForESP}
                            />
                        )}
                        {showCessationOption && (
                            <OptionCard
                                icon={HighlightOffOutlined}
                                title="Cessation of License"
                                {...cessationCard}
                            />
                        )}
                    </Box>
                )}

                {previousApplications.length > 0 && <ApplicationsTable title="Previous Applications" rows={previousApplications} />}
            </Box>
        </>
    );
}

export default ViewLicense;

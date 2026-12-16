import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { FormControl, FormHelperText, Typography, InputLabel, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Select, MenuItem, Tooltip } from '@mui/material';
import react, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Captcha from '../../global/util/Captcha';
import LoaderProgress from '../../global/common/LoaderProgress';
import showAlert from '../../global/common/MessageBox/AlertService';
import AuditAgency from '../../../service/AdminService/AuditAgency';
import AuditorCertificateTypeService from '../../../service/AdminService/AuditorCertificateTypeService';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import styled from '@emotion/styled';
import AnnualAuditService from '../../../service/AnnualAuditService/AnnualAuditService';
import useAnnualAuditRoute from '../../global/util/useAnnualAuditRoute';
import FormWrapper from '../../global/util/FormWrapper';
import ActionButton from '../../global/common/ActionButton';

const EMPTY_AUDITOR_ROW = { auditorName: '', certificateType: '', file: null, date: '' };
const FALLBACK_CERTIFICATE_TYPES = ['ISO 27001', 'CISA'];

const normalizeCert = (value) => (value || '').trim().toLowerCase();

const isBothCert = (value) => {
    const v = normalizeCert(value);
    return (
        v === 'both' ||
        (v.includes('iso') && (v.includes('cisa') || v.includes('ciso')))
    );
};

const isIsoCert = (value) => {
    const v = normalizeCert(value);
    return v.includes('iso') && !isBothCert(value);
};

const isOtherCert = (value) => {
    const v = normalizeCert(value);
    if (!v || isBothCert(value) || isIsoCert(value)) return false;
    return (
        v.includes('cisa') ||
        v.includes('ciso') ||
        v.includes('disa') ||
        v.includes('cissp')
    );
};

const isSameCertFamily = (a, b) => {
    if (!a || !b) return false;
    if (isIsoCert(a) && isIsoCert(b)) return true;
    if (isOtherCert(a) && isOtherCert(b)) return true;
    return normalizeCert(a) === normalizeCert(b);
};

const getAuditorDisplayName = (auditor) =>
    `${auditor?.firstName || ''} ${auditor?.lastName || ''}`.trim();

const getAuditorCertProfile = (auditor) => auditor?.certificateType || '';

const auditorHoldsCert = (auditor, selectedCert) => {
    if (!selectedCert) return true;
    const profile = getAuditorCertProfile(auditor);
    if (!profile) return true;
    if (isBothCert(profile)) {
        return isIsoCert(selectedCert) || isOtherCert(selectedCert);
    }
    if (isIsoCert(selectedCert)) return isIsoCert(profile);
    if (isOtherCert(selectedCert)) return isOtherCert(profile);
    return normalizeCert(profile) === normalizeCert(selectedCert);
};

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

const errorMsg = {
    AuditAgencyName: {
        blank: 'Please select Audit Agency Name.',
    },
    captchaError: {
        blank: 'Please enter captcha.',
    },
};

const getSubmitErrorMessage = (err) => {
    const data = err?.response?.data;
    if (typeof data === 'string' && data.trim()) {
        return data;
    }
    if (data?.message) {
        return data.message;
    }
    return 'Request failed. Please try again later.';
};

const AuditorDetails = (() => {
    const { userName: ApplicantUserName } = useAnnualAuditRoute();
    const loggedInUsername = useSelector((state) => state.jwtAuthentication.username);
    const rolePath = useSelector((state) => state.jwtAuthentication.rolePath) || '/auditagency';
    const [audiAgencyFormValues, setAudiAgencyFormValues] = useState({
        auditAgencyName: '',
        applicantUserName: ApplicantUserName,
        intentAppId: '',
        undertakingFile: null,
        auditors: [],
        auditorDesscription: [{ ...EMPTY_AUDITOR_ROW }, { ...EMPTY_AUDITOR_ROW }],
        auditScope: [{ auditTitle: '', description: '', startDate: '', endDate: '' }],
    });
    const [formErrors, setFormErrors] = useState({});
    const [captchaText, setCaptchaText] = useState('');
    const [captchaInput, setCaptchaInput] = useState('');
    const [isLoading, setLoading] = useState(false);
    const [allAuditAgencyList, setAllAuditAgencyList] = useState([]);
    const [allAuditAgencySelectionList, setAllAuditAgencySelectionList] = useState([]);
    const [certificateTypes, setCertificateTypes] = useState(FALLBACK_CERTIFICATE_TYPES);
    const [fileInputKey, setFileInputKey] = useState(Date.now());
    const [fileName, setFileName] = useState('');

    const handleReset = () => {
        setAudiAgencyFormValues((prev) => ({
            ...prev,
            undertakingFile: null,
            auditorDesscription: [{ ...EMPTY_AUDITOR_ROW }, { ...EMPTY_AUDITOR_ROW }],
            auditScope: [{ auditTitle: '', description: '', startDate: '', endDate: '' }],
        }));
        setFileName('');
        setFileInputKey(Date.now());
        setCaptchaInput('');
        setFormErrors({});
    };

    const handleSelectChange = (index, field, value) => {
        setAudiAgencyFormValues((prev) => {
            const updatedRows = (prev.auditorDesscription || []).map((row, i) =>
                i === index ? { ...row } : row
            );
            const row = { ...updatedRows[index], [field]: value };
            const auditors = prev.auditors || [];

            if (field === 'auditorName') {
                const auditor = auditors.find(
                    (item) => getAuditorDisplayName(item) === value
                );
                if (
                    row.certificateType &&
                    auditor &&
                    !auditorHoldsCert(auditor, row.certificateType)
                ) {
                    row.certificateType = '';
                }
            }

            if (field === 'certificateType') {
                const auditor = auditors.find(
                    (item) => getAuditorDisplayName(item) === (row.auditorName || '').trim()
                );
                if (row.auditorName && auditor && !auditorHoldsCert(auditor, value)) {
                    row.auditorName = '';
                }
            }

            updatedRows[index] = row;
            return { ...prev, auditorDesscription: updatedRows };
        });
    };

    const handleFileChange = (index, event) => {
        const file = event.target.files?.[0] || null;
        setAudiAgencyFormValues((prev) => {
            const updatedRows = (prev.auditorDesscription || []).map((row, i) =>
                i === index ? { ...row, file } : row
            );
            return { ...prev, auditorDesscription: updatedRows };
        });
    };

    const getAvailableAuditorsForRow = (rowIndex) => {
        const rows = audiAgencyFormValues.auditorDesscription || [];
        const allAuditors = audiAgencyFormValues.auditors || [];
        const currentRow = rows[rowIndex] || {};
        const currentName = (currentRow.auditorName || '').trim();

        const usedAuditorNames = new Set(
            rows
                .map((row, i) =>
                    i !== rowIndex && row.auditorName ? row.auditorName.trim() : null
                )
                .filter(Boolean)
        );

        const usedCertTypes = rows
            .map((row, i) => (i !== rowIndex ? row.certificateType : null))
            .filter(Boolean);

        return allAuditors.filter((auditor) => {
            const name = getAuditorDisplayName(auditor);
            if (!name) return false;

            if (currentName && name === currentName) return true;
            if (usedAuditorNames.has(name)) return false;

            const profile = getAuditorCertProfile(auditor);
            for (const usedCert of usedCertTypes) {
                if (isIsoCert(usedCert) && isIsoCert(profile)) return false;
                if (isOtherCert(usedCert) && isOtherCert(profile)) return false;
            }

            if (
                currentRow.certificateType &&
                !auditorHoldsCert(auditor, currentRow.certificateType)
            ) {
                return false;
            }

            return true;
        });
    };

    const getAvailableCertificateTypesForRow = (rowIndex) => {
        const rows = audiAgencyFormValues.auditorDesscription || [];
        const currentRow = rows[rowIndex] || {};
        const usedCertTypes = rows
            .map((row, i) => (i !== rowIndex ? row.certificateType : null))
            .filter(Boolean);

        let types = (certificateTypes || []).filter((type) => !isBothCert(type));

        types = types.filter((type) => {
            if (
                currentRow.certificateType &&
                normalizeCert(type) === normalizeCert(currentRow.certificateType)
            ) {
                return true;
            }
            return !usedCertTypes.some((used) => isSameCertFamily(used, type));
        });

        if (currentRow.auditorName) {
            const auditor = (audiAgencyFormValues.auditors || []).find(
                (item) =>
                    getAuditorDisplayName(item) === currentRow.auditorName.trim()
            );
            if (auditor) {
                types = types.filter((type) => auditorHoldsCert(auditor, type));
            }
        }

        return types;
    };

    const handleFilesChange = (e) => {
        const file = e.target.files[0];
        if (!file) {
            return;
        }
        if (file.type !== 'application/pdf') {
            alert('Only PDF files are allowed!');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            alert('File size exceeds 5 MB!');
            return;
        }
        setAudiAgencyFormValues((prevValues) => ({
            ...prevValues,
            undertakingFile: file,
        }));
        setFileName(file.name);
    };

    const handleAddRow = () => {
        setAudiAgencyFormValues((prevState) => ({
            ...prevState,
            auditorDesscription: [
                ...(prevState.auditorDesscription || []),
                { ...EMPTY_AUDITOR_ROW },
            ],
        }));
    };

    const handleAddAuditScopeRow = () => {
        setAudiAgencyFormValues((prev) => ({
            ...prev,
            auditScope: [
                ...(prev.auditScope || []),
                { auditTitle: '', description: '', startDate: '', endDate: '' },
            ],
        }));
    };

    const handleDeleteRow = (index) => {
        setAudiAgencyFormValues((prevState) => {
            const remaining = (prevState.auditorDesscription || []).filter(
                (_, i) => i !== index
            );
            return {
                ...prevState,
                auditorDesscription:
                    remaining.length >= 2
                        ? remaining
                        : [...remaining, { ...EMPTY_AUDITOR_ROW }].slice(0, 2),
            };
        });
    };

    const handleDeleteAuditScopeRow = (index) => {
        setAudiAgencyFormValues((prev) => ({
            ...prev,
            auditScope: (prev.auditScope || []).filter((_, i) => i !== index),
        }));
    };

    const handleStartDateChange = (index, value) => {
        setAudiAgencyFormValues((prev) => {
            const auditScope = (prev.auditScope || []).map((row, i) =>
                i === index ? { ...row, startDate: value } : row
            );
            return { ...prev, auditScope };
        });
    };

    const handleEndDateChange = (index, value) => {
        setAudiAgencyFormValues((prev) => {
            const auditScope = (prev.auditScope || []).map((row, i) =>
                i === index ? { ...row, endDate: value } : row
            );
            return { ...prev, auditScope };
        });
    };

    const handleDescriptionChange = (index, value) => {
        setAudiAgencyFormValues((prev) => {
            const auditScope = (prev.auditScope || []).map((row, i) =>
                i === index ? { ...row, description: value } : row
            );
            return { ...prev, auditScope };
        });
    };

    const handleAuditTitleChange = (index, value) => {
        setAudiAgencyFormValues((prev) => {
            const auditScope = (prev.auditScope || []).map((row, i) =>
                i === index ? { ...row, auditTitle: value } : row
            );
            return { ...prev, auditScope };
        });
    };

    const getAllAuditAgency = async () => {
        try {
            setLoading(true);
            const response = await AuditAgency.getAllAuditAgencyList();
            setAllAuditAgencyList(response.data || []);
        } catch (error) {
            showAlert({
                messageTitle: 'Error',
                messageContent: 'Failed to fetch audit agencies.',
            });
        } finally {
            setLoading(false);
        }
    };

    const getAllAuditAgencySelection = async () => {
        try {
            setLoading(true);
            const response = await AnnualAuditService.getAllAuditSelectionByUsername(loggedInUsername);
            const auditAgencySelectionList = response.data || [];
            setAllAuditAgencySelectionList(auditAgencySelectionList);

            setAllAuditAgencyList((prevAgencyList) => {
                const selectedAgencyIds = new Set(
                    auditAgencySelectionList.map(({ auditAgencyId }) => String(auditAgencyId))
                );
                const selectedAgency = prevAgencyList.find((agency) =>
                    selectedAgencyIds.has(String(agency.auditAgencyId))
                );

                setAudiAgencyFormValues((prev) => ({
                    ...prev,
                    auditAgencyName: selectedAgency?.auditAgencyName || prev.auditAgencyName || 'N/A',
                    name: selectedAgency?.auditAgencyName || 'N/A',
                    mobileNo: selectedAgency?.phoneRecord || [],
                    emailId: selectedAgency?.emailId || [],
                    auditors: selectedAgency?.auditors || [],
                    applicantUserName: ApplicantUserName || prev.applicantUserName || '',
                    auditorDesscription:
                        prev.auditorDesscription?.length >= 2
                            ? prev.auditorDesscription
                            : [{ ...EMPTY_AUDITOR_ROW }, { ...EMPTY_AUDITOR_ROW }],
                }));

                return prevAgencyList;
            });
        } catch (error) {
            // Fallback for older data sets: unfiltered selection list
            try {
                const response = await AnnualAuditService.getAllAuditSelectionList();
                const selectionList = response.data || [];
                setAllAuditAgencySelectionList(selectionList);
                setAllAuditAgencyList((prevAgencyList) => {
                    const selectedAgency = prevAgencyList.find((agency) =>
                        selectionList.some(
                            (item) => String(item.auditAgencyId) === String(agency.auditAgencyId)
                        )
                    );
                    setAudiAgencyFormValues((prev) => ({
                        ...prev,
                        auditAgencyName: selectedAgency?.auditAgencyName || prev.auditAgencyName || 'N/A',
                        name: selectedAgency?.auditAgencyName || 'N/A',
                        mobileNo: selectedAgency?.phoneRecord || [],
                        emailId: selectedAgency?.emailId || [],
                        auditors: selectedAgency?.auditors || [],
                        applicantUserName: ApplicantUserName || prev.applicantUserName || '',
                    }));
                    return prevAgencyList;
                });
            } catch (fallbackError) {
                showAlert({
                    messageTitle: 'Error',
                    messageContent: 'Failed to fetch audit agencies.',
                });
            }
        } finally {
            setLoading(false);
        }
    };

    const loadCertificateTypes = async () => {
        try {
            const response = await AuditorCertificateTypeService.getAllAuditorCertificateTypeList();
            const list = Array.isArray(response?.data) ? response.data : [];
            const activeTypes = list
                .filter((item) => item?.status === 'Active' && item?.certificateName)
                .map((item) => item.certificateName)
                .filter((name) => !isBothCert(name));
            if (activeTypes.length > 0) {
                setCertificateTypes(activeTypes);
            }
        } catch (error) {
            console.warn('Failed to load auditor certificate types, using fallback list.', error);
        }
    };

    useEffect(() => {
        loadCertificateTypes();
        getAllAuditAgency().then(() => getAllAuditAgencySelection());
    }, []);

    useEffect(() => {
        if (ApplicantUserName) {
            setAudiAgencyFormValues((prev) => ({
                ...prev,
                applicantUserName: ApplicantUserName,
            }));
        }
    }, [ApplicantUserName]);

    const validateForm = () => {
        const errors = {};

        if (!ApplicantUserName) {
            errors.applicant =
                'Invalid applicant reference. Please open this page from the annual audit list again.';
        }

        if (!audiAgencyFormValues.auditAgencyName && !audiAgencyFormValues.name) {
            errors.auditAgencyName = errorMsg.AuditAgencyName.blank;
        }

        if (!audiAgencyFormValues.undertakingFile) {
            errors.file1 = 'Please upload undertaking file (PDF, max 5 MB).';
        }

        const auditorRows = audiAgencyFormValues.auditorDesscription || [];
        const completedAuditorRows = auditorRows.filter(
            (row) =>
                row.auditorName?.trim() &&
                row.certificateType?.trim() &&
                row.file
        );

        if (completedAuditorRows.length < 2) {
            errors.auditors = 'Minimum 2 Auditor Details are Required';
        } else {
            auditorRows.forEach((row, index) => {
                const hasAnyValue =
                    row.auditorName?.trim() ||
                    row.certificateType?.trim() ||
                    row.file ||
                    row.date;
                if (!hasAnyValue) return;

                if (!row.auditorName?.trim()) {
                    errors[`auditorName_${index}`] = `Auditor name is required for row ${index + 1}.`;
                }
                if (!row.certificateType?.trim()) {
                    errors[`certificateType_${index}`] = `Certificate type is required for row ${index + 1}.`;
                }
                if (!row.file) {
                    errors[`auditorFile_${index}`] = `Certificate file is required for row ${index + 1}.`;
                }
                if (!(row.certificateExpiry || row.date)) {
                    errors[`certificateExpiry_${index}`] = `Certificate expiry is required for row ${index + 1}.`;
                }
            });
        }

        const scopeRows = audiAgencyFormValues.auditScope || [];
        if (!scopeRows.length) {
            errors.auditScope = 'Please add at least one audit schedule.';
        } else {
            scopeRows.forEach((row, index) => {
                if (!row.auditTitle?.trim()) {
                    errors[`auditTitle_${index}`] = `Audit title is required for row ${index + 1}.`;
                }
                if (!row.description?.trim()) {
                    errors[`description_${index}`] = `Description is required for row ${index + 1}.`;
                }
                if (!row.startDate?.trim()) {
                    errors[`startDate_${index}`] = `Start date is required for row ${index + 1}.`;
                }
                if (!row.endDate?.trim()) {
                    errors[`endDate_${index}`] = `End date is required for row ${index + 1}.`;
                }
            });
        }

        if (!captchaInput) {
            errors.captcha = errorMsg.captchaError.blank;
        } else if (captchaInput !== captchaText) {
            errors.captcha = 'Captcha does not match.';
        }

        return errors;
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const errors = validateForm();
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            showAlert({
                messageTitle: 'Error',
                messageContent: errors.auditors || Object.values(errors)[0],
                confirmText: 'Ok',
            });
            return;
        }

        showAlert({
            messageTitle: 'Confirm',
            messageContent:
                'Are you sure, you want to submit? You cannot Upload Undertaking & Auditors Details again. Please verify before the Upload Undertaking & Auditors Details.',
            confirmText: 'Yes',
            closeText: 'No',
            fullWidth: true,
            maxWidth: 'md',
            onConfirm: () => handleConfrimSubmit(),
        });
    };

    const handleConfrimSubmit = () => {
        const formData = new FormData();

        formData.append(
            'auditAgencyName',
            audiAgencyFormValues.auditAgencyName || audiAgencyFormValues.name || ''
        );
        formData.append('intentAppId', audiAgencyFormValues.intentAppId || '');
        formData.append(
            'applicantUserName',
            audiAgencyFormValues.applicantUserName || ApplicantUserName
        );
        if (audiAgencyFormValues.undertakingFile) {
            formData.append('undertakingFile', audiAgencyFormValues.undertakingFile);
        }

        audiAgencyFormValues.auditorDesscription.forEach((item, index) => {
            formData.append(`auditorDesscription[${index}].auditorName`, item.auditorName);
            formData.append(
                `auditorDesscription[${index}].certificateType`,
                item.certificateType
            );
            const expiry = item.certificateExpiry || item.date || '';
            if (expiry) {
                formData.append(
                    `auditorDesscription[${index}].certificateExpiry`,
                    expiry
                );
            }
            if (item.file) {
                formData.append(`auditorDesscription[${index}].file`, item.file);
            }
        });

        audiAgencyFormValues.auditScope.forEach((item, index) => {
            formData.append(`auditScope[${index}].auditTitle`, item.auditTitle);
            formData.append(`auditScope[${index}].description`, item.description);
            formData.append(`auditScope[${index}].startDate`, item.startDate);
            formData.append(`auditScope[${index}].endDate`, item.endDate);
        });

        setLoading(true);

        AnnualAuditService.submitAuditForm(formData)
            .then((response) =>
                showAlert({
                    messageTitle: 'Success',
                    messageContent: response.data,
                    confirmText: 'Ok',
                    onConfirm: () => {
                        // Table list route (not the detail route that requires :id)
                        window.location.href = `${rolePath}/uploadannualundertaking`;
                    },
                })
            )
            .catch((err) => {
                showAlert({
                    messageTitle: 'Error',
                    messageContent: getSubmitErrorMessage(err),
                    confirmText: 'Ok',
                });
            })
            .finally(() => setLoading(false));
    };

    return (
        <>
            <LoaderProgress open={isLoading} />
            <FormWrapper headingText="Upload Undertaking & Auditors Details">
                <Box component="form" noValidate onSubmit={handleSubmit}>
                    <Grid container spacing={2} direction="column">
                        <Grid item xs={12}>
                            {audiAgencyFormValues?.name && (
                                <>
                                    <Grid container spacing={2}>
                                        <Grid item sm>
                                            <Typography variant="body2"><strong>Name:</strong></Typography>
                                        </Grid>
                                        <Grid item sm>
                                            <Typography variant="body2">{audiAgencyFormValues?.name || 'N/A'}</Typography>
                                        </Grid>
                                    </Grid>

                                    <Grid container spacing={2}>
                                        <Grid item xs>
                                            <Typography variant="body2"><strong>Mobile No.:</strong></Typography>
                                        </Grid>
                                        <Grid item sm>
                                            <Typography variant="body2">
                                                {audiAgencyFormValues?.mobileNo?.length > 0
                                                    ? audiAgencyFormValues.mobileNo
                                                        .map((mobileObj) => mobileObj.mobile)
                                                        .join(', ')
                                                    : 'N/A'}
                                            </Typography>
                                        </Grid>
                                    </Grid>

                                    <Grid container spacing={2}>
                                        <Grid item xs>
                                            <Typography variant="body2"><strong>Email ID:</strong></Typography>
                                        </Grid>
                                        <Grid item sm>
                                            <Typography variant="body2">
                                                {audiAgencyFormValues?.emailId?.length > 0
                                                    ? audiAgencyFormValues.emailId
                                                        .map((emailObj) => emailObj.email)
                                                        .join(', ')
                                                    : 'N/A'}
                                            </Typography>
                                        </Grid>
                                    </Grid>
                                </>
                            )}
                        </Grid>
                        <Grid item sm={6}>
                            <Typography variant="body1"><strong>1. Add Auditor Details:</strong></Typography>
                        </Grid>
                        <Grid item xs={12}>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: "tablecolor.main", color: "tablecolor.text" }}>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>Auditor Name</TableCell>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>Certificate Type</TableCell>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>Certificate Expiry</TableCell>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>File Upload</TableCell>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>Action</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {Array.isArray(audiAgencyFormValues?.auditorDesscription) &&
                                            (audiAgencyFormValues?.auditorDesscription || []).map((row, index) => (
                                                <TableRow key={index}>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <Select
                                                            value={row.auditorName || ''}
                                                            onChange={(event) =>
                                                                handleSelectChange(index, 'auditorName', event.target.value)
                                                            }
                                                            displayEmpty
                                                            fullWidth
                                                            size="small"
                                                            error={!!formErrors[`auditorName_${index}`]}
                                                        >
                                                            <MenuItem value="" disabled>Select Auditor</MenuItem>
                                                            {getAvailableAuditorsForRow(index).map((auditor, auditorIndex) => {
                                                                const displayName = getAuditorDisplayName(auditor);
                                                                return (
                                                                    <MenuItem key={`${displayName}-${auditorIndex}`} value={displayName}>
                                                                        {displayName || 'Unnamed Auditor'}
                                                                    </MenuItem>
                                                                );
                                                            })}
                                                        </Select>
                                                    </TableCell>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <Select
                                                            value={row.certificateType || ''}
                                                            onChange={(event) =>
                                                                handleSelectChange(index, 'certificateType', event.target.value)
                                                            }
                                                            displayEmpty
                                                            fullWidth
                                                            size="small"
                                                            error={!!formErrors[`certificateType_${index}`]}
                                                        >
                                                            <MenuItem value="" disabled>Select Certificate Type</MenuItem>
                                                            {getAvailableCertificateTypesForRow(index).map((type) => (
                                                                <MenuItem key={type} value={type}>{type}</MenuItem>
                                                            ))}
                                                        </Select>
                                                    </TableCell>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <TextField
                                                            type="date"
                                                            value={row.date || ''}
                                                            onChange={(event) =>
                                                                handleSelectChange(index, 'date', event.target.value)
                                                            }
                                                            InputLabelProps={{ shrink: true }}
                                                            size="small"
                                                            inputProps={{
                                                                min: new Date().toISOString().split('T')[0],
                                                            }}
                                                            fullWidth
                                                            error={!!formErrors[`certificateExpiry_${index}`]}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <input
                                                            type="file"
                                                            onChange={(event) => handleFileChange(index, event)}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <ActionButton
                                                            label="Delete"
                                                            color="error"
                                                            onClick={() => handleDeleteRow(index)}
                                                        />
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                    </TableBody>
                                </Table>
                                <Button
                                    variant="contained"
                                    onClick={handleAddRow}
                                    style={{ margin: '10px' }}
                                >
                                    Add Row
                                </Button>
                            </TableContainer>
                        </Grid>
                        <Grid item sm={6}>
                            <Typography variant="body1"><strong>2. Add Audit Schedule:</strong></Typography>
                        </Grid>
                        <Grid item xs={12}>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow sx={{ backgroundColor: "tablecolor.main", color: "tablecolor.text" }}>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>Audit Title</TableCell>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>Description</TableCell>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>Start Date</TableCell>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>End Date</TableCell>
                                            <TableCell sx={{ border: 0.5, borderColor: 'grey.100', fontWeight: 'bold' }}>Action</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {Array.isArray(audiAgencyFormValues?.auditScope) &&
                                            audiAgencyFormValues?.auditScope.map((row, index) => (
                                                <TableRow key={index}>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <TextField
                                                            placeholder="Audit Title"
                                                            value={row.auditTitle || ''}
                                                            onChange={(event) => handleAuditTitleChange(index, event.target.value)}
                                                            multiline
                                                            rows={3}
                                                            fullWidth
                                                            error={!!formErrors[`auditTitle_${index}`]}
                                                            InputProps={{ style: { padding: '10px' } }}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <TextField
                                                            placeholder="Description"
                                                            value={row.description || ''}
                                                            onChange={(event) => handleDescriptionChange(index, event.target.value)}
                                                            multiline
                                                            rows={3}
                                                            fullWidth
                                                            error={!!formErrors[`description_${index}`]}
                                                            InputProps={{ style: { padding: '10px' } }}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <TextField
                                                            type="date"
                                                            value={row.startDate || ''}
                                                            onChange={(event) => handleStartDateChange(index, event.target.value)}
                                                            InputLabelProps={{ shrink: true }}
                                                            inputProps={{
                                                                min: new Date().toISOString().split('T')[0],
                                                            }}
                                                            size="small"
                                                            fullWidth
                                                            error={!!formErrors[`startDate_${index}`]}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <TextField
                                                            type="date"
                                                            value={row.endDate || ''}
                                                            onChange={(event) => handleEndDateChange(index, event.target.value)}
                                                            InputLabelProps={{ shrink: true }}
                                                            inputProps={{
                                                                min: new Date().toISOString().split('T')[0],
                                                            }}
                                                            size="small"
                                                            fullWidth
                                                            error={!!formErrors[`endDate_${index}`]}
                                                        />
                                                    </TableCell>
                                                    <TableCell sx={{ border: 0.5, borderColor: 'grey.100' }}>
                                                        <ActionButton
                                                            label="Delete"
                                                            color="error"
                                                            onClick={() => handleDeleteAuditScopeRow(index)}
                                                        />
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                    </TableBody>
                                </Table>
                                <Button
                                    variant="contained"
                                    onClick={handleAddAuditScopeRow}
                                    style={{ margin: '10px' }}
                                >
                                    Add Row
                                </Button>
                            </TableContainer>
                        </Grid>
                        <Grid item sm={6}>
                            <Typography variant="body1"><strong>3. Upload Undertaking: (Only PDF and Max allowed size 5 MB)</strong></Typography>
                        </Grid>
                        <Grid item sm={11}>
                            <Grid container direction="row" sx={{ border: 1, borderColor: 'tablecolor.border', borderRadius: '5px' }}>
                                <Grid item>
                                    <Button
                                        component="label"
                                        variant="contained"
                                        startIcon={<CloudUploadIcon />}
                                    >
                                        Upload file
                                        <VisuallyHiddenInput
                                            key={fileInputKey}
                                            type="file"
                                            name="undertakingFile"
                                            onChange={handleFilesChange}
                                        />
                                    </Button>
                                </Grid>
                                <Grid item xs sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                    {fileName && (
                                        <Tooltip title={fileName} placement="top">
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    display: 'inline-block',
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    verticalAlign: 'middle',
                                                    textAlign: 'center',
                                                }}
                                            >
                                                {fileName}
                                            </Typography>
                                        </Tooltip>
                                    )}
                                </Grid>
                            </Grid>
                            {formErrors.file1 && (
                                <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                                    {formErrors.file1}
                                </Typography>
                            )}
                        </Grid>
                    </Grid>

                    <Grid
                        container
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <Grid item>
                            <Captcha
                                setCaptcha={setCaptchaText}
                                setCaptchaInput={setCaptchaInput}
                                captchaInput={captchaInput}
                                captchaError={!!formErrors.captcha}
                                captchaErrorMsg={formErrors.captcha}
                            />
                        </Grid>
                    </Grid>

                    <Grid
                        container
                        direction="row"
                        sx={{ mt: 4 }}
                        spacing={2}
                        justifyContent="center"
                        alignItems="center"
                    >
                        <Grid item>
                            <Button type="submit" fullWidth variant="contained" sx={{ minWidth: 110 }}>
                                Submit
                            </Button>
                        </Grid>
                        <Grid item>
                            <Button
                                type="button"
                                onClick={handleReset}
                                color="inherit"
                                fullWidth
                                variant="outlined"
                                sx={{ minWidth: 110, color: 'formcolor.text', borderColor: 'tablecolor.border' }}
                            >
                                Reset
                            </Button>
                        </Grid>
                    </Grid>
                </Box>
            </FormWrapper>
        </>
    );
});

export default AuditorDetails;

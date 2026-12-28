import { useEffect, useRef, useState } from 'react';
import { Alert, Avatar, Box, Button, Divider, Grid, InputLabel, MenuItem, TextField, Typography } from '@mui/material';
import ProfileService, { toDataUrl } from '../../../service/AuthService/ProfileService';
import { rejectButton } from '../../../components/global/common/decisionButtonStyles';
import { buildFullName, trimPart } from './profileNameUtils';

export const DEFAULT_PROFILE_IMAGE = '/images/profile.png';

const SALUTATIONS = ['Mr.', 'Mrs.', 'Ms.', 'Dr.', 'Prof.'];
const IMAGE_TYPES = ['image/jpeg', 'image/png'];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const RESEND_WAIT_SECONDS = 60; // same as in auth-service

const errorText = (err) => {
    const message = err.response?.data;
    return message && typeof message === 'string'
        ? message
        : 'Your request cannot be processed at this time. Please try again later.';
};

const validate = (values, contactChanged) => {
    const errors = {};
    if (!values.salutation) errors.salutation = 'Salutation cannot be empty.';
    if (!values.firstName) errors.firstName = 'First Name cannot be empty.';
    else if (!/^[A-Za-z]+$/.test(values.firstName)) errors.firstName = 'Only alphabets are allowed.';
    if (values.middleName && !/^[A-Za-z]+$/.test(values.middleName)) errors.middleName = 'Only alphabets are allowed.';
    if (!values.lastName) errors.lastName = 'Last Name cannot be empty.';
    else if (!/^[A-Za-z]+$/.test(values.lastName)) errors.lastName = 'Only alphabets are allowed.';
    if (!values.emailId) errors.emailId = 'Email Id cannot be empty.';
    else if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(values.emailId)) errors.emailId = 'Please enter valid email id.';
    if (!values.mobile) errors.mobile = 'Mobile Number cannot be empty.';
    else if (!/^[6-9]\d{9}$/.test(values.mobile)) errors.mobile = 'Enter 10 digits starting with 6, 7, 8 or 9.';
    if (contactChanged && !values.currentPassword) errors.currentPassword = 'Current Password cannot be empty.';
    return errors;
};

const DetailRow = ({ label, value }) => (
    <Grid container spacing={1} sx={{ py: 1 }}>
        <Grid item xs={12} sm={4}>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>{label}</Typography>
        </Grid>
        <Grid item xs={12} sm={8}>
            <Typography variant="body1">{value || 'N/A'}</Typography>
        </Grid>
    </Grid>
);

const Field = ({ name, label, required, form, children, sm = 6, maxLength, ...props }) => (
    <Grid item xs={12} sm={sm}>
        <InputLabel shrink={false} htmlFor={`profile-${name}`}>
            <Typography variant="body1">{label}{required && <span className="req-asterisk">*</span>}</Typography>
        </InputLabel>
        <TextField
            id={`profile-${name}`}
            name={name}
            size="small"
            margin="dense"
            fullWidth
            value={form.values[name]}
            onChange={form.onChange}
            error={!!form.errors[name]}
            helperText={form.errors[name] || ''}
            inputProps={{ maxLength }}
            {...props}
        >
            {children}
        </TextField>
    </Grid>
);

const EditForm = ({ profile, onSaved, onCancel }) => {
    const [values, setValues] = useState({
        salutation: SALUTATIONS.includes(profile.salutation) ? profile.salutation : '',
        firstName: trimPart(profile.firstName),
        middleName: trimPart(profile.middleName),
        lastName: trimPart(profile.lastName),
        emailId: trimPart(profile.emailId),
        mobile: trimPart(profile.mobile),
        currentPassword: '',
        emailOtp: '',
        mobileOtp: '',
    });
    const [errors, setErrors] = useState({});
    const [saveError, setSaveError] = useState('');
    const [isBusy, setBusy] = useState(false);
    const [isOtpStep, setOtpStep] = useState(false);
    const [resendIn, setResendIn] = useState(0);

    useEffect(() => {
        if (resendIn <= 0) return undefined;
        const timer = setTimeout(() => setResendIn(resendIn - 1), 1000);
        return () => clearTimeout(timer);
    }, [resendIn]);

    const { currentPassword, emailOtp, mobileOtp, ...typed } = values;
    const details = Object.fromEntries(Object.entries(typed).map(([key, value]) => [key, value.trim()]));
    const emailChanged = details.emailId !== trimPart(profile.emailId);
    const mobileChanged = details.mobile !== trimPart(profile.mobile);
    const contactChanged = emailChanged || mobileChanged;

    const onChange = ({ target }) => setValues((current) => ({ ...current, [target.name]: target.value }));

    const run = async (request) => {
        setSaveError('');
        setBusy(true);
        try {
            await request();
        } catch (err) {
            setSaveError(errorText(err));
        } finally {
            setBusy(false);
        }
    };

    const sendOtp = () => run(async () => {
        await ProfileService.sendContactOtp({ ...details, currentPassword });
        setValues((current) => ({ ...current, emailOtp: '', mobileOtp: '' }));
        setErrors({});
        setOtpStep(true);
        setResendIn(RESEND_WAIT_SECONDS);
    });

    const save = () => run(async () => {
        const response = await ProfileService.updateProfile({
            ...details,
            emailOtp: emailChanged ? emailOtp.trim() : null,
            mobileOtp: mobileChanged ? mobileOtp.trim() : null,
        });
        onSaved(details, response.data);
    });

    const handleSubmit = (event) => {
        event.preventDefault();
        const found = isOtpStep
            ? {
                ...(emailChanged && !/^\d{6}$/.test(emailOtp.trim()) && { emailOtp: 'Enter the 6 digit OTP.' }),
                ...(mobileChanged && !/^\d{6}$/.test(mobileOtp.trim()) && { mobileOtp: 'Enter the 6 digit OTP.' }),
            }
            : validate({ ...details, currentPassword }, contactChanged);
        setErrors(found);
        setSaveError('');
        if (Object.keys(found).length > 0) return;

        if (contactChanged && !isOtpStep) sendOtp();
        else save();
    };

    const goBack = () => {
        setOtpStep(false);
        setErrors({});
        setSaveError('');
    };

    const form = { values, errors, onChange };
    const submitText = isOtpStep ? 'Verify & Save' : contactChanged ? 'Send OTP' : 'Save';

    return (
        <Box component="form" noValidate onSubmit={handleSubmit}>
            {saveError && <Alert severity="error" sx={{ mb: 2 }}>{saveError}</Alert>}
            {isOtpStep ? (
                <Grid container spacing={1.5}>
                    <Grid item xs={12}>
                        <Alert severity="info">
                            Enter the OTP sent to your new contact details. It is valid for 5 minutes.
                        </Alert>
                    </Grid>
                    {emailChanged && (
                        <Field name="emailOtp" label={`Email OTP (sent to ${details.emailId})`} required form={form} sm={12}
                            maxLength={6} autoComplete="one-time-code" />
                    )}
                    {mobileChanged && (
                        <Field name="mobileOtp" label={`Mobile OTP (sent to +91 - ${details.mobile})`} required form={form} sm={12}
                            maxLength={6} autoComplete="one-time-code" />
                    )}
                    <Grid item xs={12} sx={{ textAlign: 'center' }}>
                        <Button size="small" onClick={sendOtp} disabled={isBusy || resendIn > 0}>
                            {resendIn > 0 ? `Resend OTP in ${resendIn}s` : 'Resend OTP'}
                        </Button>
                    </Grid>
                </Grid>
            ) : (
                <Grid container spacing={1.5}>
                    <Field name="salutation" label="Salutation" required form={form} select>
                        {SALUTATIONS.map((item) => <MenuItem key={item} value={item}>{item}</MenuItem>)}
                    </Field>
                    <Field name="firstName" label="First Name" required form={form} maxLength={30} />
                    <Field name="middleName" label="Middle Name" form={form} maxLength={30} />
                    <Field name="lastName" label="Last Name" required form={form} maxLength={45} />
                    <Field name="emailId" label="Email Id" required form={form} maxLength={50} type="email" />
                    <Field name="mobile" label="Mobile Number" required form={form} maxLength={10} type="tel" />
                    {contactChanged && (
                        <>
                            <Grid item xs={12}>
                                <Alert severity="info">
                                    An OTP will be sent to verify each new contact detail. Once changed, it will be used
                                    for your login and cannot be changed again for some time.
                                </Alert>
                            </Grid>
                            <Field name="currentPassword" label="Current Password" required form={form} sm={12}
                                type="password" autoComplete="current-password" />
                        </>
                    )}
                </Grid>
            )}
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 3 }}>
                <Button type="submit" variant="contained" disabled={isBusy} sx={{ minWidth: 110 }}>
                    {isBusy ? 'Please wait...' : submitText}
                </Button>
                <Button variant="outlined" onClick={isOtpStep ? goBack : onCancel} disabled={isBusy} sx={{ minWidth: 110 }}>
                    {isOtpStep ? 'Back' : 'Cancel'}
                </Button>
            </Box>
        </Box>
    );
};

/** Rendered outside the page's React tree, so changes are reported through the callbacks. */
const ProfileDetails = ({ profileObj, roleName, canEdit = false, imageUrl, onImageChange, onProfileChange }) => {
    const [profile, setProfile] = useState(profileObj);
    const [image, setImage] = useState(imageUrl);
    const [isEditing, setEditing] = useState(false);
    const [isImageBusy, setImageBusy] = useState(false);
    const [status, setStatus] = useState(null);
    const fileInput = useRef(null);

    const displayName = buildFullName(profile) || profile.userName || 'N/A';

    const changeImage = async (request, newUrl) => {
        setImageBusy(true);
        setStatus(null);
        try {
            const response = await request();
            const url = await newUrl();
            setImage(url);
            onImageChange?.(url);
            setStatus({ severity: 'success', text: response.data });
        } catch (err) {
            setStatus({ severity: 'error', text: errorText(err) });
        } finally {
            setImageBusy(false);
        }
    };

    const handleFile = (event) => {
        const file = event.target.files?.[0];
        event.target.value = ''; // lets the same file be chosen again
        if (!file) return;
        if (!IMAGE_TYPES.includes(file.type)) {
            setStatus({ severity: 'error', text: 'Only JPG, JPEG and PNG images are allowed.' });
        } else if (file.size > MAX_IMAGE_BYTES) {
            setStatus({ severity: 'error', text: 'Profile image must not be larger than 2 MB.' });
        } else {
            changeImage(() => ProfileService.saveImage(file), () => toDataUrl(file));
        }
    };

    const handleSaved = (details, message) => {
        const updated = { ...profile, ...details };
        setProfile(updated);
        setEditing(false);
        setStatus({ severity: 'success', text: message });
        onProfileChange?.(updated);
    };

    const startEditing = () => {
        setStatus(null);
        setEditing(true);
    };

    return (
        <Box sx={{ width: '565px', maxWidth: '100%' }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: 'center', gap: 3 }}>
                <Avatar alt={displayName} src={image || DEFAULT_PROFILE_IMAGE} sx={{ width: 104, height: 104 }} />
                <Box sx={{ minWidth: 0, textAlign: { xs: 'center', sm: 'left' } }}>
                    <Typography variant="h6">{displayName}</Typography>
                    {roleName && <Typography variant="body2">{roleName}</Typography>}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: { xs: 'center', sm: 'flex-start' }, gap: 1, mt: 1 }}>
                        <Button size="small" variant="contained" disabled={isImageBusy} onClick={() => fileInput.current?.click()}>
                            {isImageBusy ? 'Please wait...' : image ? 'Change Photo' : 'Upload Photo'}
                        </Button>
                        {image && (
                            <Button size="small" variant="contained" disabled={isImageBusy} sx={rejectButton}
                                onClick={() => changeImage(ProfileService.removeImage, () => null)}>
                                Remove
                            </Button>
                        )}
                    </Box>
                    <Typography variant="caption" component="p" sx={{ mt: 0.5 }}>
                        Allowed file types: JPG, JPEG, PNG. Maximum size: 2 MB.
                    </Typography>
                    <input ref={fileInput} type="file" hidden accept=".jpg,.jpeg,.png" aria-label="Profile photo" onChange={handleFile} />
                </Box>
            </Box>

            {status && <Alert severity={status.severity} sx={{ mt: 2 }}>{status.text}</Alert>}
            <Divider sx={{ my: 2 }} />

            {isEditing ? (
                <EditForm profile={profile} onSaved={handleSaved} onCancel={() => setEditing(false)} />
            ) : (
                <>
                    <DetailRow label="Name" value={displayName} />
                    <DetailRow label="Username" value={profile.userName} />
                    <DetailRow label="Email Id" value={profile.emailId?.replace('@', '[at]').replaceAll('.', '[dot]')} />
                    <DetailRow label="Mobile Number" value={profile.mobile && `+91 - ${profile.mobile}`} />
                    {canEdit && (
                        <Box sx={{ textAlign: 'center', mt: 2 }}>
                            <Button variant="contained" onClick={startEditing}>Edit Profile</Button>
                        </Box>
                    )}
                </>
            )}
        </Box>
    );
};

export default ProfileDetails;

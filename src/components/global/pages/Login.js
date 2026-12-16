import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Captcha from '../util/Captcha';
import {  IconButton, Typography } from '@mui/material';
import { useState, } from 'react';
import {VisibilityOff, Visibility, Person, Security, Verified, Draw, AssignmentTurnedIn, ArrowForward} from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import CustomSnackBar from '../util/CustomSanckBar';
import OTP from '../util/OTP';
import AuthService from '../../../service/AuthService/AuthService';
import {decrypt} from "../util/EncryptDecrypt" ;
import LoaderProgress from '../common/LoaderProgress';
import validatePattern from '../util/ValidatePattern';
import RequiredLabel from '../util/RequiredLabel';
import WavingFlag from '../common/WavingFlag';

const features = [
    { icon: Security, title: 'Secure CA Licensing', text: 'Apply and track your application online' },
    { icon: Verified, title: 'Manage DSCs', text: 'Submit monthly DSC and eSign data' },
    { icon: Draw, title: 'eSign / ESP Services', text: 'Apply to become an eSign Service Provider' },
    { icon: AssignmentTurnedIn, title: 'Audit & Compliance', text: 'Complete audits and close NCs online' },
];

const errorMsg = {
    captchaError: {
        blank: "Captcha field cannot be empty."
    },
    passwordError:{
        blank: "Password field cannot be empty.",
        length: "Minimum password length is 3 and maximum 75."
    },
    usernameError:{
        blank: "Username field cannot be empty.",
        length: "Minimum username length is 3 and maximum 20."
    }
}


const Login = () =>{

    const [loginFormValues, setLoginFormValues] = useState({
        username: '',
        password: '',
    })

    const [captchaText ,setCaptchaText] = useState('');
    const [captchaInput, setCaptchaInput] = useState('');
    const [loginFormErrors, setLoginFormErrors] = useState({});
    const [snackBarOpen, setSnackBarOpen] = useState(false);
    const [snackBarMessage, setSnackBarMessage] = useState('');
    const [snackBarSeverity, setSnackBarSeverity] = useState('');
    const [openOTP, setOpenOTP] = useState(false);
    const [isLoading, setLoading] = useState(false);



    //Show & Hide Password
    const [showPassword, setShowPassowrd] = useState(false);
    
    // Input Change

    const handleInputChange = (e) => {
        const {name, value} = e.target;

        setLoginFormValues({
            ...loginFormValues,
            [name]: value,
        });
    }

    // Validate Forms 

    const validateForm = () =>{

        const errors = {};

        if(!loginFormValues.username){
            errors.username = errorMsg.usernameError.blank;
        }else if (loginFormValues.username.length < 3 || loginFormValues.username.length > 20){
            errors.username = errorMsg.usernameError.length;
        }

        if (!loginFormValues.password) {
            errors.password = errorMsg.passwordError.blank;
          } else if (loginFormValues.password.length < 3 || loginFormValues.password.length > 75) {
            errors.password = errorMsg.passwordError.length;
        }

        if(!captchaInput){
            errors.captcha = errorMsg.captchaError.blank;
        }

        return errors;

    }

    //Form Submit
    const handleFormSubmit = (e) => {

        e.preventDefault();

        const errors = validateForm();

        if(Object.keys(errors).length === 0){


            setLoginFormErrors({});

            if(captchaInput === captchaText){

                setLoading(true);

                AuthService.authenticate(loginFormValues)
                .then((response)=>{
                    if(decrypt(response.data) === "SUCCESS"){

                        setOpenOTP(true);
                    }else{
                        setSnackBarMessage(response.data);
                        setSnackBarSeverity('error');    
                        setSnackBarOpen(true);
                    
    
                    }
                })
                .catch((err)=>{

                    if(err?.response?.data?.error){
                        setSnackBarMessage("The server is busy. Please try again later.");
                    }else if(err?.response?.data){
                        setSnackBarMessage(err.response.data);
                    }else{
                        setSnackBarMessage("The server is busy. Please try again later.");
                    }

                    setSnackBarSeverity('error');    
                    setSnackBarOpen(true);
                })
                .finally(()=>{
                    setLoading(false);
                   });

            }else{
                
                setSnackBarMessage("Incorrect CAPTCHA!!");    
                setSnackBarSeverity("error");
                setSnackBarOpen(true);

            }


        }else{
            setLoginFormErrors(errors);
        }
        
       
    }

    return(
        <>

    <LoaderProgress open={isLoading} />

    <WavingFlag />


        <Box
            sx={{
                position: 'relative',
                overflow: 'hidden',
                minHeight: '100%',
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(340px, 430px)' },
                alignItems: 'center',
                gap: { xs: 4, md: 6, lg: 12 },
                maxWidth: 1440,
                mx: 'auto',
                px: { xs: 2, sm: 4, lg: 6 },
                py: { xs: 3, sm: 5 },
            }}
        >

            <Box
                sx={{
                    order: { xs: 2, md: 1 },
                    minWidth: 0,
                    p: { xs: 2.5, sm: 4 },
                    borderRadius: '18px',
                    boxShadow: '0 8px 30px rgba(0, 53, 110, 0.10)',
                    // Mostly opaque, so the text stays readable while the flag moves behind it.
                    backgroundColor: (theme) => alpha(theme.palette.formcolor.main, 0.78),
                    color: 'formcolor.text',
                }}
            >
                <Typography component="h1" sx={{ fontSize: { xs: '24px !important', sm: '32px !important' }, fontWeight: 700, lineHeight: 1.25, textWrap: 'balance', color: 'tracker.link' }}>
                    Apply online for a Certifying Authority License
                </Typography>
                <Box aria-hidden sx={{ width: 110, height: 4, my: 2, background: 'linear-gradient(to right, #FF9933 33%, #FFFFFF 33% 66%, #138808 66%)' }} />
                <Typography variant="body1" sx={{ lineHeight: 1.7, mb: 1.5 }}>
                    This portal enables individuals and organizations to apply online for a license to operate as a Certifying Authority (CA). Licenses are granted by the Controller of Certifying Authorities (CCA) under the Information Technology Act, 2000, and only a licensed CA may issue Digital Signature Certificates (DSCs).
                </Typography>
                <Typography variant="body1" sx={{ lineHeight: 1.7, mb: 3 }}>
                    Applicants can complete the application form, upload the required supporting documents and receive updates at each stage of the process by email, SMS and on their dashboard.
                </Typography>
                <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0, display: 'grid', gap: 1.5, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))', md: 'minmax(0, 1fr)', lg: 'repeat(2, minmax(0, 1fr))' } }}>
                    {features.map(({ icon: Icon, title, text }) => (
                        <Box component="li" key={title} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, border: 1, borderColor: 'tablecolor.border', borderRadius: '12px', backgroundColor: 'formcolor.main' }}>
                            <Box aria-hidden sx={{ flexShrink: 0, display: 'grid', placeContent: 'center', width: 44, height: 44, borderRadius: '10px', backgroundColor: 'primary.main', color: 'primary.text' }}>
                                <Icon />
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                                <Box sx={{ fontWeight: 700, color: 'tracker.link' }}>{title}</Box>
                                <Box sx={{ fontSize: '13px', lineHeight: 1.4 }}>{text}</Box>
                            </Box>
                        </Box>
                    ))}
                </Box>
                <Button variant="contained" href="/guides/becoming-ca" endIcon={<ArrowForward />} sx={{ mt: 3 }}>
                    See how to apply
                </Button>
            </Box>

            <Paper
                elevation={0}
                sx={{
                    order: { xs: 1, md: 2 },
                    width: '100%',
                    maxWidth: 430,
                    mx: 'auto',
                    px: { xs: 2, sm: 3.5 },
                    py: 3,
                    borderRadius: '18px',
                    boxShadow: '0 8px 30px rgba(0, 53, 110, 0.15)',
                    backgroundColor: 'formcolor.main',
                    color: 'formcolor.text',
                }}
            >
                    <Typography component="h2" variant="h6" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75, px: 2, py: 0.75, borderRadius: '25px', backgroundColor: 'primary.main', color: 'primary.text' }}>
                        <Person fontSize="small" aria-hidden /> Login
                    </Typography>

                    <Box component="form"  noValidate sx={{ mt: 2 }} onSubmit={handleFormSubmit}>

                        <CustomSnackBar open={snackBarOpen} 
                            onClose={()=>setSnackBarOpen(false)} 
                            message={snackBarMessage}
                            autoHideDuration={5000}
                            severity={snackBarSeverity}
                        />


                        <RequiredLabel htmlFor="username">Username</RequiredLabel>

                        <TextField
                            id="username"
                            margin="dense"
                            required
                            fullWidth
                            placeholder='Enter Username'
                            name="username"
                            variant='outlined'
                            error={!!loginFormErrors.username}
                            helperText={!!loginFormErrors.username?loginFormErrors.username: ''}
                            onChange={handleInputChange}
                            onKeyDown={(e)=>validatePattern(e, /^[A-Za-z0-9]+$/)}
                            value={loginFormValues.username}
                            size="small"
                            inputProps={{ maxLength: 20 }}
                        />
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: 1, mt: 1 }}>
                            <RequiredLabel htmlFor="password">Password</RequiredLabel>
                            <Link href="/forgotpwd" sx={{ fontSize: '13px', fontWeight: 600, color: 'tracker.link' }}>Forgot password?</Link>
                        </Box>
                        <TextField
                            margin="dense"
                            required
                            fullWidth
                            name="password"
                            placeholder="Enter Password"
                            type={showPassword?'text':'password'}
                            id="password"
                            error={!!loginFormErrors.password}
                            helperText={!!loginFormErrors.password?loginFormErrors.password: ''}                            
                            onChange = {handleInputChange}
                            value = {loginFormValues.password}
                            size="small"
                            variant='outlined'
                            InputProps={{
                                endAdornment: (
                                  <InputAdornment position="end" >
                                    <IconButton aria-label="Toggle password visibility"
                                                onClick={()=>setShowPassowrd(!showPassword)}
                                                edge="end">
                                        {showPassword?<VisibilityOff />:<Visibility />}
                                    </IconButton>
                                  </InputAdornment>
                                ),
                              }}
                              inputProps={{ maxLength: 75 }}
                            onPaste={(e)=>e.preventDefault()}
                            
                        />
                        
                        <Captcha setCaptcha={setCaptchaText} 
                                 setCaptchaInput={setCaptchaInput}
                                 captchaInput={captchaInput}
                                 captchaError={!!loginFormErrors.captcha}
                                 captchaErrorMsg={loginFormErrors.captcha}/>

                        <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        sx={{ mt: 2, py: 1.25 }}
                        >
                        Login
                        </Button>

                        <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
                            New User? <Link href="/intentregistration" sx={{ fontWeight: 600, color: 'tracker.link' }}>Register Here</Link>
                        </Typography>
                    </Box>
            </Paper>
        </Box>

    <OTP userName={loginFormValues.username} open={openOTP} handleClose={()=>setOpenOTP(false)} />

    </>
    )
}

export default Login;
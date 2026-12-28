import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Captcha from '../util/Captcha';
import {  IconButton, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import {VisibilityOff, Visibility, Person} from '@mui/icons-material';
import InputAdornment from '@mui/material/InputAdornment';
import CustomSnackBar from '../util/CustomSanckBar';
import OTP from '../util/OTP';
import AuthService from '../../../service/AuthService/AuthService';
import {decrypt} from "../util/EncryptDecrypt" ;
import LoaderProgress from '../common/LoaderProgress';
import validatePattern from '../util/ValidatePattern';
import RequiredLabel from '../util/RequiredLabel';
import PageBanner from '../common/PageBanner';
import HeroCarousel from './home/HeroCarousel';
import { AboutCCA, KeyServices, LicenseSteps, Remarks } from './home/HomeSections';
import { pagePx } from '../../../themes/meity';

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



    // Links such as /login#login: scroll once the sections have been drawn
    useEffect(() => {
        const id = window.location.hash.slice(1);
        if (!id) return undefined;
        const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 150);
        return () => clearTimeout(timer);
    }, []);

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

    <PageBanner
        title="Licensing of Certifying Authorities and Dashboard for DSCs"
        intro="Online Portal for Certifying Authority Licenses."
        titleColor="#a11d33"
    />

    <HeroCarousel />

    <Remarks />

        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(340px, 430px)' },
                alignItems: 'start',
                gap: { xs: 4, md: 5, lg: 6 },
                px: pagePx,
                py: { xs: 4, md: 6 },
                backgroundColor: 'formcolor.main',
            }}
        >
            <Box sx={{ order: { xs: 2, md: 1 }, minWidth: 0 }}>
                <KeyServices />
            </Box>

            <Paper
                elevation={0}
                id="login"
                component="section"
                aria-label="Login"
                sx={{
                    scrollMarginTop: '16px',
                    border: 1,
                    borderColor: 'tablecolor.border',
                    borderTop: '4px solid',
                    borderTopColor: 'primary.main',
                    order: { xs: 1, md: 2 },
                    width: '100%',
                    maxWidth: 430,
                    mx: 'auto',
                    px: { xs: 2, sm: 3.5 },
                    py: 3,
                    borderRadius: '8px',
                    boxShadow: '0 6px 24px rgba(21, 2, 2, 0.08)',
                    backgroundColor: 'formcolor.main',
                    color: 'formcolor.text',
                }}
            >
                    <Typography component="h2" variant="inherit" sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: "24px", fontWeight: 700 }}>
                        <Person aria-hidden sx={{ color: 'primary.main' }} /> Login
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

    <AboutCCA />
    <LicenseSteps />

    <OTP userName={loginFormValues.username} open={openOTP} handleClose={()=>setOpenOTP(false)} />

    </>
    )
}

export default Login;
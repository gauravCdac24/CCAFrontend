import { Box, Button, Grid, } from "@mui/material";
import { useState } from "react";
import ESPApplicationStepOne from "./ESPApplicationStepOne";
import FormWrapper from "../../../global/util/FormWrapper";
import ESPApplicationStepTwo from "./ESPApplicationStepTwo";
import ESPApplicationStepThree from "./ESPApplicationStepThree";
import ESPApplicationStepFinal from "./ESPApplicationStepFinal";
import ProgressStepper from '../../../global/util/ProgressStepper';

const steps = [
    'Selection of eKYC Mode',
    'Upload of Cover Letter and eKYC Approval',
    'API Version & Upload of Audit Report & CPS Document',
    'Undertaking'
]

const ESPApplication = () => {

    const [activeStep, setActiveStep] = useState(0);

    const handleNext = () => {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }

    const handleBack = () => {
        setActiveStep((prevActiveStep) => prevActiveStep - 1);
    }

    const renderStep = (stepIndex) => {

        switch (stepIndex) {
            case 0:
                return <ESPApplicationStepOne handleNext={handleNext} handleBack={handleBack} />
            case 1:
                return <ESPApplicationStepTwo handleNext={handleNext} handleBack={handleBack} />
            case 2:
                return <ESPApplicationStepThree handleNext={handleNext} handleBack={handleBack} />
            case 3:
                return <ESPApplicationStepFinal handleBack={handleBack} />
            default:
                return <></>;
        }
    }

    return (
        <FormWrapper wrapperWidth="100%" headingText="eSign Service Provider Application">

            <ProgressStepper steps={steps} activeStep={activeStep} />

            <Box sx={{mt: 2, mb: 2}}>                
                 {renderStep(activeStep)}           
            </Box>

        </FormWrapper>
    )
}

export default ESPApplication;
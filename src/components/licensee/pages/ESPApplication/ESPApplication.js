import { useEffect, useState } from "react";
import { Alert, AlertTitle, Box } from "@mui/material";
import ESPApplicationStepOne from "./ESPApplicationStepOne";
import ESPApplicationStepTwo from "./ESPApplicationStepTwo";
import ESPApplicationStepThree from "./ESPApplicationStepThree";
import ESPApplicationStepFinal from "./ESPApplicationStepFinal";
import ApplicationFormLayout from '../../../global/util/ApplicationFormLayout';
import ESPApplicationService from '../../../../service/ESPApplicationService/ESPApplicationService';
import { correctionItems } from './correctionItems';

const steps = [
    'Selection of eKYC Mode',
    'Upload of Cover Letter and eKYC Approval',
    'API Version & Upload of Audit Report & CPS Document',
    'Undertaking'
]

const ESPApplication = () => {

    const [activeStep, setActiveStep] = useState(0);
    const [review, setReview] = useState(null);

    useEffect(() => {
        // Answers with an error when the application was not sent back
        ESPApplicationService.underReviewDataByUsername()
            .then(({ data }) => setReview(data))
            .catch(() => setReview(null));
    }, []);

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
        <>
        {review && (
            <Alert severity="warning" sx={{ mb: 2, overflowWrap: 'anywhere' }}>
                <AlertTitle>Application sent back for correction</AlertTitle>
                <Box><b>Please correct:</b> {correctionItems.filter(([name]) => review[name]).map(([, label]) => label).join(', ')}</Box>
                <Box><b>Remarks:</b> {review.ccaRemarks || review.remarks}</Box>
            </Alert>
        )}
        <ApplicationFormLayout title="eSign Service Provider Application" steps={steps} activeStep={activeStep}>
            {renderStep(activeStep)}
        </ApplicationFormLayout>
        </>
    )
}

export default ESPApplication;
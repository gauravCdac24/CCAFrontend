import { Box, LinearProgress, Step, StepLabel, Stepper } from '@mui/material';

/** Numbered steps on wide screens; "Step 2 of 8" with a progress bar where they would not fit. */
const ProgressStepper = ({ steps, activeStep }) => (
    <>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ display: { xs: 'none', md: 'flex' }, pt: 1, pb: 2 }}>
            {steps.map((label, index) => (
                <Step key={index}>
                    <StepLabel sx={{ '& .MuiStepLabel-label': { fontSize: '12px', lineHeight: 1.35 } }}>{label}</StepLabel>
                </Step>
            ))}
        </Stepper>
        <Box sx={{ display: { xs: 'block', md: 'none' }, pb: 2 }}>
            <Box sx={{ fontSize: '13px' }}>Step {activeStep + 1} of {steps.length}</Box>
            <Box sx={{ mt: 0.25, mb: 1, fontSize: '15px', fontWeight: 700 }}>{steps[activeStep]}</Box>
            <LinearProgress variant="determinate" value={((activeStep + 1) / steps.length) * 100} aria-label="Application progress" sx={{ height: 6, borderRadius: 3 }} />
        </Box>
    </>
);

export default ProgressStepper;

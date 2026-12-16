import { Box, Paper, Typography } from "@mui/material";

const FormWrapper = ({children, headingText, wrapperWidth = 'auto'}) => {
    return(
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Paper
                variant="outlined"
                sx={{
                    width: { xs: '100%', sm: wrapperWidth },
                    minWidth: { xs: 0, sm: 'min(480px, 100%)' },
                    maxWidth: '100%',
                    borderRadius: '8px',
                    borderColor: 'tablecolor.border',
                    backgroundColor: 'formcolor.main',
                    color: 'formcolor.text',
                }}
            >
                {headingText && (
                    <Typography component="h2" variant="h6" sx={{ px: { xs: 2, sm: 2.5 }, py: 1.75, borderBottom: 1, borderColor: 'tablecolor.border', overflowWrap: 'anywhere' }}>
                        {headingText}
                    </Typography>
                )}
                <Box sx={{ px: { xs: 2, sm: 2.5 }, py: 2 }}>
                    {children}
                </Box>
            </Paper>
        </Box>
    )
}

export default FormWrapper;

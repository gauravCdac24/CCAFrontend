import { useContext } from "react";
import { Box, Paper, Typography } from "@mui/material";
import { PageActionsContext } from "../../../layout/MainLayout/PageActions";

// On a full page the form fills the card, and its closing part (the captcha and everything after it,
// or just the button row when there is no captcha) sits at the bottom.
const pageContent = {
    display: 'flex',
    flexDirection: 'column',
    flex: '1 0 auto',
    '& > form': { display: 'flex', flexDirection: 'column', flex: '1 0 auto' },
    '& > form > *': { flex: '0 0 auto' },
    '& > form > .form-captcha, & > form > :has(.form-captcha):not(:first-child)': { marginTop: 'auto', paddingTop: '16px' },
    '& > form:not(:has(.form-captcha)) > :last-child:not(:first-child):has(button):not(:has(input, textarea, table))': { marginTop: 'auto', paddingTop: '16px' },
};

// Pages and popups
const captchaWidth = { '& .form-captcha': { width: '100%', maxWidth: 320, marginLeft: 'auto', marginRight: 'auto' } };

/**
 * Card around a form. Inside the main layout it takes the full page width and stretches down to the
 * footer (`page-table`, see stretchTable in MainLayout/Util/Constant.js). In popups and on public
 * pages it fits its content.
 */
const FormWrapper = ({children, headingText, wrapperWidth}) => {
    const isPage = useContext(PageActionsContext) !== undefined;
    const width = wrapperWidth ?? (isPage ? '100%' : 'auto');

    return(
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Paper
                className={isPage ? 'page-table' : undefined}
                variant="outlined"
                sx={{
                    width: { xs: '100%', sm: width },
                    minWidth: { xs: 0, sm: 'min(480px, 100%)' },
                    maxWidth: '100%',
                    ...(isPage && { display: 'flex', flexDirection: 'column' }),
                    borderRadius: '8px',
                    borderColor: 'tablecolor.border',
                    // MeitY style: crimson rule along the top of every form card
                    borderTop: '4px solid',
                    borderTopColor: 'primary.main',
                    backgroundColor: 'formcolor.main',
                    color: 'formcolor.text',
                }}
            >
                {headingText && (
                    <Typography component="h2" sx={{ px: { xs: 2, sm: 2.5 }, py: 1.75, fontSize: { xs: '18px', md: '20px' }, fontWeight: 600, lineHeight: 1.3, borderBottom: 1, borderColor: 'tablecolor.border', overflowWrap: 'anywhere' }}>
                        {headingText}
                    </Typography>
                )}
                <Box sx={{ px: { xs: 2, sm: 2.5 }, py: 2, ...captchaWidth, ...(isPage && pageContent) }}>
                    {children}
                </Box>
            </Paper>
        </Box>
    )
}

export default FormWrapper;

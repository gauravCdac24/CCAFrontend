import { Outlet } from "react-router-dom";
import { Box } from "@mui/material";
import Footer from "../../components/global/common/Footer";
import Cheader from "../../components/global/common/Cheader";

const MinimalLayout = () => {

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Cheader />
            <Box
                component="main"
                id="main-content"
                tabIndex={-1}
                sx={{
                    position: 'relative',
                    '&:has(> * > .page-table)': { display: 'flex', flexDirection: 'column' },
                    '& > *:has(> .page-table)': { flex: '1 0 auto', width: '100%' },
                    flex: '1 0 auto',
                    minWidth: 0,
                    outline: 'none',
                    color: 'bodycolor.text',
                    backgroundColor: 'bodycolor.main',
                    backgroundImage: (theme) => theme.palette.bodycolor.text === '#FFFFFF'
                        ? 'none'
                        : 'linear-gradient(120deg, #F3F9FC, #E4F2FA, #C5E3F4)',
                }}
            >
                <Outlet />
            </Box>
            <Footer />
        </Box>
    );
};

export default MinimalLayout;

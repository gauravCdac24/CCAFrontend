import { Box } from "@mui/material";
import PageBanner from "../common/PageBanner";
import { pagePx } from "../../../themes/meity";

const PageNotFound = () => {
    return (
        <>
            <PageBanner title="Page not found" crumbs={[['Home', '/login'], ['Page not found']]} />
            <Box sx={{ px: pagePx, py: { xs: 5, md: 8 } }}>
                <Box sx={{ fontSize: { xs: '72px', sm: '120px' }, lineHeight: 1, fontWeight: 700, color: 'primary.main' }} aria-hidden>404</Box>
                <Box component="p" sx={{ fontSize: '20px', fontWeight: 600, mt: 2, mb: 1 }}>The page you are looking for does not exist.</Box>
                <Box component="p" sx={{ fontSize: '16px', mt: 0, mb: 3, maxWidth: '60ch' }}>It might have been moved or deleted. Check the address, or go back to the homepage.</Box>
            </Box>
        </>
    );
}

export default PageNotFound;

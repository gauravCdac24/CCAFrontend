import AddIcon from '@mui/icons-material/Add';
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ViewCrossCertificationTemplate from './ViewCrossCertificationTemplate';
import PageActions from '../../../../layout/MainLayout/PageActions';

const CrossCertificationTemplate = () => {
    const navigate = useNavigate();

    const addTemplate = () => {
        navigate("/admin/crosscertificationarrangement/addcrosscertificationtemplate");
    };

    return (
        <Box component="div">
            <PageActions><Button variant="contained" startIcon={<AddIcon />} onClick={addTemplate}>
                        Add Cross Certification Arrangement
                    </Button></PageActions>
            <ViewCrossCertificationTemplate />
        </Box>
    );
};

export default CrossCertificationTemplate;

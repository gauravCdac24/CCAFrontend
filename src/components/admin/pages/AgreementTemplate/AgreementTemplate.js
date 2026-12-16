import AddIcon from '@mui/icons-material/Add';
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ViewAgreementTemplate from './ViewAgreementTemplate';
import PageActions from '../../../../layout/MainLayout/PageActions';

const AgreementTemplate = () => {
    const navigate = useNavigate();

    const addTemplate = () => {
        navigate("/admin/agreement/addagreementtemplate");
    };

    return (
        <Box component="div">
            <PageActions><Button variant="contained" startIcon={<AddIcon />} onClick={addTemplate}>
                        Add Agreement template
                    </Button></PageActions>
            <ViewAgreementTemplate />
        </Box>
    );
};

export default AgreementTemplate;

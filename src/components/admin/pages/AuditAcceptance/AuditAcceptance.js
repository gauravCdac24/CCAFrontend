import AddIcon from '@mui/icons-material/Add';
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ViewAuditAcceptance from './ViewAuditAcceptance';
import PageActions from '../../../../layout/MainLayout/PageActions';

const AuditAcceptance = () => {
    const navigate = useNavigate();

    const addDocument = () => {
        navigate("/admin/auditacceptance/addauditacceptance");
    };

    return (
        <Box component="div">
            <PageActions><Button variant="contained" startIcon={<AddIcon />} onClick={addDocument}>
                        Add Audit Acceptance
                    </Button></PageActions>
            <ViewAuditAcceptance />
        </Box>
    );
};

export default AuditAcceptance;

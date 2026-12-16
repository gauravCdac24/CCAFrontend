import ViewAuditCriteria from "./ViewAuditCriteria";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const AuditCriteria = () => {

    const navigate = useNavigate();

    const addAuditCriteria = () =>{

        navigate("/admin/audit/addcriteria");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addAuditCriteria}>
                            Add Audit Criteria
                        </Button></PageActions>
                
                <ViewAuditCriteria />


            </Box>
        
    )

}

export default AuditCriteria;
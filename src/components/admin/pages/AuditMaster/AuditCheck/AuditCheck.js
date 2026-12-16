import ViewAuditCheck from "./ViewAuditCheck";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const AuditCheck = () => {

    const navigate = useNavigate();

    const addAuditCheck = () =>{

        navigate("/admin/check/addcheck");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addAuditCheck}>
                            Add Audit Check
                        </Button></PageActions>
                
                <ViewAuditCheck />


            </Box>
        
    )

}

export default AuditCheck;
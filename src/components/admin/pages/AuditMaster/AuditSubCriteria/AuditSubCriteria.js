import ViewAuditSubCriteria from "./ViewAuditSubCriteria";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const AuditSubCriteria = () => {

    const navigate = useNavigate();

    const addAuditSubCriteria = () =>{

        navigate("/admin/subaudit/addsubcriteria");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addAuditSubCriteria}>
                            Add Audit Sub Criteria
                        </Button></PageActions>
                
                <ViewAuditSubCriteria />


            </Box>
        
    )

}

export default AuditSubCriteria;
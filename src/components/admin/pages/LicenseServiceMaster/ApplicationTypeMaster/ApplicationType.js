import ViewApplicationType from "./ViewApplicationType";
import { Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import PageActions from '../../../../../layout/MainLayout/PageActions';

const ApplicationType = () => {

    const navigate = useNavigate();

    const addApplicationType = () =>{

        navigate("/admin/applicationtype/addapplicationtype");

    }

    return(
        
            <Box component="div">

                <PageActions><Button variant="contained"  startIcon={<AddIcon />} onClick={addApplicationType}>
                            Add Application Type
                        </Button></PageActions>
                
                <ViewApplicationType />


            </Box>
        
    )

}

export default ApplicationType;